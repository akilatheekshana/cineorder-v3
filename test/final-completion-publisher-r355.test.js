import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderRoute} from '../src/site.js';
import {editorialArticles} from '../src/editorial-library.js';
import worker from '../src/worker.js';
test('final completion register retains every original product requirement and all preparation items',()=>{
 const master=readFileSync(new URL('../docs/Cineorder_V3_Master_Requirements_R4.md',import.meta.url),'utf8'),register=readFileSync(new URL('../docs/V3-FINAL-COMPLETION-REGISTER.md',import.meta.url),'utf8');
 const required=[...new Set([...master.matchAll(/^- \[ \] ((?:CAT|ORD|UX|USR|SRC|TECH|OPS)-\d{2}) /gm)].map(m=>m[1]))].sort();
 const actual=[...register.matchAll(/^\| ((?:CAT|ORD|UX|USR|SRC|TECH|OPS)-\d{2}) \| (LOCAL|PARTIAL|BLOCKED|DEFERRED) \| (.+) \| (.+) \|$/gm)];
 assert.equal(required.length,35);assert.deepEqual(actual.map(m=>m[1]).sort(),required);assert.deepEqual(actual.filter(m=>m[2]==='DEFERRED').map(m=>m[1]),['TECH-05','OPS-05']);
 assert.deepEqual([...register.matchAll(/^\| (\d{2}) [^|]+\|/gm)].map(m=>m[1]),Array.from({length:21},(_,i)=>String(i+1).padStart(2,'0')));
});
test('publisher identity, reporting and privacy pages provide local management and no invented contact or service',async()=>{
 const about=renderRoute('/about.html').html,privacy=renderRoute('/privacy.html').html,terms=renderRoute('/terms.html').html,standards=renderRoute('/editorial-standards').html;
 assert.match(about,/id="publisher-identity"/);assert.match(about,/not a verified individual author/);assert.match(about,/id="reporting-guidance"/);assert.match(about,/cannot open a case/);assert.match(privacy,/id="privacy-management"/);assert.match(privacy,/not guaranteed permanent erasure/);assert.match(terms,/id="reporting-guidance"/);assert.match(standards,/href="\/about.html#feedback-draft"/);
 for(const a of editorialArticles){const html=renderRoute('/editorial/'+a.id).html;assert.match(html,/href="\/about.html#publisher-identity"/);assert.match(html,/Individual authorship and publication dates are not asserted/);}
 for(const path of ['/about.html','/privacy.html','/terms.html','/editorial-standards',...editorialArticles.map(a=>'/editorial/'+a.id)]){const r=await worker.fetch(new Request('https://preview.invalid'+path));assert.equal(r.status,200);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.equal(r.headers.get('cache-control'),'no-store');assert.equal((await worker.fetch(new Request('https://preview.invalid'+path,{method:'POST'}))).status,405);}
});
