"""Create a new offline V2 fallback candidate. Never deploy or edit the source."""
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
fixture = json.loads((root / 'docs/V2-ARCHIVE-MIGRATION-FIXTURE.json').read_text(encoding='utf8'))
source, target = map(Path, sys.argv[1:])
if source.stat().st_size != fixture['bytes'] or root in target.resolve().parents:
    raise ValueError('Use the pinned source and an output outside the checkout')
data = source.read_bytes()
if hashlib.sha256(data).hexdigest() != fixture['sha256']:
    raise ValueError('Original archive mismatch')
with zipfile.ZipFile(io.BytesIO(data)) as archive:
    names = archive.namelist()
    if len(names) != len(set(names)) or len(names) != fixture['files'] or archive.testzip():
        raise ValueError('Invalid inventory')
    app = 'assets/app.js'
    patched = subprocess.run(['node', str(root / 'scripts/v2-rollback.js')],
                             input=archive.read(app), stdout=subprocess.PIPE, check=True).stdout
    receipt = json.loads(subprocess.run(['node', str(root / 'scripts/rehearse-v2-rollback.js')],
        input=json.dumps({'input': archive.read(app).decode(), 'catalogue': archive.read('assets/data.js').decode()}).encode(),
        stdout=subprocess.PIPE, check=True).stdout)
    if receipt['appSha256'] != hashlib.sha256(patched).hexdigest() or receipt['preserved'] is not True:
        raise ValueError('Migration rehearsal failed')
    with zipfile.ZipFile(target, 'x', compression=zipfile.ZIP_DEFLATED) as output:
        for name in names:
            output.writestr(zipfile.ZipInfo(name), patched if name == app else archive.read(name), compress_type=zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(target) as check:
        if check.namelist() != names or check.testzip() or any(
                check.read(n) != (patched if n == app else archive.read(n)) for n in names):
            raise ValueError('Readback mismatch')
print(json.dumps({'rehearsal': receipt, 'files': len(names), 'changed': [app], 'sha256': hashlib.sha256(target.read_bytes()).hexdigest()}))
