import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceReviewPlan,currentSourceReviewPlan} from '../scripts/episode-source-review-plan.js';
import {episodes,episodeFacts} from '../src/editorial.js';
import {collectSources} from '../scripts/episode-source-check.js';
import {readFileSync} from 'node:fs';
test('R346 current review plan separates exact ledger limitations and newly mapped URLs without claiming retrieval',()=>{
 const current=collectSources(episodes,episodeFacts),ledger=JSON.parse(readFileSync(new URL('../docs/EPISODE-SOURCE-REVIEW.json',import.meta.url),'utf8')),plan=currentSourceReviewPlan(7),rows=plan.batches.flatMap(b=>b.sources),seen=new Set();
 assert.equal(plan.currentUrls,current.length);assert.equal(plan.exactLedgerMatches,364);assert.equal(plan.recordedRetrieved,337);assert.equal(plan.pendingUrls,36);assert.equal(plan.notInLedger,9);assert.equal(plan.changedMappings,0);assert.equal(rows.length,new Set(rows.map(r=>r.url)).size);assert.ok(plan.batches.every(b=>b.sources.length<=7));assert.equal(rows.filter(r=>r.mapping==='not-in-ledger').length,9);
 const expected=current.filter(r=>!ledger.rows.some(l=>l.url===r.url&&l.status==='retrieved'));assert.deepEqual(rows.map(r=>r.url).sort(),expected.map(r=>r.url).sort());
 for(const r of rows){const gain=r.episodeIds.filter(id=>!seen.has(id)).length;assert.equal(r.newEpisodes,gain);for(const id of r.episodeIds)seen.add(id);}
 assert.equal(plan.distinctPendingEpisodes,seen.size);assert.equal(plan.batches.at(-1).cumulativeDistinctEpisodes,seen.size);assert.equal(plan.liveHttpMeasured,false);assert.equal(plan.factualAccuracyVerified,false);assert.equal(plan.publicationAuthorized,false);assert.equal(plan.commercialClearance,false);assert.deepEqual(plan,sourceReviewPlan([...current].reverse(),ledger,7));
});
test('R346 marginal episode coverage avoids redundant early review work and flags changed mappings',()=>{
 const url=x=>'https://example.invalid/'+x,source=(x,ids)=>({url:url(x),episodeIds:ids}),old=(x,ids)=>({url:url(x),scope:'active',status:'retrieved',httpStatus:null,currentEpisodeIds:ids,currentEpisodeCount:ids.length});
 const current=[source('a',['a','b','c']),source('b',['a','b']),source('c',['d','e']),source('d',['f'])],ledger={rows:[old('d',['old'])]},plan=sourceReviewPlan(current,ledger,2);
 assert.deepEqual(plan.batches.flatMap(b=>b.sources.map(s=>s.url)),['a','c','d','b'].map(url));assert.equal(plan.changedMappings,1);assert.equal(plan.notInLedger,3);assert.equal(plan.recordedRetrieved,0);assert.equal(plan.distinctPendingEpisodes,6);assert.equal(plan.batches[1].sources[1].newEpisodes,0);
 for(const size of [0,51,1.5])assert.throws(()=>sourceReviewPlan(current,ledger,size),/Invalid source review plan/);assert.throws(()=>sourceReviewPlan([...current,current[0]],ledger),/Invalid current source inventory/);assert.throws(()=>sourceReviewPlan(current,{rows:[...ledger.rows,...ledger.rows]}),/Invalid source ledger/);
});
