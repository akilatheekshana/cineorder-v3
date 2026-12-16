// Local owner workflow. Never submit reports, publish content or grant approvals.
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {readFileSync,statSync,realpathSync,openSync,closeSync,lstatSync} from 'node:fs';
import {dirname,resolve,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {correctionTriage} from './editorial-correction-triage.js';
import {assessUsage} from './worker-usage.js';
import {releaseAnnouncements} from '../src/release-radar.js';
import {updateSchedule} from './release-update.js';
const hash=value=>createHash('sha256').update(value).digest('hex');
const scheduleId=id=>hash('schedule/'+id);
const scheduleScopes=new Map(releaseAnnouncements.map(row=>[scheduleId(row.id),row.id]));
const digest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const response={
 privacy:'Protect the report and escalate to the owner for independent privacy review.',
 rights:'Hold the affected material for rights review.',
 accessibility:'Reproduce with keyboard and assistive technology on the affected page.',
 catalogue:'Compare the record with the publisher and verify the corrected build.',
 other:'Review the supplied report privately and record the affected scope.',
 quota:'Hold activation and verify account limits and usage.',
 availability:'Check response evidence and confirm the last known good build.',
 schedule:'Check the publisher, territory and date before calendar inclusion.'
};
export function openQueue(path){
 const dir=realpathSync(dirname(path)),root=realpathSync(fileURLToPath(new URL('..',import.meta.url)));
 if(dir===root||dir.startsWith(root+sep)||process.platform!=='win32'&&(statSync(dir).mode&0o077))throw Error('Use a private directory outside the checkout');
 try{closeSync(openSync(path,'wx',0o600));}catch(e){if(e.code!=='EEXIST')throw e;}
 const stat=lstatSync(path);
 if(!stat.isFile()||stat.nlink!==1||process.platform!=='win32'&&(stat.mode&0o077))throw Error('Private queue required');
 const db=new DatabaseSync(path);
 try{
  db.exec('PRAGMA trusted_schema=OFF; PRAGMA foreign_keys=ON; PRAGMA synchronous=FULL');
  const id=db.prepare('PRAGMA application_id').get().application_id;
  if(!id&&!stat.size)db.exec(`BEGIN;PRAGMA application_id=1129271891;
    CREATE TABLE issues(id TEXT PRIMARY KEY, category TEXT NOT NULL, state TEXT NOT NULL, revision INTEGER NOT NULL, observed INTEGER NOT NULL);
    CREATE TABLE events(id TEXT REFERENCES issues(id),revision INTEGER,state TEXT NOT NULL,at INTEGER NOT NULL,proof TEXT NOT NULL,PRIMARY KEY(id,revision));COMMIT;`);
  else if(id!==1129271891)throw Error('Wrong database');
  return db;
 }catch(e){db.close();throw e;}
}
function transaction(db,fn){
 db.exec('BEGIN IMMEDIATE');
 try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}
}
export function activeIssues(db){
 return db.prepare("SELECT id,category,state,revision,observed FROM issues WHERE state!='verified' ORDER BY category IN ('privacy','rights','availability') DESC, observed,id").all()
  .map(r=>({...r,...(r.category==='schedule'?{releaseId:scheduleScopes.get(r.id)??null}:{}),
   action:response[r.category],publicationAuthorized:false}));
}
export function ingest(db,input,now=Date.now()){
 if(!input||typeof input!=='object'||Array.isArray(input)||!Object.keys(input).length||
    Object.keys(input).some(k=>!['drafts','usage','schedule'].includes(k)||!input[k])||
    !Number.isSafeInteger(now)||now<0)throw Error('Invalid issue batch');
 const {drafts=[],usage,schedule}=input;
 if(!Array.isArray(drafts))throw Error('Use a list of drafts');
 const items=[];
 if(drafts.length)for(const r of correctionTriage(drafts).rows)items.push([r.category,r.id,r.id]);
 if(schedule){
  const plan=updateSchedule(schedule,new Date(now));
  for(const row of plan.queue){
   if(row.due>plan.today)continue;
   const hold=plan.holds.find(x=>x.id===row.id);
   // The due date changes with the run date for held records. Reopen only
   // when the evidence changes, including a newly dated publisher review.
   const observation=hold?[plan.checked,hold]:[plan.checked,row];
   items.push(['schedule',scheduleId(row.id),hash(JSON.stringify(observation))]);
  }
 }
 if(usage){
  const report=assessUsage(usage,now);
  const proof=hash(JSON.stringify(report));
  if(report.unknown.length||report.stale||report.warnings.length||report.pause.length)items.push(['quota',hash('account/quota'),proof]);
  if(report.guest.errors)items.push(['availability',hash('guest/errors'),proof]);
 }
 return transaction(db,()=>{
  for(const [category,id,proof] of items){
   const old=db.prepare('SELECT * FROM issues WHERE id=?').get(id);
   if(old&&now<old.observed)throw Error('Clock rollback');
   if(db.prepare('SELECT 1 FROM events WHERE id=? AND proof=?').get(id,proof))continue;
   const revision=(old?.revision??0)+1;
   db.prepare("INSERT INTO issues VALUES(?,?,'open',?,?) ON CONFLICT(id) DO UPDATE SET state='open',revision=excluded.revision,observed=excluded.observed").run(id,category,revision,now);
   db.prepare("INSERT INTO events VALUES(?,?,'open',?,?)").run(id,revision,now,proof);
  }
  return activeIssues(db);
 });
}
export function respond(db,id,expected,state,proof,now=Date.now()){
 if(!Number.isSafeInteger(now)||now<0||!digest(id)||!digest(proof)||!Number.isSafeInteger(expected)||expected<1)throw Error('Invalid evidence or revision');
 return transaction(db,()=>{
  const issue=db.prepare('SELECT * FROM issues WHERE id=?').get(id);
  const next={open:['triaged'],triaged:['addressed'],addressed:['verified','open'],verified:['open']};
  if(!issue||issue.revision!==expected||now<issue.observed||!next[issue.state]?.includes(state)||
     db.prepare('SELECT 1 FROM events WHERE id=? AND proof=?').get(id,proof))throw Error('Stale decision, invalid transition or reused evidence');
  db.prepare('UPDATE issues SET state=?,revision=revision+1,observed=? WHERE id=?').run(state,now,id);
  db.prepare('INSERT INTO events VALUES(?,?,?,?,?)').run(id,expected+1,state,now,proof);
  return {id,state,revision:expected+1,publicationAuthorized:false,independentApproval:false};
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [path,operation,...args]=process.argv.slice(2);
 const read=file=>{
  const st=statSync(file);if(!st.isFile()||st.size>1000000||!st.size)throw Error('Evidence file required');
  return readFileSync(file);
 };
 const db=openQueue(resolve(path));
 try{
  let result;
  if(operation==='list'&&!args.length)result=activeIssues(db);
  else if(operation==='ingest'&&args.length===1)result=ingest(db,JSON.parse(read(args[0])));
  else if(operation==='respond'&&args.length===4)result=respond(db,args[0],Number(args[1]),args[2],hash(read(args[3])));
  else throw Error('Use list, ingest INPUT.json or respond ID REVISION STATE EVIDENCE_FILE');
  console.log(JSON.stringify(result,null,2));
 }finally{db.close();}
}
