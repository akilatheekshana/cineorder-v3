import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {assessUsage,captureUsage} from '../scripts/worker-usage.js';
import {updateSchedule} from '../scripts/release-update.js';
import {activeIssues,openQueue,ingest,respond} from '../scripts/issue-response.js';
import {buildFeedbackDraft} from '../src/feedback-draft.js';
const load=name=>JSON.parse(readFileSync(new URL('../docs/'+name+'-2026-12-16.json',import.meta.url)));
const usage=load('WORKER-USAGE'),schedule=load('RELEASE-DIRECT'),now=Date.parse('2026-12-16T15:57:00Z');
test('read-only adapter requests a delayed UTC interval and strips script names',async()=>{
 const calls=[];
 const api={async request({path,method,body}){
  calls.push(method);
  if(path==='/graphql'){
   assert.match(body.query,/^query\(/);assert.equal(body.variables.start,usage.start);assert.equal(body.variables.end,usage.end);
   const metrics=structuredClone(usage.metrics);
   metrics.byWorker[0].dimensions={scriptName:'cineorder-v3-public'};
   return {data:{viewer:{accounts:[metrics]}},errors:null};
  }
  if(path.endsWith('/database'))return {result:usage.databases.map(file_size=>({file_size,name:'private'})),result_info:{total_count:2}};
  return {result:{deployments:[{versions:usage.versions}]}};
 }};
 const id='b'.repeat(32);
 assert.deepEqual(await captureUsage(api,id,now),usage);
 assert.deepEqual(calls,['POST','GET','GET']);
 await assert.rejects(captureUsage(api,id,Date.parse(usage.start)+60000));
});
test('measured usage preserves unknown D1, rejects inconsistent and partial results',()=>{
 const r=assessUsage(usage,now);
 assert.equal(r.guest.requests,2440);assert.equal(r.guest.errors,0);assert.equal(r.usage.d1RowsRead,null);
 assert.equal(r.planVerified,false);assert.equal(r.accountHeadroomVerified,false);
 assert.equal(assessUsage(usage,now+86400000).stale,true);
 for(const change of [
  s=>s.metrics.byWorker[0].sum.requests++,s=>s.total++,s=>s.errors=['error'],s=>s.versions[0].percentage--,
  s=>s.metrics.d1AnalyticsAdaptiveGroups.push({sum:{rowsRead:0}}),s=>s.databases[0]=-1,
  s=>s.end='2026-12-17T00:01:00Z',s=>s.metrics.byWorker[0].guest=false
 ]){const s=structuredClone(usage);change(s);assert.throws(()=>assessUsage(s,now));}
});
test('quota and availability incidents trigger holds without granting approvals',()=>{
 const s=structuredClone(usage);
 s.metrics.d1AnalyticsAdaptiveGroups=[{sum:{rowsRead:3000000,rowsWritten:80000}}];
 for(const row of [...s.metrics.byWorker,...s.metrics.workersInvocationsAdaptive])row.sum.errors=3;
 const r=assessUsage(s,now);assert.deepEqual(r.warnings,['d1RowsRead']);assert.deepEqual(r.pause,['d1RowsWritten']);
 assert.equal(r.incident.severity,'critical');assert.deepEqual(r.incident.affected,['availability','quota']);
 assert.equal(r.productionAuthorized,false);
});
test('full review produces four held-preview events, no stale or conflicting events',()=>{
 const plan=updateSchedule(schedule,new Date(now));
 assert.equal(plan.records.length,4);
 assert.deepEqual(plan.holds.map(x=>x.reason),['publisher-conflict','unconfirmed']);
 assert.doesNotMatch(plan.calendar,/Dragon|Fast Forever/i);
 assert.equal(plan.calendar.match(/BEGIN:VEVENT/g).length,4);
 assert.equal(updateSchedule(schedule,new Date('2027-01-20')).calendar,null);
 for(const change of [s=>s.checks.pop(),s=>s.checks[1]=s.checks[0],s=>s.checked='2026-12-17',s=>s.checks[0].region='global',s=>s.checks[1].commercialClearance=true]){
  const s=structuredClone(schedule);change(s);assert.throws(()=>updateSchedule(s,new Date(now)));
 }
 const changed=structuredClone(schedule);changed.checks[0].observed='2026-12-17';
 assert.equal(updateSchedule(changed,new Date(now)).records.length,3);
});
function queue(t){
 const dir=mkdtempSync(join(tmpdir(),'cine-operations-')),path=join(dir,'issues.db');
 const db=openQueue(path);
 t.after(()=>{if(db.isOpen)db.close();rmSync(dir,{recursive:true,force:true});});
 return {db,path};
}
test('durable queue deduplicates private feedback and never retains raw text or links',t=>{
 const {db,path}=queue(t);
 const draft=JSON.parse(buildFeedbackDraft({category:'privacy',page:'/about.html',issue:'sensitive-text',expected:'expected change',evidence:'https://example.org/confidential'},'json'));
 const bundle={drafts:[draft,draft],schedule,usage};
 const rows=ingest(db,bundle,now);assert.equal(rows.length,4);assert.equal(rows[0].category,'privacy');
 assert.deepEqual(ingest(db,bundle,now+1),rows);
 db.close();
 assert.doesNotMatch(readFileSync(path).toString(),/sensitive-text|confidential|expected change/);
 const again=openQueue(path);try{assert.deepEqual(activeIssues(again),rows);}finally{again.close();}
});
test('response history rejects stale edits, skipped stages, reused receipts and clock rollback',t=>{
 const {db}=queue(t);
 const [{id}]=ingest(db,{usage},now);
 const act=(rev,stage,c,time=now)=>respond(db,id,rev,stage,c.repeat(64),time);
 assert.throws(()=>act(1,'verified','a'));assert.throws(()=>act(1,'triaged','a',now-1));
 act(1,'triaged','a');assert.throws(()=>act(1,'addressed','b'));assert.throws(()=>act(2,'addressed','a'));
 act(2,'addressed','b');const r=act(3,'verified','c');
 assert.equal(r.independentApproval,false);assert.equal(activeIssues(db).length,0);
 act(4,'open','d');assert.equal(activeIssues(db)[0].revision,5);
 assert.equal(db.prepare('SELECT count(*) n FROM events').get().n,5);
});
test('a new observation reopens an issue and a wrong database is left intact',t=>{
 const {db,path}=queue(t);
 const [{id}]=ingest(db,{usage},now);
 respond(db,id,1,'triaged','a'.repeat(64),now);
 const next=structuredClone(usage);next.end='2026-12-16T15:48:00.000Z';
 assert.equal(ingest(db,{usage:next},now+60000)[0].state,'open');
 writeFileSync(path+'other','untouched',{mode:0o600});assert.throws(()=>openQueue(path+'other'));
 assert.equal(readFileSync(path+'other','utf8'),'untouched');
});

test('new publisher disagreement holds only the affected release and keeps both dates in review',()=>{
 const fresh=structuredClone(schedule);
 const [row]=fresh.checks;
 row.alternate='2026-12-25';
 row.conflictingSource='https://distribution.example.invalid/new-schedule';
 const result=updateSchedule(fresh,new Date(now));
 assert.equal(result.records.length,3);
 assert.ok(!result.calendar.includes(row.id));
 assert.deepEqual(result.holds.find(hold=>hold.id===row.id),{
  id:row.id,reason:'publisher-conflict',recorded:row.observed,observed:row.observed,
  alternate:row.alternate,conflictingSource:row.conflictingSource
 });
 assert.equal(result.publicationAuthorized,false);
 for(const patch of [{alternate:row.observed},{conflictingSource:row.source},
  {conflictingSource:'http://distribution.example.invalid/'},{conflictingSource:undefined},{observed:null}]){
  const invalid=structuredClone(fresh);
  Object.assign(invalid.checks[0],patch);
  assert.throws(()=>updateSchedule(invalid,new Date(now)),/Invalid conflicting source evidence/);
 }
});
test('calendar drops events after their date and the completed schedule review advances',()=>{
 const fresh=structuredClone(schedule);
 fresh.checked='2026-12-19';
 const result=updateSchedule(fresh,new Date(fresh.checked+'T00:00:00Z'));
 for(const id of ['radar-doomsday','radar-dune-three']){
  assert.ok(!result.calendar.includes(id));
  const task=result.queue.find(item=>item.id===id);
  assert.equal(task.due,'2027-01-18');assert.equal(task.reason,'scheduled');
 }
});

test('unchanged calendar evidence preserves a triaged issue across UTC days',t=>{
 const {db,path}=queue(t);
 const find=rows=>rows.find(row=>row.releaseId==='radar-fast-forever');
 const held=find(ingest(db,{schedule},now));
 assert.ok(held);
 respond(db,held.id,1,'triaged','f'.repeat(64),now);
 const tomorrow=now+86400000;
 assert.equal(find(ingest(db,{schedule},tomorrow)).revision,2);
 assert.equal(find(activeIssues(db)).state,'triaged');
 const fresh=structuredClone(schedule);
 fresh.checked='2026-12-17';
 fresh.checks.find(row=>row.id===held.releaseId).observed='2028-03-18';
 assert.equal(find(ingest(db,{schedule:fresh},tomorrow)).revision,3);
 assert.equal(find(activeIssues(db)).state,'open');
 db.close();
 assert.doesNotMatch(readFileSync(path).toString(),/universalpictures\.com/);
});
