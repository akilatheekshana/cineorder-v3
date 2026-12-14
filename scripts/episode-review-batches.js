// Partition the current episode review packet into bounded draft worksheets. No fact imports.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {episodeGapPacket,episodeGapTemplate,validateEpisodeGapDecisions} from './episode-gap-review.js';
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const boundary={commercialClearance:false,publicationAuthorized:false,canonicalImportSupported:false,independentVerificationComplete:false};
export function reviewBatchManifest(packet=episodeGapPacket(),size=50){
 if(!Number.isSafeInteger(size)||size<1||size>100)throw Error('Batch size must be an integer from 1 to 100');
 const base=episodeGapTemplate(packet),groups=new Map();
 for(const row of packet.rows){const key=row.universeId+'/'+row.seasonId;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);}
 const batches=[];
 for(const [scope,rows] of groups){for(let i=0;i<rows.length;i+=size){const slice=rows.slice(i,i+size),keys=slice.map(r=>r.key);batches.push({id:'batch-'+(batches.length+1),scope,keys,slots:keys.length});}}
 return {schema:1,status:'offline-episode-review-batch-manifest',packetDigest:base.packetDigest,...boundary,size,batches,counts:{slots:packet.rows.length,batches:batches.length},note:'Draft-only partition by universe and season. No factual accuracy, licence or publication clearance.'};
}
function currentManifest(packet,manifest){const expected=reviewBatchManifest(packet,manifest?.size);if(digest(expected)!==digest(manifest))throw Error('Stale or altered batch manifest');return expected;}
export function reviewBatchWorksheet(packet,manifest,id){
 const m=currentManifest(packet,manifest),batch=m.batches.find(b=>b.id===id);if(!batch)throw Error('Unknown batch');
 const keys=new Set(batch.keys),rows=packet.rows.filter(r=>keys.has(r.key)),refIds=new Set(rows.flatMap(r=>r.referenceIds));
 return {schema:1,status:'offline-episode-review-batch-draft',packetDigest:m.packetDigest,manifestDigest:digest(m),batchId:id,...boundary,scope:batch.scope,records:structuredClone(rows),references:structuredClone(packet.references.filter(r=>refIds.has(r.id))),rows:rows.map(r=>({key:r.key,decision:'pending',reference:null,note:''}))};
}
export function mergeReviewBatches(packet,manifest,worksheets){
 const m=currentManifest(packet,manifest),base=episodeGapTemplate(packet),decisions=new Map(base.rows.map(r=>[r.key,r])),seen=new Set();
 if(!Array.isArray(worksheets)||worksheets.length>m.batches.length)throw Error('Invalid worksheet collection');
 for(const w of worksheets){if(!w||typeof w.batchId!=='string'||seen.has(w.batchId))throw Error('Duplicate or invalid batch');const template=reviewBatchWorksheet(packet,m,w.batchId);
  if(!exact(w,Object.keys(template))||digest({...w,rows:template.rows})!==digest(template)||!Array.isArray(w.rows)||w.rows.length!==template.rows.length)throw Error('Stale or altered batch worksheet');
  const expected=new Set(template.rows.map(r=>r.key));
  for(const row of w.rows){if(!row||!expected.delete(row.key))throw Error('Missing, duplicate or cross-batch decision');decisions.set(row.key,row);}
  if(expected.size)throw Error('Missing batch decision');seen.add(w.batchId);
 }
 const worksheet={...base,rows:base.rows.map(r=>decisions.get(r.key))},receipt=validateEpisodeGapDecisions(packet,worksheet);
 return {schema:1,status:'offline-episode-review-batch-merge',packetDigest:m.packetDigest,manifestDigest:digest(m),...boundary,batchesSubmitted:seen.size,batchesPending:m.batches.length-seen.size,worksheet,receipt,note:'Merged draft research actions only. No catalogue data or permissions changed.'};
}
const read=file=>{const bytes=readFileSync(file);if(bytes.length>16*1024*1024)throw Error('Review input too large');return JSON.parse(bytes.toString('utf8'));};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [op,a,b,...rest]=process.argv.slice(2),packet=episodeGapPacket();let out;
 if(op==='--manifest'&&!b)out=reviewBatchManifest(packet,a===undefined?50:Number(a));
 else if(op==='--worksheet'&&a&&b&&!rest.length)out=reviewBatchWorksheet(packet,read(a),b);
 else if(op==='--merge'&&a&&b&&!rest.length)out=mergeReviewBatches(packet,read(a),read(b));
 else throw Error('Use --manifest [size], --worksheet manifest.json batch-id, or --merge manifest.json worksheets-array.json');console.log(JSON.stringify(out,null,2));
}
