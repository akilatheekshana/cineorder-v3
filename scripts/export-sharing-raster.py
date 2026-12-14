"""Export repository-generated sharing proposals to offline PNGs using existing dependencies only."""
import argparse
import hashlib
import io
import json
import re
import subprocess
from pathlib import Path
from xml.etree import ElementTree as ET

GATES = ('ownerApproved', 'commercialClearance', 'publicationAuthorized', 'socialMetadataAuthorized')
NS = '{http://www.w3.org/2000/svg}'
ALLOWED = {'svg','rect','path','circle','g','text','tspan','title'}

def digest(data):
    return hashlib.sha256(data).hexdigest()

def rasterize(row):
    import cairosvg
    from PIL import Image
    svg = row['svg']
    if any(row.get(k) is not False for k in GATES) or not isinstance(svg, str) or len(svg) > 30000 or digest(svg.encode()) != row['sha256']:
        raise ValueError('Unexpected proposal identity or gates')
    if re.search(r'<!|<\?|\b(?:href|src|on[a-z]+|style)\s*=|url\s*\(', svg, re.I):
        raise ValueError('Unexpected SVG content')
    root = ET.fromstring(svg)
    if root.tag != NS+'svg' or any(e.tag not in {NS+t for t in ALLOWED} for e in root.iter()):
        raise ValueError('Unexpected SVG elements')
    if (row['width'],row['height']) != (1200,630) or root.get('width') != '1200' or root.get('height') != '630':
        raise ValueError('Unexpected dimensions')
    png = cairosvg.svg2png(bytestring=svg.encode(), output_width=1200, output_height=630, unsafe=False)
    with Image.open(io.BytesIO(png)) as image:
        image.load()
        if image.format != 'PNG' or image.size != (1200,630) or image.convert('RGB').getextrema() == ((0,0),(0,0),(0,0)):
            raise ValueError('Unexpected raster result')
    return png

def export(out):
    import cairosvg
    import PIL
    root = Path(__file__).resolve().parent.parent
    out = out.resolve()
    if out == root or root in out.parents:
        raise ValueError('Output must be outside the source checkout')
    pack = json.loads(subprocess.check_output(['node',str(root/'scripts/sharing-raster-inventory.js')],cwd=root))
    if pack['status'] != 'offline-raster-inputs' or any(pack.get(k) is not False for k in GATES):
        raise ValueError('Unexpected pack status')
    rows=pack['rows']
    if not rows or len({r['path'] for r in rows}) != len(rows) or len({r['file'] for r in rows}) != len(rows):
        raise ValueError('Duplicate or empty proposal inventory')
    out.mkdir(exist_ok=False)
    result=[]
    for row in rows:
        if not re.fullmatch(r'[0-9a-f]{64}\.png',row['file']) or row['file'] != digest(row['path'].encode())+'.png':
            raise ValueError('Unexpected filename')
        png=rasterize(row)
        with (out/row['file']).open('xb') as handle: handle.write(png)
        result.append({**{k:row[k] for k in ('path','file','source','width','height',*GATES)},'svgSha256':row['sha256'],'pngSha256':digest(png),'bytes':len(png)})
    manifest={'status':'offline-raster-proposals','rows':result,'held':pack['held'],'renderer':{'CairoSVG':cairosvg.__version__,'Pillow':PIL.__version__},**dict.fromkeys(GATES,False),'note':'PNG decoding and dimensions verified. Font metrics, clipping, visual approval, rights and actual social-platform rendering are not certified.'}
    with (out/'manifest.json').open('x',encoding='utf-8') as handle: json.dump(manifest,handle,indent=2)
    print(json.dumps({'status':manifest['status'],'count':len(result),'held':pack['held'],'uniqueRasterDigests':len({r['pngSha256'] for r in result})}))

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,required=True)
    export(parser.parse_args().out)
