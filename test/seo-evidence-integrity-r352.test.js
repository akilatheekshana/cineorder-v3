import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseRowsValid,queryRowsValid} from '../scripts/seo-evidence-integrity.js';
import {auditReportPassed} from '../scripts/offline-audit-bundle.js';
import {fixture} from './helpers/offline-audit-fixture.js';
const release=()=>structuredClone(fixture['seo-release-review']),query=()=>structuredClone(fixture['seo-query-review']);
test('R352 release evidence rejects unauthorized rows, duplicate aliases, bad legacy targets and parent cycles',()=>{
 assert.ok(releaseRowsValid(release()));
 for(const change of [r=>r.rows[0].indexingAuthorized=true,r=>r.rows[0].parentPath='/',r=>{r.rows[0].parentPath='/';r.rows[0].breadcrumbReview=true;},r=>r.aliases[0].preferredPath='/missing',r=>r.legacyRoutes[0].redirectAuthorized=true,r=>r.scope.dispositions['content-review']=2,r=>r.aliases.push({...r.aliases[0]})]){const r=release();change(r);assert.equal(releaseRowsValid(r),false);assert.equal(auditReportPassed('seo-release-review',r),false);}
});
test('R352 query evidence rejects misleading counts, canonical hints and invalid route classification',()=>{
 assert.ok(queryRowsValid(query(),release()));
 const seed=query();seed.rows[0].exampleSeed='/?filter=existing';assert.ok(queryRowsValid(seed,release()));
 for(const change of [r=>r.rows[0].canonicalTargetHint='/missing',r=>r.rows[0].action='hold-distinct-content',r=>r.rows[0].metadataEquivalent=false,r=>r.rows[0].links=0,r=>r.rows[0].path='/bad#hash?a=1',r=>r.rows.push({...r.rows[0]}),r=>r.counts['equivalent-default-candidate']=2]){const q=query();change(q);assert.equal(queryRowsValid(q),false);assert.equal(auditReportPassed('seo-query-review',q),false);}
 const q=query();q.rows[0].path='/missing?a=1';assert.ok(queryRowsValid(q));assert.equal(queryRowsValid(q,release()),false);
});
