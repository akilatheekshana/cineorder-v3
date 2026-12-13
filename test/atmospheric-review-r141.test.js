import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {cp,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadReviewArt} from '../scripts/atmospheric-review-assets.mjs';
import worker from '../src/worker.js';
const manifest=JSON.parse(await readFile(new URL('../docs/atmospheric-review/R3-integrity-and-assets.json',import.meta.url),'utf8'));
const directory=fileURLToPath(new URL('../docs/atmospheric-review/art/',import.meta.url));
const digest=b=>createHash('sha256').update(b).digest('hex');
test('R141 review artwork matches the seven original fingerprints; response copies cannot mutate the cache',async()=>{
 const art=await loadReviewArt();assert.equal(manifest.art.length,7);assert.equal(manifest.production_approval,false);
 for(const record of manifest.art){const key='/'+record.file,bytes=art.get(key);assert.equal(bytes.length,record.bytes);assert.equal(digest(bytes),record.sha256);bytes.fill(0);assert.equal(digest(art.get(key)),record.sha256);assert.ok(art.css.includes(key));}
 for(const key of ['/review-art/unknown.webp','/review-art/horizon.webp?x=1','/review-art/../review-art/horizon.webp','/review-art/%68orizon.webp'])assert.equal(art.get(key),null);
});
test('R141 missing or altered review artwork stops initialization',async()=>{
 const temp=await mkdtemp(path.join(tmpdir(),'cineorder-art-test-'));
 try{const dir=path.join(temp,'art');await cp(directory,dir,{recursive:true});const file=path.join(dir,'avatar.webp'),original=await readFile(file),changed=Buffer.from(original);changed[changed.length-1]^=1;await writeFile(file,changed);await assert.rejects(loadReviewArt(dir),/fingerprint mismatch/);await rm(file);await assert.rejects(loadReviewArt(dir),/ENOENT/);}finally{await rm(temp,{recursive:true,force:true});}
});
test('R141 actual public Worker refuses private review artwork and never injects its URLs',async()=>{
 const request=(p,method='GET')=>worker.fetch(new Request('https://staging.invalid'+p,{method}));
 for(const record of manifest.art){for(const method of ['GET','HEAD','POST']){const response=await request('/'+record.file,method);assert.equal(response.status,method==='POST'?405:404);assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.match(response.headers.get('Content-Security-Policy'),/img-src 'self'/);assert.doesNotMatch(response.headers.get('Content-Type'),/^image\//);}}
 for(const route of ['/','/assets/foundation.css','/guides/avatar.html','/title/star-wars-cw1']){const response=await request(route);assert.equal(response.status,200);assert.doesNotMatch(await response.text(),/\/review-art\//);}
});
