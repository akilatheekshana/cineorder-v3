import test from 'node:test';
import assert from 'node:assert/strict';
import {commercialFieldReview} from '../scripts/commercial-field-review.js';
import {providerWorksheet,providerReviewReceipt} from '../scripts/commercial-provider-worksheets.js';
const report=commercialFieldReview(),first=report.groups[0].provider;
test('R283 provider templates partition reference inventory without mutating or approving evidence',()=>{
 const templates=report.groups.map(g=>providerWorksheet(report,g.provider)),refs=templates.flatMap(w=>w.scope.references.map(r=>r.url));
 assert.equal(new Set(refs).size,report.references.length);assert.equal(refs.length,report.references.length);
 assert.ok(templates.every(w=>!w.commercialClearance&&!w.currentTermsVerified&&!w.publicationAuthorized));
 const original=report.references.find(r=>r.provider===first).url;templates[0].scope.references[0].url='changed';assert.equal(report.references.find(r=>r.provider===first).url,original);
});
test('R283 partial research receipts preserve pending providers and never grant clearance',()=>{
 const w=providerWorksheet(report,first);w.decision='review-terms';w.note='Check current commercial terms.';
 const result=providerReviewReceipt(report,[w]);assert.equal(result.counts['review-terms'],1);assert.equal(result.counts.pending,report.groups.length-1);assert.equal(result.commercialClearance,false);assert.equal(result.currentTermsVerified,false);assert.ok(result.rows.every(r=>!r.publicationAuthorized));
});
test('R283 rejects stale, duplicate, altered scope, approval and invalid research actions',()=>{
 const fresh=()=>providerWorksheet(report,first),w=fresh();assert.throws(()=>providerReviewReceipt(report,[w,w]));
 for(const mutate of [x=>{x.inventoryDigest='stale';},x=>{x.scope.references.pop();},x=>{x.commercialClearance=true;},x=>{x.decision='approve';},x=>{x.note='not pending';},x=>{x.decision='review-terms';},x=>{x.extra=true;}]){const v=fresh();mutate(v);assert.throws(()=>providerReviewReceipt(report,[v]));}
});
