import test from 'node:test';
import assert from 'node:assert/strict';
import {searchResultSummary} from '../src/search-discovery.js';
import {sortSearchResults} from '../src/browse-preferences.js';
import {searchCatalogue,searchOptions} from '../src/search.js';
import {consolidatedResearch} from '../scripts/research-consolidated.js';
import {readResearchRegisters} from '../scripts/research-candidate-inventory.js';
import {readYearEvidence} from '../scripts/research-evidence-overlay.js';
import {readFieldEvidence} from '../scripts/research-field-overlay.js';
import worker from '../src/worker.js';
test('R203 runtime ordering keeps unknown values last, never changes input',()=>{
 const rows=[{id:'a',label:'A',runtime:120},{id:'b',label:'B'},{id:'c',label:'C',runtime:45},{id:'d',label:'D',runtime:0}];const before=JSON.stringify(rows);
 assert.deepEqual(sortSearchResults(rows,'shortest').map(r=>r.id),['c','a','b','d']);assert.deepEqual(sortSearchResults(rows,'longest').map(r=>r.id),['a','c','b','d']);assert.equal(JSON.stringify(rows),before);
});
test('R203 result breakdown counts current search scope and distinguishes missing runtimes',()=>{
 const rows=searchCatalogue('',{universe:'star-wars'});const r=searchResultSummary(rows,searchOptions.types);
 assert.equal(r.groups.reduce((n,x)=>n+x.count,0),rows.length);assert.equal(r.knownRuntime+r.unknownRuntime,rows.filter(x=>['film','episode','short','alternate'].includes(x.type)).length);assert.ok(r.knownRuntime>0);assert.ok(r.groups.every(g=>g.count>0));
});
test('R203 HTTP search summary and runtime sort preserve valid filters and staging headers',async()=>{
 const res=await worker.fetch(new Request('https://staging.invalid/search?universe=star-wars&runtime=under60&sort=shortest'));const h=await res.text();assert.equal(res.status,200);assert.equal(res.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(res.headers.get('Cache-Control'),'no-store');assert.match(h,/aria-label="Filtered search overview"/);assert.match(h,/value="shortest" selected/);assert.match(h,/type=episode&amp;universe=star-wars&amp;runtime=under60&amp;sort=shortest/);assert.match(h,/without listed runtimes/);
});
test('R203 consolidated research combines both overlays without mutating evidence or granting clearance',()=>{
 const regs=readResearchRegisters(),years=readYearEvidence(),fields=readFieldEvidence(),before=JSON.stringify([regs,years,fields]);const r=consolidatedResearch(regs,years,fields);
 assert.deepEqual(r.overlayCounts,{years:5,dates:16,runtimes:8});assert.equal(r.stats.missingYear,0);assert.equal(r.stats.missingDate,14);assert.equal(r.stats.missingRuntime,22);assert.equal(r.evidence.length,21);assert.equal(r.publicationAuthorized,false);assert.equal(r.commercialClearance,false);assert.equal(r.scopeApproved,false);assert.equal(r.guides.reduce((n,g)=>n+g.missingDate,0),14);assert.ok(r.rows.find(x=>x.title==='Hotel Transylvania').gaps.includes('source-discrepancy'));assert.equal(JSON.stringify([regs,years,fields]),before);assert.throws(()=>consolidatedResearch(regs,years,{...fields,scopeApproved:true}),/gate mismatch/);
});
