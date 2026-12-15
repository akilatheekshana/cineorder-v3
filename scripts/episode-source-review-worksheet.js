// Offline source-level review. Editor-authored observations are not verified retrieval results.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {candidateDigest,candidateDataObject,candidateDenseArray} from './catalogue-candidate-core.js';
import {currentSourceReviewPlan} from './episode-source-review-plan.js';
const boundary={liveHttpMeasured:false,factualAccuracyVerified:false,publicationAuthorized:false,commercialClearance:false,canonicalImportSupported:false};
const statuses=['pending','reported-retrieved','reported-limited','seek-alternative','defer'];
function template(plan,batchId){
 const batch=plan.batches.find(b=>b.id===batchId);if(!batch)throw Error('Unknown source review batch');
 return {schema:1,status:'offline-source-review-worksheet',planDigest:candidateDigest(plan),batchId,...boundary,rows:batch.sources.map(s=>({url:s.url,decision:'pending',note:''}))};
}
export function sourceReviewWorksheet(batchId,size=10){return template(currentSourceReviewPlan(size),batchId);}
// Rebuild the trusted inventory; a submitted worksheet cannot supply its own plan.
export function reviewSourceWorksheets(worksheets,size=10){
 const plan=currentSourceReviewPlan(size);if(!candidateDenseArray(worksheets,0,plan.batches.length))throw Error('Invalid worksheet collection');
 const seen=new Set(),decisions=new Map();
 for(const sheet of worksheets){
  if(!candidateDataObject(sheet,['schema','status','planDigest','batchId',...Object.keys(boundary),'rows'])||typeof sheet.batchId!=='string'||seen.has(sheet.batchId))throw Error('Invalid or duplicate source worksheet');
  const expected=template(plan,sheet.batchId);
  if(candidateDigest({...sheet,rows:expected.rows})!==candidateDigest(expected)||!candidateDenseArray(sheet.rows,expected.rows.length,expected.rows.length))throw Error('Stale or altered source worksheet');
  const allowed=new Set(expected.rows.map(r=>r.url));
  for(const row of sheet.rows){
   if(!candidateDataObject(row,['url','decision','note'])||!allowed.delete(row.url)||!statuses.includes(row.decision)||typeof row.note!=='string'||row.note.length>1000||!row.note.isWellFormed()||/[\u0000-\u001f\u007f]/.test(row.note))throw Error('Invalid source review row');
   const note=row.note.trim();if((row.decision==='pending')!==(!note))throw Error('A nonpending decision requires a note; pending must be blank');
   decisions.set(row.url,{decision:row.decision,note});
  }
  seen.add(sheet.batchId);
 }
 const counts=Object.fromEntries(statuses.map(s=>[s,0])),touched=new Set(),pending=new Set();
 const rows=plan.batches.flatMap(batch=>batch.sources.map(source=>{
  const decision=decisions.get(source.url)??{decision:'pending',note:''};counts[decision.decision]++;
  for(const id of source.episodeIds)(decision.decision==='pending'?pending:touched).add(id);
  return {batchId:batch.id,...source,...decision};
 }));
 return {schema:1,status:'offline-source-review-receipt',planDigest:candidateDigest(plan),...boundary,batchesSubmitted:seen.size,batchesTotal:plan.batches.length,counts,distinctEpisodesWithDraftDecisions:touched.size,distinctEpisodesWithPendingSources:pending.size,rows,note:'Editor-authored draft observations only. Counts of affected episodes may overlap. No network request, source ledger update, fact verification, or approval performed.'};
}
export function parseSourceWorksheets(raw){
 if(typeof raw!=='string'||raw.length>1024*1024)throw Error('Worksheet input too large');const parsed=JSON.parse(raw);
 // Valid JSON grammar plus member counts reject duplicate object keys at every level.
 let members=0,quoted=false;for(let i=0;i<raw.length;i++){const c=raw[i];if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false;}else if(c==='"')quoted=true;else if(c===':')members++;}
 const stack=[parsed];let count=0;while(stack.length){const v=stack.pop();if(v&&typeof v==='object'){if(!Array.isArray(v))count+=Object.keys(v).length;for(const x of Object.values(v))stack.push(x);}}
 if(members!==count)throw Error('Ambiguous worksheet keys');return parsed;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [op,arg,size,...rest]=process.argv.slice(2),n=size===undefined?10:Number(size);let result;
 if(rest.length||!arg)throw Error('Use --worksheet batch-id [size] or --review worksheets.json [size]');
 if(op==='--worksheet')result=sourceReviewWorksheet(arg,n);
 else if(op==='--review'){const raw=readFileSync(arg);if(raw.length>1024*1024)throw Error('Worksheet input too large');result=reviewSourceWorksheets(parseSourceWorksheets(new TextDecoder('utf-8',{fatal:true}).decode(raw)),n);}
 else throw Error('Unknown source review operation');console.log(JSON.stringify(result,null,2));
}
