// Review-only artwork. Never imported by the public Worker or the build configuration.
import {createHash} from 'node:crypto';
import {lstat,readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../docs/atmospheric-review/art/',import.meta.url));
const records=Object.freeze([
 ['avatar',24340,'8bf490ec2aa8a9bea4c3da15c3b464b5d6a9257a2c67917a3bc4c7248086f37f'],
 ['dc-extended-universe',19030,'27db33da4cd9deb8ffbf8ab3314461b653825a9a75a8f2f7b9d3d45b3fe2dc6c'],
 ['horizon',146532,'dfec40a1700c3281a44832f7476bde06c3b3dc8bac8a879245ba8bad1920c3ac'],
 ['horizon-mobile',112550,'298a6cd2311d3914d2e9ad791397ded5ccdd36769bd808d8e0882ffde678d618'],
 ['marvel',26174,'4535793df1b2088244ffd631f25266822360ff89cea028c66f0a66c876f55385'],
 ['middle-earth',12320,'f07db455ef45313b2de0c61d3d08929a0ec4d25d25b1b4ec7ea30781a3727427'],
 ['star-wars',17400,'6e7163055eb5dafbf1816b518976785a265271e18e38b49e4dda1922eea384c1']
].map(Object.freeze));
export async function loadReviewArt(directory=root){
 const dir=path.resolve(directory),st=await lstat(dir);
 if(!st.isDirectory()||await realpath(dir)!==dir)throw Error('Review artwork directory must be a real directory');
 const assets=new Map();
 for(const [name,size,digest] of records){
  const file=path.join(dir,name+'.webp'),info=await lstat(file);
  if(!info.isFile()||info.size!==size||await realpath(file)!==file)throw Error('Invalid review artwork: '+name);
  const bytes=await readFile(file);
  if(bytes.length!==size||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP'||createHash('sha256').update(bytes).digest('hex')!==digest)throw Error('Review artwork fingerprint mismatch: '+name);
  assets.set('/review-art/'+name+'.webp',bytes);
 }
 return Object.freeze({
  get(rawPath){const bytes=assets.get(rawPath);return bytes?Buffer.from(bytes):null;},
  css:'\n:root{--local-review-art-opacity:0;'+records.map(([name])=>`--local-review-${name}:url('/review-art/${name}.webp');`).join('')+'}'
 });
}
