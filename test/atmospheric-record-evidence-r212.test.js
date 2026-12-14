import test from 'node:test';
import assert from 'node:assert/strict';
import {recordEvidence,evidencePanel} from '../src/record-evidence.js';
import {provenanceAudit} from '../src/field-provenance.js';
import {titles,renderRoute} from '../src/site.js';
import {details,episodes,episodeFacts} from '../src/editorial.js';
import worker from '../src/worker.js';
test('R212 field evidence distinguishes mapped facts and general references, never implies clearance',()=>{
 const r={id:'a',kind:'Film'},f={director:'A',rating:'PG',wikidataId:'Q1',wikidataFields:['director'],sources:['https://example.com/a']};const before=JSON.stringify([r,f]);const x=recordEvidence(r,f);assert.equal(x.counts.explicit,1);assert.equal(x.counts.recordOnly,1);const h=evidencePanel(r,f);assert.match(h,/Explicit field evidence — review required/);assert.match(h,/Record references only — no field mapping/);assert.match(h,/not independent factual verification or commercial clearance/);assert.match(h,/https:\/\/www.wikidata.org\/wiki\/Q1/);assert.equal(JSON.stringify([r,f]),before);
});
test('R212 season totals are excluded and episode citations do not imply individual field evidence',()=>{
 assert.equal(recordEvidence({id:'s',kind:'TV Season'},{runtime:100}).counts.total,0);const ep={id:'ep',source:'https://example.com/episode'},f={runtime:30,summary:'<script>private</script>'};const a=recordEvidence(ep,f,'episode');assert.equal(a.counts.explicit,0);assert.equal(a.counts.total,2);assert.doesNotMatch(evidencePanel(ep,f,'episode'),/<script>|private/);assert.match(evidencePanel({id:'a'},{}),/No populated fields/);
});
test('R212 per-record evidence totals reconcile to the existing whole catalogue audit',()=>{
 const whole=provenanceAudit({titles:titles.map(t=>t.e),details,episodes,episodeFacts});const sums=[...titles.map(({e})=>recordEvidence(e,details[e.id])),...episodes.map(ep=>recordEvidence(ep,episodeFacts[ep.id],'episode'))].reduce((a,x)=>({total:a.total+x.counts.total,explicit:a.explicit+x.counts.explicit,recordOnly:a.recordOnly+x.counts.recordOnly}),{total:0,explicit:0,recordOnly:0});assert.deepEqual(sums,{total:whole.counts.total,explicit:whole.counts.explicit,recordOnly:whole.counts.recordOnly});
});
test('R212 title and episode pages show field evidence and preserve staging protections',async()=>{
 for(const path of ['/title/'+titles[0].e.id,'/episode/'+episodes[0].id]){const r=await worker.fetch(new Request('https://staging.invalid'+path));assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');const h=await r.text();assert.equal((h.match(/class="record-evidence"/g)||[]).length,1);assert.match(h,/href="\/source-directory"/);assert.doesNotMatch(h,/rel="canonical"/);}assert.equal(renderRoute('/title/not-real').status,404);
});
