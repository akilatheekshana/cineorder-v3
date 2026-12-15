import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceReviewWorksheet,reviewSourceWorksheets,parseSourceWorksheets} from '../scripts/episode-source-review-worksheet.js';
import {currentSourceReviewPlan} from '../scripts/episode-source-review-plan.js';
test('R348 source review drafts are tied to the current plan and retain unresolved work',()=>{
 const plan=currentSourceReviewPlan(),a=sourceReviewWorksheet('batch-1'),b=sourceReviewWorksheet('batch-2');
 a.rows[0].decision='reported-retrieved';a.rows[0].note='Synthetic observation: content not verified';b.rows[0].decision='seek-alternative';b.rows[0].note='Synthetic research lead';
 const report=reviewSourceWorksheets([b,a]);assert.equal(report.planDigest,a.planDigest);assert.equal(report.batchesSubmitted,2);assert.equal(report.counts.pending,plan.pendingUrls-2);assert.equal(report.counts['reported-retrieved'],1);assert.equal(report.counts['seek-alternative'],1);assert.equal(report.rows.length,plan.pendingUrls);assert.equal(report.distinctEpisodesWithDraftDecisions,new Set([...plan.batches[0].sources[0].episodeIds,...plan.batches[1].sources[0].episodeIds]).size);
 assert.deepEqual(report,reviewSourceWorksheets([a,b]));assert.equal(reviewSourceWorksheets([]).counts.pending,plan.pendingUrls);for(const key of ['liveHttpMeasured','factualAccuracyVerified','publicationAuthorized','commercialClearance','canonicalImportSupported'])assert.equal(report[key],false);
});
test('R348 stale, cross-batch, ambiguous and unauthorized worksheet shapes fail closed',()=>{
 const a=sourceReviewWorksheet('batch-1'),b=sourceReviewWorksheet('batch-2');assert.throws(()=>reviewSourceWorksheets([a,a]),/duplicate/);assert.throws(()=>reviewSourceWorksheets([a],7),/Stale/);assert.throws(()=>reviewSourceWorksheets([{...a,publicationAuthorized:true}]),/Stale/);assert.throws(()=>sourceReviewWorksheet('missing'),/Unknown/);
 for(const row of [{...a.rows[0],url:b.rows[0].url},{...a.rows[0],decision:'approved',note:'no'},{...a.rows[0],decision:'defer'},{...a.rows[0],note:'unresolved'},{...a.rows[0],decision:'defer',note:'bad\u0000note'}])assert.throws(()=>reviewSourceWorksheets([{...a,rows:[row,...a.rows.slice(1)]}]),/Invalid source review row|requires a note/);
 let reads=0;const getter=Object.defineProperty({...a.rows[0]},'note',{enumerable:true,get(){reads++;return '';}});assert.throws(()=>reviewSourceWorksheets([{...a,rows:[getter,...a.rows.slice(1)]}]),/Invalid source review row/);assert.equal(reads,0);assert.throws(()=>reviewSourceWorksheets(Array(1)),/Invalid worksheet collection/);
 assert.deepEqual(parseSourceWorksheets(JSON.stringify([a])),[a]);assert.throws(()=>parseSourceWorksheets('[{"note":"first","\\u006eote":"second"}]'),/Ambiguous/);
});
