// Offline decision worksheet only; selected evidence is a draft, never approval or import.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {currentReviewPacket} from './research-review-packet.js';
const gates={scopeApproved:false,commercialClearance:false,publicationAuthorized:false,canonicalImportSupported:false};
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const plain=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const exact=(v,keys)=>plain(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const entries=p=>[...p.groups.flatMap(g=>g.entries),...p.related];
const fields=['year','date','runtime'];
function checkPacket(p){if(p.status!=='offline-research-review-only'||Object.entries(gates).some(([k,v])=>p[k]!==v))throw Error('Review boundary mismatch');}
export function decisionTemplate(packet=currentReviewPacket()){
 checkPacket(packet);
 return {schema:1,status:'offline-draft-decisions-only',packetDigest:digest(packet),...gates,rows:entries(packet).map(e=>({reviewId:e.reviewId,fields:Object.fromEntries(fields.map(k=>[k,{reference:null,note:''}]))}))};
}
export function reviewDecisions(packet,input){
 checkPacket(packet);const expected=decisionTemplate(packet);
 if(!exact(input,Object.keys(expected))||input.schema!==1||input.status!==expected.status||input.packetDigest!==expected.packetDigest||Object.entries(gates).some(([k,v])=>input[k]!==v)||!Array.isArray(input.rows)||input.rows.length!==expected.rows.length)throw Error('Invalid worksheet or stale packet');
 const candidates=new Map(entries(packet).map(e=>[e.reviewId,e])),seen=new Set(),rows=[];let selected=0,notedUnresolved=0;
 for(const row of input.rows){if(!exact(row,['reviewId','fields'])||!candidates.has(row.reviewId)||seen.has(row.reviewId)||!exact(row.fields,fields))throw Error('Invalid candidate identity or fields');seen.add(row.reviewId);const e=candidates.get(row.reviewId),out={};
  for(const field of fields){const choice=row.fields[field],refs=e.fields[field].references;if(!exact(choice,['reference','note'])||typeof choice.note!=='string'||choice.note.length>1200||/\u0000/.test(choice.note))throw Error('Invalid decision note');const note=choice.note.trim();
   if(choice.reference===null){if(note)notedUnresolved++;out[field]={state:note?'unresolved-with-note':'pending',note,reference:null};continue;}
   if(!Number.isInteger(choice.reference)||choice.reference<0||choice.reference>=refs.length||!note)throw Error('A draft selection requires an existing reference and rationale');
   selected++;out[field]={state:'draft-selected',note,reference:structuredClone(refs[choice.reference]),referenceIndex:choice.reference};
  }rows.push({reviewId:e.reviewId,title:e.title,fields:out});
 }
 return {status:'offline-draft-review-receipt',packetDigest:expected.packetDigest,...gates,counts:{candidates:rows.length,slots:rows.length*fields.length,selected,unresolved:rows.length*fields.length-selected,notedUnresolved},rows,note:'Draft evidence preferences only. No canonical values changed, publication or scope approved, or commercial clearance granted. Further independent review is required.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const packet=currentReviewPacket(),args=process.argv.slice(2);if(args.length===0||args.length===1&&args[0]==='--template')console.log(JSON.stringify(decisionTemplate(packet),null,2));else if(args.length===2&&args[0]==='--validate'){const buf=readFileSync(args[1]);if(buf.length>256000)throw Error('Worksheet too large');console.log(JSON.stringify(reviewDecisions(packet,JSON.parse(buf.toString('utf8'))),null,2));}else throw Error('Use --template or --validate worksheet.json');}
