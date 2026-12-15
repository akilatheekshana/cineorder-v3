import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {listOfflineProposals} from '../scripts/offline-proposal-query.js';
function fixture(fn) {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec('CREATE TABLE review_queue(proposal_id TEXT PRIMARY KEY, base_revision TEXT NOT NULL, proposed_diff_json TEXT NOT NULL, evidence_rights_json TEXT NOT NULL, state TEXT NOT NULL, version INTEGER NOT NULL, reviewer_reference TEXT)');
    const insert = db.prepare('INSERT INTO review_queue VALUES(?,?,?,?,?,?,?)');
    for (const [id, base, entityId, field, state] of [['d','b','title-a','runtime','draft'],['b','b','title-a','summary','reviewed'],['a','b','title-a','summary','draft'],['c','b','title-b','summary','draft'],['e','old','title-a','summary','draft']]) {
      insert.run(id, base, JSON.stringify({entityId,field}), JSON.stringify({rightsClearance:false,publicationAuthorized:false}), state, 1, null);
    }
    fn(db);
  } finally { db.close(); }
}
test('stable pagination excludes proposals from a different baseline and does not mutate rows', () => fixture(db => {
  const before = db.prepare('SELECT * FROM review_queue ORDER BY proposal_id').all();
  const a = listOfflineProposals(db, 'b', {pageSize:2});
  const b = listOfflineProposals(db, 'b', {page:2,pageSize:2});
  assert.deepEqual(a.proposals.map(p=>p.proposal_id), ['a','b']);
  assert.deepEqual(b.proposals.map(p=>p.proposal_id), ['c','d']);
  assert.equal(a.total,4); assert.equal(a.pages,2);
  assert.equal(a.publicationAuthorized,false); assert.equal(a.authActivated,false);
  assert.deepEqual(db.prepare('SELECT * FROM review_queue ORDER BY proposal_id').all(),before);
}));
test('all filters intersect and empty queries return a stable first page', () => fixture(db => {
  const r = listOfflineProposals(db,'b',{state:'draft',field:'summary',entityId:'title-a'});
  assert.deepEqual(r.proposals.map(p=>p.proposal_id),['a']);
  assert.equal(r.proposals[0].evidence.rightsClearance,false);
  const empty = listOfflineProposals(db,'b',{entityId:'missing'});
  assert.equal(empty.total,0); assert.equal(empty.pages,1); assert.deepEqual(empty.proposals,[]);
}));
test('invalid, unknown, out-of-range and injection-shaped parameters fail closed', () => fixture(db => {
  for (const options of [null,[],{state:'all'},{field:'id'},{entityId:"x' OR 1=1"},{page:0},{page:501},{pageSize:51},{pageSize:1.5},{sort:'state'},{[Symbol('x')]:1}]) assert.throws(()=>listOfflineProposals(db,'b',options),/Invalid proposal query/);
  assert.throws(()=>listOfflineProposals(db,'b',{page:2,pageSize:50}),/out of range/);
}));
