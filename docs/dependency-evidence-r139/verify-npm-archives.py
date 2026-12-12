"""Offline evidence only. Never install, execute, extract, or approve packages."""
import argparse
import base64
import hashlib
import json
import zipfile
from pathlib import Path
from urllib.parse import urlsplit


def load_plan(lockfile, inventory):
    lock = json.loads(lockfile.read_bytes())
    inv = json.loads(inventory.read_bytes())
    if lock['lockfileVersion'] != 3:
        raise ValueError('Expected npm lockfile v3')
    rows = inv['rows']
    if inv['count'] != len(rows) or not rows:
        raise ValueError('Inventory count mismatch')
    plan = {}
    for row in rows:
        key = row['path'].replace('\\', '/')
        if key in plan or not key.startswith('node_modules/') or '..' in key.split('/'):
            raise ValueError('Invalid or duplicate inventory path')
        p = lock['packages'][key]
        if p['version'] != row['version'] or p.get('license') != row.get('license'):
            raise ValueError('Inventory identity mismatch: ' + key)
        url = urlsplit(p['resolved'])
        if url.scheme != 'https' or url.netloc != 'registry.npmjs.org' or url.query or url.fragment:
            raise ValueError('Unexpected archive origin: ' + key)
        sri = p['integrity']
        if not sri.startswith('sha512-'):
            raise ValueError('Expected SHA-512: ' + key)
        digest = base64.b64decode(sri[7:], validate=True)
        if len(digest) != 64:
            raise ValueError('Invalid digest: ' + key)
        plan[key] = digest.hex()
    return plan


def collect(plan, cache, output):
    # Numeric digest names are derived from the lockfile, not archive members.
    # Create a new output; never overwrite existing evidence.
    digests = sorted(set(plan.values()))
    created = False
    try:
        with output.open('xb') as target:
            created = True
            with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_STORED) as z:
                for h in digests:
                    src = cache / h[:2] / h[2:4] / h[4:]
                    with src.open('rb') as f, z.open(h + '.tgz', 'w') as dest:
                        digest = hashlib.sha512()
                        while chunk := f.read(1024 * 1024):
                            digest.update(chunk)
                            dest.write(chunk)
                        if digest.hexdigest() != h:
                            raise ValueError('Cached archive mismatch: ' + h)
        verify(plan, output)
    except Exception:
        if created:
            output.unlink()
        raise


def verify(plan, archive):
    expected = {h + '.tgz' for h in plan.values()}
    with zipfile.ZipFile(archive) as z:
        names = z.namelist()
        if len(names) != len(expected) or set(names) != expected:
            raise ValueError('Missing, duplicate or unexpected archive entries')
        for name in sorted(expected):
            with z.open(name) as f:
                if hashlib.file_digest(f, 'sha512').hexdigest() != name[:-4]:
                    raise ValueError('Archive integrity mismatch: ' + name)
    return {'packageRecords': len(plan), 'uniqueArchivesVerified': len(expected),
            'publicationAuthorized': False, 'commercialClearance': False}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=['collect', 'verify'])
    parser.add_argument('--lock', type=Path, required=True)
    parser.add_argument('--inventory', type=Path, required=True)
    parser.add_argument('--zip', type=Path, required=True)
    parser.add_argument('--cache', type=Path, help='npm _cacache/content-v2/sha512 directory')
    a = parser.parse_args()
    plan = load_plan(a.lock, a.inventory)
    if a.mode == 'collect':
        if a.cache is None:
            parser.error('collect requires --cache')
        collect(plan, a.cache, a.zip)
    print(json.dumps(verify(plan, a.zip), sort_keys=True))


if __name__ == '__main__':
    main()
