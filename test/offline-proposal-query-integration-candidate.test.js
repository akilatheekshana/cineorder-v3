import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReviewSnapshot} from '../scripts/catalogue-export.js';
import {createOfflineAdmin} from '../scripts/offline-admin.js';
const report = JSON.parse(readFileSync(new URL('../docs/PHASE06-C1-ADMIN-R130.json', import.meta.url), 'utf8'));
test('private admin list uses existing permissions and leaves original baseline and history intact', () => {
  const snapshot = buildReviewSnapshot(report.verifiedR129.sourceCommit);
  const harness = createOfflineAdmin(snapshot,[{id:'editor-a',role:'editor'},{id:'audit-a',role:'auditor'}]);
  const {actors} = harness, editor = actors['editor-a'], auditor = actors['audit-a'];
  try {
    const r = editor.record('star-wars-1');
    const p = editor.create({baseRevision:r.baseRevision,entityId:'star-wars-1',field:'summary',value:'Synthetic local review candidate only.',sourceIds:[r.references[0].source_id],reason:'Local proposal query test'});
    const before = harness.verifyBaseline();
    assert.deepEqual(auditor.listProposals({entityId:'star-wars-1',field:'summary',state:'draft'}).proposals.map(x=>x.proposal_id),[p.proposal_id]);
    assert.equal(editor.listProposals({state:'reviewed'}).total,0);
    assert.throws(()=>auditor.listProposals({pageSize:51}),/Invalid proposal query/);
    assert.deepEqual(harness.verifyBaseline(),before);
  } finally { harness.close(); }
  assert.throws(()=>auditor.listProposals(),/closed/);
});
