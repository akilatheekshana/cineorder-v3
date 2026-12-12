"""Offline integration smoke test; requires Python/Pillow, no network."""
import hashlib, json, subprocess, sys, tempfile, unittest
from pathlib import Path
from PIL import Image
SCRIPT=Path(__file__).resolve().parents[1]/"scripts"/"prepare-background.py"
class PreparationTest(unittest.TestCase):
    def test_preparation(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder);src=root/"synthetic.png";out=root/"media-review"
            Image.new("RGB",(1920,1080),"#184768").save(src)
            run=lambda slug,target:subprocess.run([sys.executable,str(SCRIPT),str(src),slug,str(target)],capture_output=True)
            result=run("synthetic",out);self.assertEqual(result.returncode,0,result.stderr)
            m=json.loads((out/"synthetic.json").read_text());self.assertFalse(m["commercialClearance"])
            self.assertEqual(len(m["variants"]),3)
            for v in m["variants"]:
                f=root/v["path"];data=f.read_bytes()
                self.assertEqual(len(data),v["bytes"]);self.assertEqual(hashlib.sha256(data).hexdigest(),v["sha256"])
                self.assertEqual(hashlib.sha256(src.read_bytes()).hexdigest(),v["originalSha256"])
                with Image.open(f) as im:
                    im.load();self.assertEqual(im.format,"WEBP");self.assertEqual(im.size,(v["width"],v["height"]))
            for slug,target in [("synthetic",out),("../bad",out),("new",root/"assets")]:self.assertNotEqual(run(slug,target).returncode,0)
if __name__=="__main__":unittest.main()
