import hashlib
from pathlib import Path
import runpy
import tempfile
import unittest
import zipfile

code = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'scripts/restore-checkpoint.py'))
restore = code['restore']


class Restore(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.source = self.root / 'checkpoint.zip'

    def pack(self, files):
        with zipfile.ZipFile(self.source, 'w') as out:
            for name, data in files.items():
                item = zipfile.ZipInfo(name)
                item.external_attr = 0o100644 << 16
                out.writestr(item, data)
        return hashlib.sha256(self.source.read_bytes()).hexdigest()

    def test_repeat_creates_new_verified_tree(self):
        files = {'docs/copy.txt': b'abc', 'main.js': b'throw Error()'}
        tree = code['verify']['tree_digest'](files)
        pin = self.pack(files)
        first, second = [Path(restore(self.source, self.root, tree, pin)['path']) for _ in range(2)]
        self.assertNotEqual(first, second)
        for name, data in files.items():
            self.assertEqual((first / name).read_bytes(), data)
            self.assertEqual((second / name).read_bytes(), data)

    def test_fail_before_writing(self):
        for name in ['../escape', '.Git/config', 'con.txt', 'ok']:
            files = {name: b'data'}
            pin = self.pack(files)
            tree = code['verify']['tree_digest'](files) if name != '../escape' else '0' * 40
            with self.assertRaises(ValueError):
                restore(self.source, self.root, tree if name != 'ok' else '0' * 40, pin)
            with self.assertRaises(ValueError):
                restore(self.source, self.root, tree, '0' * 64)
        self.assertEqual(list(self.root.iterdir()), [self.source])


if __name__ == '__main__':
    unittest.main()
