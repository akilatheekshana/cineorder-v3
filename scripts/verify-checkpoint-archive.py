"""Verify a pinned offline source and regression ZIP pair without extraction or execution.

Requires existing Python 3.11+ standard library. All source blobs must reconstruct
an all-regular, mode 100644 Git tree. No deployment or approval is inferred.
"""
import argparse
import hashlib
import json
import re
import stat
import sys
import zipfile
from pathlib import Path

MAX_ARCHIVE = 128 * 1024 * 1024
MAX_FILE = 32 * 1024 * 1024
MAX_TOTAL = 128 * 1024 * 1024
MAX_ENTRIES = 20000
HEX = re.compile(r"[a-f0-9]{64}\Z")
GIT_HEX = re.compile(r"[a-f0-9]{40}\Z")


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def git_object(kind, data):
    return hashlib.sha1(kind.encode('ascii') + b' ' + str(len(data)).encode('ascii') + b'\0' + data).digest()


def safe_path(name):
    return (isinstance(name, str) and bool(name) and len(name) <= 1024
            and all(re.fullmatch(r'[A-Za-z0-9._-]+', part) and part not in ('.', '..', '.git')
                    for part in name.split('/')))


def checked_zip(path):
    path = Path(path)
    if path.is_symlink() or not path.is_file() or path.stat().st_size > MAX_ARCHIVE:
        raise ValueError('Archive must be a bounded regular file')
    result = {}
    with zipfile.ZipFile(path) as archive:
        entries = archive.infolist()
        if len(entries) > MAX_ENTRIES or sum(x.file_size for x in entries) > MAX_TOTAL:
            raise ValueError('Archive entry or total size limit exceeded')
        seen = set()
        for item in entries:
            name = item.filename[:-1] if item.is_dir() else item.filename
            if not safe_path(name) or name in seen or item.orig_filename != item.filename:
                raise ValueError('Invalid or duplicate archive path')
            seen.add(name)
            mode = item.external_attr >> 16
            if item.flag_bits & 1 or item.file_size > MAX_FILE or item.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                raise ValueError('Unsupported archive entry')
            if item.is_dir():
                if item.file_size or (mode and not stat.S_ISDIR(mode)):
                    raise ValueError('Invalid directory entry')
                continue
            if mode and (not stat.S_ISREG(mode) or mode & 0o111):
                raise ValueError('Non-regular or executable archive entry')
            with archive.open(item) as file:
                data = file.read(item.file_size + 1)
            if len(data) != item.file_size:
                raise ValueError('Archive size mismatch')
            result[name] = data
    return result


def tree_digest(files):
    tree = {}
    for path, data in files.items():
        if not safe_path(path):
            raise ValueError('Invalid Git tree path')
        parts = path.split('/')
        node = tree
        for part in parts[:-1]:
            node = node.setdefault(part, {})
            if not isinstance(node, dict):
                raise ValueError('File/directory collision')
        if parts[-1] in node:
            raise ValueError('File/directory collision')
        node[parts[-1]] = git_object('blob', data)

    def encode(node):
        raw = b''
        for name, child in sorted(node.items(), key=lambda row: row[0] + ('/' if isinstance(row[1], dict) else '')):
            directory = isinstance(child, dict)
            raw += (b'40000 ' if directory else b'100644 ') + name.encode('ascii') + b'\0' + (encode(child) if directory else child)
        return git_object('tree', raw)
    return encode(tree).hex()


def verify_archives(source_zip, evidence_zip, expected_tree, expected_manifest_sha, expected_verification_sha=None):
    if not GIT_HEX.fullmatch(expected_tree) or not HEX.fullmatch(expected_manifest_sha):
        raise ValueError('Use pinned Git tree and manifest SHA256 values')
    source, evidence = checked_zip(source_zip), checked_zip(evidence_zip)
    if 'report.json' not in evidence or sha256(evidence['report.json']) != expected_manifest_sha:
        raise ValueError('Pinned regression manifest mismatch')
    manifest = json.loads(evidence['report.json'])
    if manifest.get('scope') != 'public-only' or any(manifest.get(k) is not True for k in ('passed', 'sourceUnchanged', 'inventoryUnchanged', 'skipPolicyPassed')) or any(manifest.get(k) is not False for k in ('privateAcceptanceComplete', 'productionAuthorized')):
        raise ValueError('Regression manifest gates differ')
    inventory = manifest.get('sourceFiles')
    if not isinstance(inventory, dict) or {p: sha256(data) for p, data in source.items()} != inventory:
        raise ValueError('Archive source inventory mismatch')
    tree = tree_digest(source)
    if tree != expected_tree:
        raise ValueError('Reconstructed Git tree mismatch')
    groups = manifest.get('groups')
    if not isinstance(groups, list) or not groups:
        raise ValueError('Missing regression groups')
    names = {'report.json'}
    for group in groups:
        group_id = group.get('id')
        if not isinstance(group_id, str) or not re.fullmatch(r'(group-[1-9][0-9]*|media)', group_id):
            raise ValueError('Invalid regression group identity')
        name = group_id + '.log'
        if name in names or name not in evidence or group.get('passed') is not True or group.get('exitCode') != 0 or sha256(evidence[name]) != group.get('logSha256'):
            raise ValueError('Regression group log mismatch')
        names.add(name)
    if expected_verification_sha is not None:
        if not HEX.fullmatch(expected_verification_sha) or 'verification.json' not in evidence or sha256(evidence['verification.json']) != expected_verification_sha:
            raise ValueError('Pinned verification report mismatch')
        verification = json.loads(evidence['verification.json'])
        if (verification.get('status') != 'byte-integrity-matched' or verification.get('sourceFiles') != len(source)
                or verification.get('sourceDigest') != manifest.get('sourceDigest') or verification.get('totals') != manifest.get('totals')
                or verification.get('failures') != [] or verification.get('productionAuthorized') is not False
                or verification.get('independentApproval') is not False):
            raise ValueError('Verification report differs from manifest')
        names.add('verification.json')
    if set(evidence) != names:
        raise ValueError('Unexpected regression evidence files')
    return {'status': 'archive-bytes-matched', 'sourceFiles': len(source), 'regressionGroups': len(groups), 'gitTree': tree, 'manifestSha256': expected_manifest_sha, 'verificationSha256': expected_verification_sha, 'productionAuthorized': False, 'independentApproval': False, 'note': 'All-regular mode 100644 tree reconstructed from archive contents. Pinned manifest and log bytes matched. No extraction, execution, rerun, live rollback or independent approval.'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source_zip')
    parser.add_argument('evidence_zip')
    parser.add_argument('expected_tree')
    parser.add_argument('expected_manifest_sha')
    parser.add_argument('--verification-sha', help='Required pin if historical evidence includes verification.json')
    args = parser.parse_args()
    try:
        result = verify_archives(args.source_zip, args.evidence_zip, args.expected_tree, args.expected_manifest_sha, args.verification_sha)
    except (ValueError, OSError, TypeError, KeyError, AttributeError, RuntimeError, zipfile.BadZipFile) as exc:
        result = {'status': 'incomplete', 'failure': str(exc)[:300], 'productionAuthorized': False, 'independentApproval': False}
    print(json.dumps(result, indent=2))
    return 0 if result['status'] == 'archive-bytes-matched' else 1


if __name__ == '__main__':
    sys.exit(main())
