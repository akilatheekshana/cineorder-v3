import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../src/catalogue.js';
import {catalogueNameQuery,filterUniverses,catalogueLayoutHref} from '../src/catalogue-discovery.js';
import worker from '../src/worker.js';
const route=async params=>{const r=await worker.fetch(new Request('https://audit.invalid/universes?'+new URLSearchParams(params)));assert.equal(r.status,200);return r.text();};
test('R161 universe name filtering is case-insensitive, bounded and non-mutating',()=>{
 const before=JSON.stringify(catalogue);
 assert.deepEqual(filterUniverses(catalogue,'  WARS   STAR  ').map(g=>g.id),['star-wars']);
 assert.equal(filterUniverses(catalogue,'').length,catalogue.length);
 assert.equal(filterUniverses(catalogue,'no-such-universe').length,0);
 assert.equal(JSON.stringify(catalogue),before);
 assert.equal(Array.from(catalogueNameQuery('😀'.repeat(121))).length,120);
 assert.equal(catalogueLayoutHref('list','name','Star Wars'),'/universes?mode=list&sort=name&name=Star%20Wars');
});
test('R161 server catalogue search works without JavaScript and preserves sort and layout',async()=>{
 const html=await route({name:'Star Wars',sort:'name',mode:'list'});
 assert.match(html,/name="name" maxlength="120" value="Star Wars"/);
 assert.match(html,/href="\/universes\?mode=grid&amp;sort=name&amp;name=Star%20Wars"/);
 assert.match(html,/href="\/universes\?mode=list&amp;sort=name">Clear universe search<\/a>/);
 const ids=[...html.matchAll(/class="tile universe-tile" data-category="[^"]+" data-universe="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(ids,['star-wars']);
});
test('R161 empty results and escaped search values are safe and recoverable',async()=>{
 const html=await route({name:'<script>" &'});
 assert.match(html,/No universes match this name/);
 assert.match(html,/value="&lt;script&gt;&quot; &amp;"/);
 assert.doesNotMatch(html,/<script>"/);
 assert.match(html,/>Clear universe search<\/a>/);
});
