"""Restore a trusted regular-file Git tree to a new directory without executing it."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import runpy
import tempfile

verify = runpy.run_path(str(Path(__file__).with_name('verify-checkpoint-archive.py')))


def restore(source, parent, expected_tree, expected_sha):
    if not re.fullmatch('[a-f0-9]{40}', expected_tree) or not re.fullmatch('[a-f0-9]{64}', expected_sha):
        raise ValueError('Both external pins required')
    source, parent = Path(source), Path(parent).resolve(strict=True)
    root = Path(__file__).resolve().parents[1]
    if parent == root or root in parent.parents or source.is_symlink() or not source.is_file():
        raise ValueError('Use a regular source and a destination outside the checkout')
    if source.stat().st_size > verify['MAX_ARCHIVE']:
        raise ValueError('Oversized source')
    with source.open('rb') as stream:
        if hashlib.file_digest(stream, 'sha256').hexdigest() != expected_sha:
            raise ValueError('Archive pin mismatch')
    files = verify['checked_zip'](source)
    if not files or verify['tree_digest'](files) != expected_tree:
        raise ValueError('Git tree mismatch')
    names = set()
    for name in files:
        if name.lower() in names or any(
                p.endswith('.') or p.lower() == '.git' or
                re.fullmatch(r'con|aux|nul|prn|com[0-9]|lpt[0-9]', p.lower().split('.')[0])
                for p in name.split('/')):
            raise ValueError('Nonportable name')
        names.add(name.lower())
    # Never overwrite a checkout. All files are verified before the first write.
    with tempfile.TemporaryDirectory(dir=parent, prefix='.cine-restore-') as staging:
        destination = Path(staging) / 'source'
        for name, data in files.items():
            path = destination / name
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open('xb') as out:
                out.write(data)
                out.flush()
                os.fsync(out.fileno())
            if path.read_bytes() != data:
                raise ValueError('Readback mismatch')
        # Publish only inside a newly allocated private directory, even for repeated restores.
        final = Path(tempfile.mkdtemp(dir=parent, prefix='cineorder-' + expected_tree[:10] + '-')) / 'source'
        destination.rename(final)
    return {'path': str(final), 'tree': expected_tree, 'files': len(files), 'productionAuthorized': False}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for field in ['source', 'parent', 'expected_tree', 'expected_sha']:
        parser.add_argument(field)
    print(json.dumps(restore(**vars(parser.parse_args()))))
