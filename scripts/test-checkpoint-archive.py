"""Synthetic offline fixtures; run with PYTHONDONTWRITEBYTECODE=1 python3 scripts/test-checkpoint-archive.py."""
import importlib.util
import json
import tempfile
import unittest
import zipfile
from pathlib import Path

spec = importlib.util.spec_from_file_location('checkpoint', Path(__file__).with_name('verify-checkpoint-archive.py'))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


class CheckpointArchiveTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.source = self.root / 'source.zip'
        self.evidence = self.root / 'evidence.zip'
        self.files = {'a.txt': b'hello', 'dir/b.txt': b'world'}
        self.log = b'fixture log'
        self.manifest = {'scope': 'public-only', 'passed': True, 'sourceUnchanged': True, 'inventoryUnchanged': True, 'skipPolicyPassed': True, 'privateAcceptanceComplete': False, 'productionAuthorized': False, 'sourceFiles': {p: mod.sha256(b) for p, b in self.files.items()}, 'groups': [{'id': 'group-1', 'passed': True, 'exitCode': 0, 'logSha256': mod.sha256(self.log)}]}
        self.write(self.source, self.files)
        self.evidence_files = {'report.json': json.dumps(self.manifest).encode(), 'group-1.log': self.log}
        self.write(self.evidence, self.evidence_files)
        self.tree = mod.tree_digest(self.files)
        self.pin = mod.sha256(self.evidence_files['report.json'])

    def tearDown(self):
        self.tmp.cleanup()

    def write(self, path, files):
        with zipfile.ZipFile(path, 'w') as archive:
            for name, data in files.items():
                entry = zipfile.ZipInfo(name)
                entry.create_system = 3
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, data)

    def verify(self):
        return mod.verify_archives(self.source, self.evidence, self.tree, self.pin)

    def test_exact_match_and_no_authorization(self):
        result = self.verify()
        self.assertEqual(result['status'], 'archive-bytes-matched')
        self.assertEqual(result['sourceFiles'], 2)
        self.assertFalse(result['productionAuthorized'])
        self.assertFalse(result['independentApproval'])

    def test_tree_and_source_mismatch(self):
        self.tree = '0' * 40
        with self.assertRaisesRegex(ValueError, 'Git tree mismatch'):
            self.verify()
        self.tree = mod.tree_digest(self.files)
        self.write(self.source, {**self.files, 'a.txt': b'changed'})
        with self.assertRaisesRegex(ValueError, 'source inventory mismatch'):
            self.verify()

    def test_manifest_and_group_log_mismatch(self):
        self.write(self.evidence, {**self.evidence_files, 'group-1.log': b'changed'})
        with self.assertRaisesRegex(ValueError, 'group log mismatch'):
            self.verify()
        self.write(self.evidence, {**self.evidence_files, 'report.json': b'{}'})
        with self.assertRaisesRegex(ValueError, 'manifest mismatch'):
            self.verify()
        self.write(self.evidence, {**self.evidence_files, 'unexpected.txt': b'extra'})
        with self.assertRaisesRegex(ValueError, 'Unexpected regression evidence'):
            self.verify()

    def test_historical_optional_verification_requires_its_own_pin(self):
        report = {'status': 'byte-integrity-matched', 'sourceFiles': 2, 'sourceDigest': None, 'totals': None, 'failures': [], 'productionAuthorized': False, 'independentApproval': False}
        data = json.dumps(report).encode()
        self.write(self.evidence, {**self.evidence_files, 'verification.json': data})
        with self.assertRaisesRegex(ValueError, 'Unexpected regression evidence'):
            self.verify()
        with self.assertRaisesRegex(ValueError, 'Pinned verification report mismatch'):
            mod.verify_archives(self.source, self.evidence, self.tree, self.pin, '0' * 64)
        self.assertEqual(mod.verify_archives(self.source, self.evidence, self.tree, self.pin, mod.sha256(data))['verificationSha256'], mod.sha256(data))

    def test_traversal_symlink_and_collisions_rejected_without_extraction(self):
        self.write(self.source, {'../escape.txt': b'bad'})
        with self.assertRaisesRegex(ValueError, 'archive path'):
            self.verify()
        self.assertFalse((self.root.parent / 'escape.txt').exists())
        with zipfile.ZipFile(self.source, 'w') as archive:
            entry = zipfile.ZipInfo('link')
            entry.create_system = 3
            entry.external_attr = 0o120777 << 16
            archive.writestr(entry, 'target')
        with self.assertRaisesRegex(ValueError, 'Non-regular'):
            self.verify()
        with self.assertRaisesRegex(ValueError, 'collision'):
            mod.tree_digest({'a': b'one', 'a/b': b'two'})


if __name__ == '__main__':
    unittest.main()
