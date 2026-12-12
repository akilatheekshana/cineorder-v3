"""Offline candidate preparation, not publication. Requires local Python and Pillow.
Usage: python scripts/prepare-background.py input.jpg slug media-review
No network, no automatic import. Outputs review-only WebP files and JSON.
"""
import argparse, hashlib, json, re, io, warnings
from pathlib import Path
from PIL import Image, ImageOps
PROFILES={"mobile":(640,90000),"tablet":(960,160000),"desktop":(1600,280000)}
def main():
    p=argparse.ArgumentParser()
    p.add_argument("input",type=Path);p.add_argument("slug");p.add_argument("output",type=Path)
    a=p.parse_args()
    if not re.fullmatch(r"[a-z0-9-]{1,64}",a.slug):p.error("Invalid slug")
    if a.output.name!="media-review" or a.output.is_symlink():p.error("Use a dedicated media-review folder")
    if a.input.stat().st_size>80_000_000:p.error("Input exceeds 80 MB")
    data=a.input.read_bytes()
    Image.MAX_IMAGE_PIXELS=60_000_000
    with warnings.catch_warnings():
        warnings.simplefilter("error",Image.DecompressionBombWarning)
        with Image.open(io.BytesIO(data)) as src:
            if src.format not in {"JPEG","PNG","WEBP"} or getattr(src,"n_frames",1)!=1:p.error("Only still JPEG, PNG or WebP")
            im=ImageOps.exif_transpose(src).convert("RGB")
    a.output.mkdir(parents=True,exist_ok=True)
    targets=[a.output/f"{a.slug}-{k}.webp" for k in PROFILES]+[a.output/f"{a.slug}.json"]
    if any(t.exists() or t.is_symlink() for t in targets):p.error("Review outputs already exist")
    rows=[];prepared=[]
    for profile,(size,budget) in PROFILES.items():
        v=im.copy();v.thumbnail((size,size),Image.Resampling.LANCZOS)
        payload=None
        for q in (84,78,72,66,60,54,48,42):
            buf=io.BytesIO();v.save(buf,format="WEBP",quality=q,method=6)
            if len(buf.getvalue())<=budget:payload=buf.getvalue();break
        if payload is None:raise SystemExit(f"{profile}: byte budget not met; no output written")
        target=a.output/f"{a.slug}-{profile}.webp"
        prepared.append((target,payload))
        rows.append({"profile":profile,"format":"webp","width":v.width,"height":v.height,"bytes":len(payload),"sha256":hashlib.sha256(payload).hexdigest(),"originalSha256":hashlib.sha256(data).hexdigest(),"path":"media-review/"+target.name,"status":"prepared-not-approved","changes":f"EXIF orientation applied; RGB conversion; resized without upscaling; WebP quality {q}; metadata omitted"})
    for target,payload in prepared:
        with target.open("xb") as f:f.write(payload)
    with targets[-1].open("x",encoding="utf-8") as f:json.dump({"commercialClearance":False,"variants":rows},f,indent=2)
if __name__=="__main__":main()
