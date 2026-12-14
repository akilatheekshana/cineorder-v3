import test from 'node:test';
import assert from 'node:assert/strict';
import {searchCatalogue,normalizeFilters} from '../src/search.js';
import {renderRoute,local,titles} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import {releaseAnnouncements} from '../src/release-radar.js';
import {readResearchRegisters} from '../scripts/research-candidate-inventory.js';
import {readFieldEvidence,reconcileFieldEvidence} from '../scripts/research-field-overlay.js';
import worker from '../src/worker.js';
test('R201 runtime filters use individual known runtimes and exclude season totals',()=>{
 const all=searchCatalogue(''),short=searchCatalogue('',{runtime:'under60'}),mid=searchCatalogue('',{runtime:'91to120'});
 assert.equal(all.length,1278);assert.ok(short.length>0&&mid.length>0);assert.ok(short.every(r=>r.runtime>0&&r.runtime<60));assert.ok(mid.every(r=>r.runtime>=91&&r.runtime<=120));assert.equal(searchCatalogue('',{type:'season',runtime:'unknown'}).length,0);assert.equal(searchCatalogue('',{type:'universe',runtime:'under60'}).length,0);assert.ok(searchCatalogue('',{runtime:'unknown'}).every(r=>r.runtime===undefined&&!['season','universe'].includes(r.type)));
});
test('R201 numbered episode filters compose with universe, query and runtime',()=>{
 const rows=searchCatalogue('',{universe:'star-wars',season:'2',episode:'1',runtime:'under60'});assert.ok(rows.length>0);assert.ok(rows.every(r=>r.type==='episode'&&r.season===2&&r.episode===1&&r.runtime<60));assert.equal(searchCatalogue('',{type:'film',episode:'1'}).length,0);assert.equal(normalizeFilters({season:'<script>',runtime:'bad',episode:'1e0'}).season,'');assert.equal(normalizeFilters({season:'<script>',runtime:'bad',episode:'1e0'}).episode,'');
});
test('R201 HTTP search controls retain filters in pagination and keep staging protections',async()=>{
 const r=await worker.fetch(new Request('https://staging.invalid/search?type=episode&runtime=under60&season=1'));const h=await r.text();assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.match(h,/name="runtime"/);assert.match(h,/value="under60" selected/);assert.match(h,/name="season"/);assert.match(h,/runtime=under60&amp;season=1/);assert.match(h,/min \(source listing\)/);assert.doesNotMatch(renderRoute('/search',{runtime:'<script>alert(1)</script>'}).html,/<script>alert/);
});
test('R201 date/runtime research fills only missing fields and rejects changed approval or duplicate evidence',()=>{
 const regs=readResearchRegisters(),e=readFieldEvidence(),before=JSON.stringify(regs);const r=reconcileFieldEvidence(regs,e);assert.equal(r.dates,16);assert.equal(r.runtimes,8);assert.equal(r.before.missingDate-r.after.missingDate,16);assert.equal(r.before.missingRuntime-r.after.missingRuntime,8);assert.equal(r.publicationAuthorized,false);assert.equal(JSON.stringify(regs),before);assert.throws(()=>reconcileFieldEvidence(regs,{...e,publicationAuthorized:true}),/gate mismatch/);assert.throws(()=>reconcileFieldEvidence(regs,{...e,corrections:[...e.corrections,e.corrections[0]]}),/conflicting/);assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(releaseAnnouncements.length,6);
});
