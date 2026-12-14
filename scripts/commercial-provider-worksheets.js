// Provider-scoped draft research actions only. No licensing or publication clearance.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {commercialFieldReview} from './commercial-field-review.js';
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const gates={commercialClearance:false,publicationAuthorized:false,currentTermsVerified:false};
const actions=['pending','review-terms','seek-permission','seek-alternative','retain-reference-only'];
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function providerWorksheet(report,provider){
 const group=report.groups.find(g=>g.provider===provider);
 if(!group)throw Error('Unknown provider');
 const references=report.references.filter(r=>r.provider===provider);
 const scope=structuredClone({group,references});
 return {schema:1,status:'draft-provider-research',inventoryDigest:hash(report),provider,...gates,scope,decision:'pending',note:''};
}
export function providerReviewReceipt(report,worksheets){
 if(!Array.isArray(worksheets)||worksheets.length>report.groups.length)throw Error('Invalid worksheets');
 const reviewed=new Map();
 for(const w of worksheets){
  if(!w||typeof w.provider!=='string'||reviewed.has(w.provider))throw Error('Invalid or duplicate provider');
  const expected=providerWorksheet(report,w.provider);
  if(!exact(w,Object.keys(expected))||hash({...w,decision:'pending',note:''})!==hash(expected))throw Error('Stale or altered worksheet');
  if(!actions.includes(w.decision)||typeof w.note!=='string'||w.note.length>2000||(w.decision==='pending'?w.note!=='':!w.note.trim()))throw Error('Invalid draft action or note');
  reviewed.set(w.provider,{decision:w.decision,note:w.note});
 }
 const rows=report.groups.map(g=>({provider:g.provider,references:g.urls,explicitFields:g.explicitFieldCount,recordReferenceFields:g.recordReferenceFieldCount,...(reviewed.get(g.provider)??{decision:'pending',note:''}),...gates}));
 return {schema:1,status:'draft-research-receipt',inventoryDigest:hash(report),...gates,counts:Object.fromEntries(actions.map(a=>[a,rows.filter(r=>r.decision===a).length])),rows,note:'Research actions only. Provider field counts overlap. A completed worksheet is not a reviewed licence, current terms verification or rights clearance.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [op,arg,...rest]=process.argv.slice(2),report=commercialFieldReview();let result;
 if(op==='--templates'&&!arg)result=report.groups.map(g=>providerWorksheet(report,g.provider));
 else if(op==='--receipt'&&arg&&!rest.length){const bytes=readFileSync(arg);if(bytes.length>32*1024*1024)throw Error('Worksheet file too large');result=providerReviewReceipt(report,JSON.parse(bytes));}
 else throw Error('Use --templates or --receipt WORKSHEETS.json');
 console.log(JSON.stringify(result,null,2));
}
