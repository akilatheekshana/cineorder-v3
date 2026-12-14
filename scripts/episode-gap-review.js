// Offline editorial review of existing episode field and evidence gaps. No canonical importer or network access.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {titles} from '../src/site.js';
import {episodes,episodeFacts} from '../src/editorial.js';
import {episodeIndex} from '../src/episode-explorer.js';
import {inventorySources} from '../src/source-policy.js';
import {provenanceAudit} from '../src/field-provenance.js';
const fields=['summary','runtime','date','source'];
const gates=Object.freeze({commercialClearance:false,publicationAuthorized:false,canonicalImportSupported:false,independentVerificationComplete:false});
const text=v=>typeof v==='string'&&!!v.trim();
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const coverage=(ep,f)=>({summary:text(f.summary),runtime:Number.isFinite(f.runtime)&&f.runtime>0,date:text(f.date)&&/^\d{4}-\d{2}-\d{2}$/.test(f.date),source:text(ep.source)||text(ep.scheduleSource)||(Array.isArray(f.sources)&&f.sources.some(text))});
export function episodeGapPacket(titleRows=titles,episodeRows=episodes,facts=episodeFacts){
 const index=episodeIndex(titleRows,episodeRows,ep=>coverage(ep,facts[ep.id]||{}));if(new Set(index.map(r=>r.ep.id)).size!==index.length)throw Error('Duplicate episode ID');
 const rows=[],sourceMap=new Map(),referenceByEpisode=new Map(),counts=Object.fromEntries(fields.map(f=>[f,0])),audit=new Map(provenanceAudit({episodes:episodeRows,episodeFacts:facts}).rows.map(r=>[r.record+':'+r.field,r]));
 for(const r of index){const missing=fields.filter(f=>!r.flags[f]);const review=fields.filter(f=>!r.flags[f]||(f!=='source'&&!audit.get(r.ep.id+':'+f)?.claims.length));if(!review.length)continue;
  const refs=inventorySources({episodes:[r.ep],episodeFacts:{[r.ep.id]:facts[r.ep.id]||{}}}).filter(ref=>ref.host!=='invalid');
  for(const ref of refs)if(!sourceMap.has(ref.url))sourceMap.set(ref.url,{url:ref.url,host:ref.host,policy:ref.id,status:ref.status});
  referenceByEpisode.set(r.ep.id,refs.map(ref=>ref.url));
  for(const field of review){const absent=missing.includes(field);if(absent)counts[field]++;const mapping=audit.get(r.ep.id+':'+field);rows.push({key:r.ep.id+':'+field,episodeId:r.ep.id,seasonId:r.e.id,universeId:r.g.id,number:r.ep.number,field,state:absent?'missing-field':mapping?.recordReferences.length?'populated-reference-only':'populated-no-mapped-reference',exceptions:[...new Set(r.exceptions.filter(x=>x.field===field).map(x=>x.category))].sort(),referenceIds:[]});}
 }
 const references=[...sourceMap.values()].sort((a,b)=>a.url.localeCompare(b.url,'en')).map((r,i)=>({id:'ref-'+(i+1),...r})),byUrl=new Map(references.map(r=>[r.url,r.id]));
 for(const row of rows)row.referenceIds=referenceByEpisode.get(row.episodeId).map(url=>byUrl.get(url));
 rows.sort((a,b)=>Number(!a.referenceIds.length)-Number(!b.referenceIds.length)||Number(!a.exceptions.length)-Number(!b.exceptions.length)||a.universeId.localeCompare(b.universeId,'en')||a.seasonId.localeCompare(b.seasonId,'en')||a.number-b.number||fields.indexOf(a.field)-fields.indexOf(b.field)||a.episodeId.localeCompare(b.episodeId,'en'));
 return {schema:1,status:'offline-episode-gap-review-only',...gates,counts:{episodes:index.length,affectedEpisodes:new Set(rows.map(r=>r.episodeId)).size,reviewSlots:rows.length,missingSlots:rows.filter(r=>r.state==='missing-field').length,unmappedPopulatedSlots:rows.filter(r=>r.state!=='missing-field').length,withRecordReferences:rows.filter(r=>r.referenceIds.length).length,documentedExceptionSlots:rows.filter(r=>r.exceptions.length).length,byField:counts},references,rows,note:'Presence and evidence-mapping audit only. Populated fields can remain unverified; record references are not field-level evidence. Queue order groups existing reference leads and documented exceptions for review, not factual confidence. No fact value or rights approval is selected.'};
}
function assertPacket(packet){if(packet?.status!=='offline-episode-gap-review-only'||packet.schema!==1||Object.entries(gates).some(([k,v])=>packet[k]!==v))throw Error('Episode review boundary mismatch');}
export function episodeGapTemplate(packet=episodeGapPacket()){
 assertPacket(packet);return {schema:1,status:'offline-episode-gap-draft-only',packetDigest:digest(packet),...gates,rows:packet.rows.map(r=>({key:r.key,decision:'pending',reference:null,note:''}))};
}
export function validateEpisodeGapDecisions(packet,input){
 assertPacket(packet);const template=episodeGapTemplate(packet);
 if(!exact(input,Object.keys(template))||input.schema!==1||input.status!==template.status||input.packetDigest!==template.packetDigest||Object.entries(gates).some(([k,v])=>input[k]!==v)||!Array.isArray(input.rows)||input.rows.length!==template.rows.length)throw Error('Invalid or stale episode worksheet');
 const byKey=new Map(packet.rows.map(r=>[r.key,r])),refs=new Map(packet.references.map(r=>[r.id,r])),seen=new Set(),counts={pending:0,'leave-unresolved':0,'recheck-reference':0,'research-new-reference':0};
 const rows=input.rows.map(row=>{if(!exact(row,['key','decision','reference','note'])||!byKey.has(row.key)||seen.has(row.key)||typeof row.decision!=='string'||!Object.hasOwn(counts,row.decision)||typeof row.note!=='string'||row.note.length>600||/\u0000/.test(row.note))throw Error('Invalid episode draft row');seen.add(row.key);const r=byKey.get(row.key),note=row.note.trim();
  if(row.decision==='pending'&&(note||row.reference!==null))throw Error('Pending slot must remain blank');
  if(row.decision!=='pending'&&!note)throw Error('A draft decision requires a rationale');
  if(row.decision==='recheck-reference'){if(!r.referenceIds.includes(row.reference)||!refs.has(row.reference))throw Error('Reference is not linked to this record');}else if(row.reference!==null)throw Error('Reference requires recheck-reference decision');
  counts[row.decision]++;return {key:r.key,episodeId:r.episodeId,field:r.field,state:r.state,decision:row.decision,reference:row.reference===null?null:{...refs.get(row.reference)},note};
 });
 return {schema:1,status:'offline-episode-gap-draft-receipt',packetDigest:template.packetDigest,...gates,counts,rows,note:'Draft research actions only. No catalogue value is selected, verified, imported, or approved.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const args=process.argv.slice(2),packet=episodeGapPacket();let output;
 if(!args.length||args.length===1&&args[0]==='--packet')output=packet;
 else if(args.length===1&&args[0]==='--template')output=episodeGapTemplate(packet);
 else if(args.length===2&&args[0]==='--validate'){const bytes=readFileSync(args[1]);if(bytes.length>4*1024*1024)throw Error('Worksheet too large');output=validateEpisodeGapDecisions(packet,JSON.parse(bytes.toString('utf8')));}
 else throw Error('Use --packet, --template or --validate worksheet.json');console.log(JSON.stringify(output,null,2));
}
