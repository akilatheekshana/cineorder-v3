"""Offline review-only PNG exporter. Requires existing CairoSVG and Pillow.
Run at repo root: python scripts/export-brand-review.py --out /path/to/new-directory
No downloads, external services, repository mutation, or publication.
"""
import argparse, hashlib, io, json, re, subprocess
from pathlib import Path
from xml.etree import ElementTree as ET

def rasterize(row):
    import cairosvg
    from PIL import Image
    svg = row["svg"]
    if not isinstance(svg, str) or len(svg)>30000 or re.search(r"<!|<\?|\b(?:href|src|on[a-z]+)\s*=|url\s*\(",svg,re.I):
        raise ValueError("Unexpected SVG content")
    root=ET.fromstring(svg)
    allowed={"svg","rect","path","circle","g","text","tspan"}
    ns="{http://www.w3.org/2000/svg}"
    if root.tag!=ns+"svg" or any(not e.tag.startswith(ns) or e.tag[len(ns):] not in allowed for e in root.iter()):
        raise ValueError("Unexpected SVG elements")
    w,h=row["width"],row["height"]
    if (w,h) not in {(16,16),(32,32),(64,64),(720,192),(1200,630)}:
        raise ValueError("Unexpected raster dimensions")
    if root.get("width")!=str(w) or root.get("height")!=str(h):
        raise ValueError("SVG dimensions do not match record")
    png=cairosvg.svg2png(bytestring=svg.encode("utf-8"),output_width=w,output_height=h,unsafe=False)
    with Image.open(io.BytesIO(png)) as img:
        img.load()
        if img.format!="PNG" or img.size!=(w,h):
            raise ValueError("Unexpected PNG")
    return png

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",required=True,type=Path)
    args=parser.parse_args()
    data=json.loads(subprocess.check_output(["node","scripts/brand-review-export.js"],text=True))
    if len(data)!=381 or len({r["id"] for r in data})!=len(data):
        raise ValueError("Unexpected review export inventory")
    args.out.mkdir(parents=True,exist_ok=False)
    manifest=[]
    for row in data:
        name=row["id"].replace(":","-")
        if not re.fullmatch(r"[a-z0-9-]+",name):
            raise ValueError("Unexpected output filename")
        png=rasterize(row)
        path=args.out/(name+".png")
        with path.open("xb") as file: file.write(png)
        manifest.append({"id":row["id"],"path":path.name,"width":row["width"],"height":row["height"],"sourceSha256":hashlib.sha256(row["svg"].encode()).hexdigest(),"pngSha256":hashlib.sha256(png).hexdigest(),"ownerApproved":False,"commercialClearance":False,"status":"review-only"})
    (args.out/"manifest.json").write_text(json.dumps(manifest,indent=2),encoding="utf-8")
    print(f"Exported {len(manifest)} review-only PNGs. No publication performed.")

if __name__=="__main__": main()
