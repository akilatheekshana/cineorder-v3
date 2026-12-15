// Private preflight only: never grants publication or factual clearance.
const fields=new Set(['summary','runtime','date','language','genres']);
const keys=new Set(['field','entityId','status','page','pageSize']);
export function candidateReadiness(db,baseRevision,audit,options={}){
 if(!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>!keys.has(k)))throw Error('Invalid candidate readiness query');
 const {field,entityId,status,page=1,pageSize=25}=options;
 if((field!==undefined&&!fields.has(field))||(entityId!==undefined&&(typeof entityId!=='string'||!/^[a-z0-9][a-z0-9-]{0,127}$/.test(entityId)))||(status!==undefined&&!['selectable','blocked'].includes(status))||!Number.isSafeInteger(page)||page<1||page>500||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)throw Error('Invalid candidate readiness query');
 const rows=readinessRows(db,baseRevision,field,entityId);
 const filtered=rows.filter(r=>status===undefined||r.status===status),total=filtered.length,pages=Math.max(1,Math.ceil(total/pageSize));
 if(page>pages)throw Error('Candidate readiness page out of range');
 return {baseRevision,auditTip:audit.tip,page,pageSize,total,pages,approved:rows.length,selectable:rows.filter(r=>r.status==='selectable').length,results:filtered.slice((page-1)*pageSize,page*pageSize),selectionLimit:50,scope:'private candidate preflight only',publicationAuthorized:false,authActivated:false,rightsClearance:false,proposedValueVerified:false};
}

function readinessRows(db,baseRevision,field,entityId){
 const all=db.prepare("SELECT proposal_id,version,state,proposed_diff_json,evidence_rights_json FROM review_queue WHERE base_revision=? ORDER BY proposal_id").all(baseRevision).map(r=>({...r,change:JSON.parse(r.proposed_diff_json),evidence:JSON.parse(r.evidence_rights_json)}));
 const links=db.prepare("SELECT 1 FROM field_sources WHERE entity_id=? AND field_key=? AND qualifier_key='editorial' AND field_ordinal=0 AND source_id=? AND relation_kind IN ('record-reference-only','explicit-evidence-review-required') LIMIT 1");
 const rights=db.prepare("SELECT 1 FROM rights_records WHERE subject_kind='source' AND subject_ref=? AND commercial_clearance<>0 LIMIT 1");
 return all.filter(r=>r.state==='approved'&&(field===undefined||r.change.field===field)&&(entityId===undefined||r.change.entityId===entityId)).map(r=>{
  const d=r.change,e=r.evidence,blockers=[];
  const missing=e.sourceIds.filter(id=>!links.get(d.entityId,d.field,id));
  if(missing.length)blockers.push('source-not-linked-to-exact-field');
  if(e.sourceIds.some(id=>rights.get(id)))blockers.push('unexpected-rights-clearance');
  const activeAlternatives=all.filter(q=>['draft','reviewed'].includes(q.state)&&q.change.entityId===d.entityId&&q.change.field===d.field).length;
  return {entityId:d.entityId,field:d.field,proposalId:r.proposal_id,version:r.version,activeAlternatives,missingSourceIds:missing,blockers,status:blockers.length?'blocked':'selectable'};
 });
}
// Build an explicit, versioned selection, never an automatic selection from a result page.
export function candidateSelection(db,baseRevision,audit,input){
 if(!input||Object.getPrototypeOf(input)!==Object.prototype||Reflect.ownKeys(input).length!==2||!Object.hasOwn(input,'auditTip')||!Object.hasOwn(input,'selection')||typeof input.auditTip!=='string'||!/^[a-f0-9]{64}$/.test(input.auditTip))throw Error('Invalid candidate selection request');
 if(input.auditTip!==audit.tip)throw Error('Stale candidate selection checkpoint');
 const selection=input.selection;
 if(!Array.isArray(selection)||selection.length<1||selection.length>50||Reflect.ownKeys(selection).length!==selection.length+1)throw Error('Invalid candidate selection');
 const seen=new Set(),targets=new Set(),rows=new Map(readinessRows(db,baseRevision).map(r=>[r.proposalId,r])),picks=[];
 for(let i=0;i<selection.length;i++){
  const pick=selection[i];
  if(!Object.hasOwn(selection,i)||!pick||Object.getPrototypeOf(pick)!==Object.prototype||Reflect.ownKeys(pick).length!==2||!Object.hasOwn(pick,'proposalId')||!Object.hasOwn(pick,'version')||typeof pick.proposalId!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(pick.proposalId)||!Number.isSafeInteger(pick.version)||pick.version<1||seen.has(pick.proposalId))throw Error('Invalid or duplicate candidate selection');
  seen.add(pick.proposalId);const row=rows.get(pick.proposalId);
  if(!row||row.version!==pick.version)throw Error('Stale or unapproved candidate selection');
  if(row.status!=='selectable')throw Error('Blocked candidate selection');
  const target=JSON.stringify([row.entityId,row.field]);if(targets.has(target))throw Error('Conflicting candidate selection');targets.add(target);
  picks.push({proposalId:row.proposalId,version:row.version});
 }
 return picks.sort((a,b)=>a.proposalId<b.proposalId?-1:a.proposalId>b.proposalId?1:0);
}
