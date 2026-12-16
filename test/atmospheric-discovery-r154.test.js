import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../src/catalogue.js';
import {catalogueSort,sortUniverses,catalogueLayoutHref} from '../src/catalogue-discovery.js';
import {releaseRows,releaseView} from '../src/release-radar.js';
import worker from '../src/worker.js';
test('R154 universe sorting preserves every ID and original catalogue order',()=>{
 const before=JSON.stringify(catalogue),names=sortUniverses(catalogue,'name'),sizes=sortUniverses(catalogue,'size');
 assert.equal(JSON.stringify(catalogue),before);assert.deepEqual(names.map(g=>g.id).sort(),catalogue.map(g=>g.id).sort());
 assert.ok(names.every((g,i)=>!i||names[i-1].name.localeCompare(g.name,'en')<=0));assert.ok(sizes.at(-1).url);
 assert.ok(sizes.filter(g=>!g.url).every((g,i,a)=>!i||a[i-1].entries.length>=g.entries.length));
 assert.equal(catalogueSort('invalid'),'default');assert.equal(catalogueLayoutHref('list','name'),'/universes?mode=list&sort=name');
});
test('R154 Worker renders sorted catalogue and retains sort when changing layouts',async()=>{
 const response=await worker.fetch(new Request('https://audit.invalid/universes?mode=list&sort=name'));
 assert.equal(response.status,200);const html=await response.text();assert.match(html,/value="name" selected/);assert.match(html,/href="\/universes\?mode=grid&amp;sort=name"/);
 const ids=[...html.matchAll(/class="tile universe-tile" data-category="[^"]+" data-universe="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(ids,sortUniverses(catalogue,'name').map(g=>g.id));
});
test('R154 passed and stale schedules remain distinct and never imply availability',async()=>{
 assert.equal(releaseView('invalid'),'upcoming');assert.equal(releaseRows('2026-12-19','passed').length,2);assert.deepEqual(releaseRows('2027-01-11','recheck').map(r=>r.id),['radar-supernova','radar-dragon-two','radar-fast-forever']);
 assert.deepEqual(releaseRows('2027-01-15','recheck').map(r=>r.id),['radar-supernova','radar-dragon-two','radar-shrek-five','radar-fast-forever']);assert.equal(releaseRows('2026-12-12','passed').length,0);
 for(const view of ['passed','recheck']){const r=await worker.fetch(new Request('https://audit.invalid/release-radar?view='+view));assert.equal(r.status,200);assert.ok((await r.text()).includes('href="/release-radar?view='+view+'" aria-current="page"'));}
});
