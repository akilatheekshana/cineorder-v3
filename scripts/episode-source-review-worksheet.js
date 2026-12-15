// Offline source-level review. Editor-authored observations are not verified retrieval results.
import {openSync,readSync,fstatSync,closeSync,constants} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {candidateDigest,candidateDataObject,candidateDenseArray} from './catalogue-candidate-core.js';
import {currentSourceReviewPlan} from './episode-source-review-plan.js';
const boundary={liveHttpMeasured:false,factualAccuracyVerified:false,publicationAuthorized:false,commercialClearance:false,canonicalImportSupported:false};
const MAX_WORKSHEET_BYTES=1024*1024;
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
  if(Object.keys(expected).some(k=>k!=='rows'&&sheet[k]!==expected[k])||!candidateDenseArray(sheet.rows,expected.rows.length,expected.rows.length))throw Error('Stale or altered source worksheet');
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
 if(typeof raw!=='string'||raw.length>MAX_WORKSHEET_BYTES||Buffer.byteLength(raw,'utf8')>MAX_WORKSHEET_BYTES)throw Error('Worksheet input too large');const parsed=JSON.parse(raw);
 // Valid JSON grammar plus member counts reject duplicate object keys at every level.
 let members=0,quoted=false;for(let i=0;i<raw.length;i++){const c=raw[i];if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false;}else if(c==='"')quoted=true;else if(c===':')members++;}
 const stack=[[parsed,0]];let count=0;while(stack.length){const [v,depth]=stack.pop();if(depth>16)throw Error('Worksheet nesting exceeds limit');if(v&&typeof v==='object'){if(!Array.isArray(v))count+=Object.keys(v).length;for(const x of Object.values(v))stack.push([x,depth+1]);}}
 if(members!==count)throw Error('Ambiguous worksheet keys');return parsed;
}
// Open a regular local file and bound actual reads, not only the reported file size.
export function readSourceWorksheetFile(path){
 const fd=openSync(path,constants.O_RDONLY|(constants.O_NOFOLLOW??0)|(constants.O_NONBLOCK??0));
 try{const before=fstatSync(fd);if(!before.isFile())throw Error('Worksheet file must be regular');if(before.size>MAX_WORKSHEET_BYTES)throw Error('Invalid or oversized worksheet file');
  const buffer=Buffer.alloc(MAX_WORKSHEET_BYTES+1);let total=0;while(total<buffer.length){const n=readSync(fd,buffer,total,buffer.length-total,null);if(!n)break;total+=n;}
  const after=fstatSync(fd);if(total>MAX_WORKSHEET_BYTES||total!==before.size||before.size!==after.size||before.mtimeMs!==after.mtimeMs||before.ctimeMs!==after.ctimeMs)throw Error('Worksheet input too large or changed during read');
  return parseSourceWorksheets(new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,total)));
 }finally{closeSync(fd);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [op,arg,size,...rest]=process.argv.slice(2),n=size===undefined?10:Number(size);let result;
 if(rest.length||!arg)throw Error('Use --worksheet batch-id [size] or --review worksheets.json [size]');
 if(op==='--worksheet')result=sourceReviewWorksheet(arg,n);
 else if(op==='--review')result=reviewSourceWorksheets(readSourceWorksheetFile(arg),n);
 else throw Error('Unknown source review operation');console.log(JSON.stringify(result,null,2));
}
