// Offline candidate review document only. Never import into the Worker or canonical catalogue.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {readResearchRegisters} from './research-candidate-inventory.js';
import {readYearEvidence} from './research-evidence-overlay.js';
import {readFieldEvidence} from './research-field-overlay.js';
import {readAdditionalEvidence,additionalEvidenceProgress} from './research-evidence-progress.js';
import {readContextualEvidence,contextualEvidenceProgress} from './research-contextual-evidence.js';
const gate=()=>({scopeApproved:false,commercialClearance:false,publicationAuthorized:false});
const key=(revision,title)=>JSON.stringify([revision,title]);
const reviewId=(...parts)=>'review-'+createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0,24);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function reviewPacket(registers,years,fields,additional,contextual){
 const previous=additionalEvidenceProgress(registers,years,fields,additional),context=contextualEvidenceProgress(registers,years,fields,additional,contextual);
 const inventory=new Map(previous.rows.map(r=>[key(r.revision,r.title),r])),ids=new Set(),groupIds=new Set();
 if(inventory.size!==previous.rows.length)throw Error('Duplicate review title identity');
 const build=(reg,group,t)=>{
  const k=key(reg.revision,t.title),row=inventory.get(k),id=reviewId(reg.revision,group,t.title);if(!row||ids.has(id))throw Error('Duplicate or missing candidate review identity');ids.add(id);
  const year=years.baseRevision===reg.revision?years.corrections.find(c=>c.title===t.title):undefined;
  const field=fields.baseRevision===reg.revision?fields.corrections.find(c=>c.title===t.title):undefined;
  const extra=additional.rows.find(c=>key(c.baseRevision,c.title)===k),pending=context.covered.filter(c=>key(c.baseRevision,c.title)===k),historical=additional.unresolved.filter(c=>c.title===t.title);
  const source=t.source||reg.source,refs={year:[],date:[],runtime:[]};
  const add=(name,value,url,evidence,description)=>{if(value!==null&&value!==undefined)refs[name].push({value,source:url,evidence,context:description});};
  add('year',t.year,source,t.evidence||reg.sourceEvidence||'Original research register','Original inherited research year');
  if(year)add('year',year.year,year.source,year.evidence,'Later research year; original labels retained');
  add('date',t.listedDate,source,t.evidence||'Original research register',t.territory||'Source-listed date; territory not independently established');
  add('runtime',t.runtimeMinutes,source,t.evidence||'Original research register','Source-listed runtime; edition not independently established');
  if(field){add('date',field.listedDate,field.source,field.evidence,fields.note);add('runtime',field.runtimeMinutes,field.source,field.evidence,fields.note);}
  if(extra){add('date',extra.listedDate,extra.source,extra.evidence,extra.dateContext);add('runtime',extra.runtimeMinutes,extra.source,extra.evidence,extra.runtimeContext);}
  for(const p of pending)for(const ref of p.references)refs[p.field==='exact-date'?'date':'runtime'].push(structuredClone(ref));
  for(const h of historical)for(const value of h.runtimeCandidates||[])add('runtime',value,h.source,h.evidence,h.note);
  const states=Object.fromEntries(Object.entries(refs).map(([name,list])=>[name,{references:list,distinctValues:[...new Set(list.map(r=>r.value))],selection:null,reviewRequired:true}]));
  return {reviewId:id,title:t.title,original:structuredClone(t),sourceRevision:reg.revision,proposedYear:year?.year??t.year??null,fields:states,previousGaps:[...row.gaps],historicalConflicts:structuredClone(historical),contextualSelectionPending:pending.map(p=>p.field),...gate()};
 };
 const groups=[],related=[];
 for(const reg of registers){for(const g of reg.groups){const id=reviewId(reg.revision,g.proposedGuide);if(groupIds.has(id))throw Error('Duplicate review guide identity');groupIds.add(id);const entries=g.titles.map(t=>build(reg,g.proposedGuide,t));entries.sort((a,b)=>(a.proposedYear??Infinity)-(b.proposedYear??Infinity)||a.title.localeCompare(b.title,'en'));const sameYear=entries.filter((e,i)=>e.proposedYear!==null&&entries.some((f,j)=>i!==j&&f.proposedYear===e.proposedYear)).map(e=>e.reviewId);groups.push({reviewId:id,proposedGuide:g.proposedGuide,scope:g.scope,sourceRevision:reg.revision,orderBasis:'Provisional research year ascending; alphabetical ties are not exact release order',sameYear,entries,...gate()});}for(const t of reg.relatedResearch||[])related.push(build(reg,'Related scope pending',t));}
 return {status:'offline-research-review-only',...gate(),canonicalImportSupported:false,groups,related,releases:previous.releases.map(r=>({...structuredClone(r),...gate()})),counts:{groups:groups.length,groupedFilms:groups.reduce((n,g)=>n+g.entries.length,0),related:related.length,releaseReferences:previous.releases.length,contextualSelectionsPending:context.editorialSelectionPending},note:'Review keys are not public catalogue IDs. No field selected, approved or ready for import. Year order is provisional. Review scope, source facts, territorial dates, edition durations, rights and identity before any separately authorized import.'};
}
export function currentReviewPacket(){return reviewPacket(readResearchRegisters(),readYearEvidence(),readFieldEvidence(),readAdditionalEvidence(),readContextualEvidence());}
export function reviewPacketHTML(packet){
 if(packet.status!=='offline-research-review-only'||packet.scopeApproved!==false||packet.commercialClearance!==false||packet.publicationAuthorized!==false||packet.canonicalImportSupported!==false)throw Error('Review boundary mismatch');
 const entry=e=>'<article><h3>'+esc(e.title)+'</h3><p>Provisional research year: '+esc(e.proposedYear??'unresolved')+' · Review key: '+esc(e.reviewId)+'</p><p>All field selections pending. Original reference labels: '+esc(JSON.stringify(e.original))+'</p>'+Object.entries(e.fields).map(([name,f])=>'<details><summary>'+esc(name)+' — '+f.references.length+' reference(s), '+f.distinctValues.length+' distinct value(s)</summary><ul>'+f.references.map(r=>'<li><strong>'+esc(r.value)+'</strong> · '+esc(r.evidence)+'<br>'+esc(r.context)+'<br><span class="source">'+esc(r.source)+'</span></li>').join('')+'</ul></details>').join('')+'<p>Historical gaps: '+esc(e.previousGaps.join(', ')||'None in the prior reference inventory')+'</p></article>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Cineorder.Top — Offline expansion review</title><style>body{font:16px/1.6 system-ui,sans-serif;background:#101722;color:#e8eef7;max-width:1050px;margin:auto;padding:1.2rem}a{color:#a8d7ff}article,section{border:1px solid #526175;border-radius:12px;padding:1rem;margin-block:1rem;overflow-wrap:anywhere}summary{cursor:pointer;min-height:44px;font-weight:600}h1,h2,h3{line-height:1.25}.source{color:#a8c0d9;font-size:.9rem}nav ul{columns:2} @media(max-width:600px){nav ul{columns:1}} @media print{body{color:#000;background:#fff}article,section{break-inside:avoid}}</style></head><body><h1>Cineorder.Top — Offline expansion review</h1><p>'+esc(packet.note)+'</p><p>'+packet.counts.groups+' proposed groups · '+packet.counts.groupedFilms+' grouped films · '+packet.counts.related+' related record · '+packet.counts.contextualSelectionsPending+' previously unresolved contextual selections</p><nav aria-label="Proposed guides"><ul>'+packet.groups.map(g=>'<li><a href="#'+esc(g.reviewId)+'">'+esc(g.proposedGuide)+'</a></li>').join('')+'</ul></nav>'+packet.groups.map(g=>'<section id="'+esc(g.reviewId)+'"><h2>'+esc(g.proposedGuide)+'</h2><p>'+esc(g.scope)+'</p><p>'+esc(g.orderBasis)+'</p>'+g.entries.map(entry).join('')+'</section>').join('')+'<section><h2>Related scope pending</h2>'+packet.related.map(entry).join('')+'</section><section><h2>Separate release references</h2><ul>'+packet.releases.map(r=>'<li>'+esc(r.title)+' · '+esc(r.date)+' · '+esc(r.precision)+' · '+esc(r.source)+'</li>').join('')+'</ul></section><footer>Offline review only — scope, commercial clearance and publication not approved.</footer></body></html>';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const p=currentReviewPacket();console.log(process.argv.includes('--html')?reviewPacketHTML(p):JSON.stringify(p,null,2));}
