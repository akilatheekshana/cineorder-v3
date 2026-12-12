// PRIVATE OFFLINE HARNESS ONLY. No HTTP, authentication provider, filesystem writes or publication.
// Trusted local process chooses the test principals. Handles are NOT real authenticated sessions.
import {DatabaseSync} from "node:sqlite";
import {randomUUID} from "node:crypto";
import {canonicalJSON as json,sha256} from "./catalogue-export.js";
import {normalizeSnapshot,importCatalogue} from "./catalogue-import.js";
import {migrateIndexes,verifyDatabase} from "./catalogue-recovery-audit.js";
const roles=Object.freeze({editor:["dashboard","record","create","amend"],reviewer:["dashboard","record","review","reject"],owner:["dashboard","record","approve","reject"],auditor:["dashboard","record"]});
const allowedFields=Object.freeze(["summary","runtime"]);
const fail=message=>{throw Error(message);};
const plain=(v,keys)=>{
 if(!v||Object.getPrototypeOf(v)!==Object.prototype||Object.keys(v).sort().join("|")!==[...keys].sort().join("|")||Object.getOwnPropertySymbols(v).length)fail("Invalid request shape");
};
const clean=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max&&!/[\u0000-\u001f\u007f<>]/u.test(v);
const idOK=v=>typeof v==="string"&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(v);
const asRow=r=>r?{...r}:null;
const rowHash=r=>sha256(json(r));
const parse=r=>({...r,change:JSON.parse(r.proposed_diff_json),evidence:JSON.parse(r.evidence_rights_json)});
export function createOfflineAdmin(snapshot,principals){
 if(!Array.isArray(principals)||principals.length<1||principals.length>16)fail("Trusted offline principals required");
 const registry=new Map();
 for(const p of principals){
  plain(p,["id","role"]);if(!idOK(p.id)||!Object.hasOwn(roles,p.role)||registry.has(p.id))fail("Invalid or duplicate principal");
  registry.set(p.id,Object.freeze({...p}));
 }
 const rows=normalizeSnapshot(snapshot),db=new DatabaseSync(":memory:");
 let closed=false,base,initialParity;
 try{
  initialParity=importCatalogue(db,snapshot).parityHash;migrateIndexes(db,rows);
  base=db.prepare("SELECT revision_id FROM catalogue_revisions").get().revision_id;
 }catch(e){db.close();throw e;}
 const ensure=()=>{if(closed)fail("Offline session closed");};
 const gate=(p,action)=>{ensure();if(!roles[p.role].includes(action))fail("Permission denied");};
 const tx=fn=>{db.exec("BEGIN IMMEDIATE");try{const r=fn();db.exec("COMMIT");return r;}catch(e){db.exec("ROLLBACK");throw e;}};
 const queue=id=>asRow(db.prepare("SELECT * FROM review_queue WHERE proposal_id=?").get(id));
 const audit=(p,action,id,before,after)=>{
  db.prepare("INSERT INTO audit_events(event_id,actor_ref,occurred_at,action,target_ref,previous_hash,new_hash,result) VALUES(?,?,?,?,?,?,?,?)").run(randomUUID(),p.id,new Date().toISOString(),action,id,before?rowHash(before):null,rowHash(after),"offline-proposal-only");
 };
 function record(p,id){
  gate(p,"record");
  const e=asRow(db.prepare("SELECT id,entity_kind,guide_id,parent_id FROM catalogue_entities WHERE id=?").get(id));
  if(!e||!["title","episode"].includes(e.entity_kind))fail("Unsupported entity");
  const fields=db.prepare("SELECT field_key,presence,value_json,evidence_state FROM metadata_fields WHERE entity_id=? AND qualifier_key='editorial' AND ordinal=0 AND field_key IN ('summary','runtime') ORDER BY field_key").all(id).map(asRow);
  const references=db.prepare("SELECT DISTINCT f.source_id,s.original_url,f.relation_kind FROM field_sources f JOIN sources s ON s.source_id=f.source_id WHERE f.entity_id=? ORDER BY f.source_id,f.relation_kind").all(id).map(asRow);
  return {entity:e,fields,references,baseRevision:base,publicationAuthorized:false};
 }
 function validateChange(p,input){
  plain(input,["baseRevision","entityId","field","value","sourceIds","reason"]);
  if(input.baseRevision!==base)fail("Stale base revision");
  if(!allowedFields.includes(input.field))fail("Field not editable");
  if(!clean(input.reason,500))fail("Invalid reason");
  if(input.field==="summary"&&!clean(input.value,2000))fail("Invalid summary");
  if(input.field==="runtime"&&(!Number.isInteger(input.value)||input.value<1||input.value>1440))fail("Invalid runtime");
  const r=record(p,input.entityId),f=r.fields.find(x=>x.field_key===input.field);
  if(!f)fail("Field not applicable");
  if(f.presence==="present"&&f.value_json===json(input.value))fail("No change");
  if(!Array.isArray(input.sourceIds)||input.sourceIds.length<1||input.sourceIds.length>5||new Set(input.sourceIds).size!==input.sourceIds.length||input.sourceIds.some(id=>typeof id!=="string"||!r.references.some(s=>s.source_id===id)))fail("Evidence references must belong to entity");
  return {change:{entityId:input.entityId,field:input.field,previous:{presence:f.presence,valueJSON:f.value_json},proposed:input.value,reason:input.reason,creator:p.id},evidence:{sourceIds:[...input.sourceIds].sort(),classification:"existing-reference-only; factual review required",rightsClearance:false,publicationAuthorized:false}};
 }
 function create(p,input){
  gate(p,"create");const v=validateChange(p,input);
  return tx(()=>{
   const id=randomUUID();
   db.prepare("INSERT INTO review_queue(proposal_id,base_revision,proposed_diff_json,evidence_rights_json,state,version) VALUES(?,?,?,?,'draft',1)").run(id,base,json(v.change),json(v.evidence));
   const after=queue(id);audit(p,"create",id,null,after);return parse(after);
  });
 }
 function current(id,v){
  const r=queue(id);if(!r)fail("Proposal not found");if(!Number.isSafeInteger(v)||r.version!==v)fail("Revision conflict");if(r.base_revision!==base)fail("Stale base revision");return r;
 }
 function changeRow(p,before,diff,evidence,state,reviewer,action){
  const result=db.prepare("UPDATE review_queue SET proposed_diff_json=?,evidence_rights_json=?,state=?,version=version+1,reviewer_reference=? WHERE proposal_id=? AND version=? AND base_revision=? AND state=?").run(json(diff),json(evidence),state,reviewer,before.proposal_id,before.version,base,before.state);
  if(result.changes!==1)fail("Revision conflict");
  const after=queue(before.proposal_id);audit(p,action,before.proposal_id,before,after);return parse(after);
 }
 function amend(p,id,v,input){
  gate(p,"amend");
  return tx(()=>{
   const before=current(id,v),old=parse(before);
   if(before.state!=="draft"||old.change.creator!==p.id)fail("Only draft creator may amend");
   const next=validateChange(p,input);
   if(next.change.entityId!==old.change.entityId||next.change.field!==old.change.field)fail("Proposal target immutable");
   return changeRow(p,before,next.change,next.evidence,"draft",null,"amend");
  });
 }
 function transition(p,action,id,v,note){
  gate(p,action);
  if(!clean(note,500))fail("Decision note required");
  return tx(()=>{
   const before=current(id,v),old=parse(before),d=old.change,e=old.evidence;
   if(d.creator===p.id)fail("Self review denied");
   if(action==="review"){
    if(before.state!=="draft")fail("Only draft may be reviewed");
    return changeRow(p,before,d,{...e,reviewNote:note,reviewer:p.id},"reviewed",p.id,action);
   }
   if(action==="approve"){
    if(before.state!=="reviewed"||!e.reviewer||e.reviewer===p.id)fail("Independent review required");
    const conflicts=db.prepare("SELECT proposed_diff_json FROM review_queue WHERE state='approved' AND base_revision=? AND proposal_id<>?").all(base).some(r=>{const x=JSON.parse(r.proposed_diff_json);return x.entityId===d.entityId&&x.field===d.field;});
    if(conflicts)fail("Conflicting approved proposal");
    return changeRow(p,before,d,{...e,approvalNote:note,approver:p.id,publicationAuthorized:false},"approved",e.reviewer,action);
   }
   if(!["draft","reviewed"].includes(before.state))fail("Terminal proposal");
   return changeRow(p,before,d,{...e,rejectionNote:note,rejectedBy:p.id},"rejected",before.reviewer_reference,action);
  });
 }
 function dashboard(p){
  gate(p,"dashboard");
  const proposals=db.prepare("SELECT * FROM review_queue ORDER BY proposal_id").all().map(r=>parse(asRow(r)));
  const history=db.prepare("SELECT * FROM audit_events ORDER BY rowid").all().map(asRow);
  const counts=Object.fromEntries(["draft","reviewed","approved","rejected"].map(s=>[s,proposals.filter(r=>r.state===s).length]));
  return {mode:"offline-only",role:p.role,baseRevision:base,counts,proposals,history,permissions:[...roles[p.role]],catalogue:{guides:rows.guides.length,titles:rows.titles.length,episodes:rows.episodes.length},publicationAuthorized:false,authActivated:false};
 }
 const handles=Object.create(null);
 for(const [id,p] of registry){
  handles[id]=Object.freeze({dashboard:()=>dashboard(p),record:id=>record(p,id),create:input=>create(p,input),amend:(id,v,input)=>amend(p,id,v,input),review:(id,v,note)=>transition(p,"review",id,v,note),approve:(id,v,note)=>transition(p,"approve",id,v,note),reject:(id,v,note)=>transition(p,"reject",id,v,note)});
 }
 // Privileged harness verification only. Never expose this factory or handles over HTTP.
 function verifyBaseline(){
  ensure();
  const observed={...rows,review_queue:db.prepare("SELECT proposal_id,base_revision,proposed_diff_json,evidence_rights_json,state,version,reviewer_reference FROM review_queue").all().map(r=>Object.values(r)),audit_events:db.prepare("SELECT event_id,actor_ref,occurred_at,action,target_ref,previous_hash,new_hash,result FROM audit_events").all().map(r=>Object.values(r))};
  verifyDatabase(db,observed,2);
  const untouched={...observed,review_queue:[],audit_events:[]};
  // Hash original table rows with identical algorithm; queue and audit are the only mutable tables.
  const hashes=Object.fromEntries(Object.entries(untouched).map(([t,a])=>[t,sha256(json(a.map(r=>json(r)).sort()))]));
  if(sha256(json(hashes))!==initialParity)fail("Original catalogue changed");
  return {parity:initialParity,originalCatalogueUnchanged:true,publicationAuthorized:false};
 }
 return Object.freeze({actors:Object.freeze(handles),verifyBaseline,close(){if(!closed){db.close();closed=true;}}});
}
// Static accessible text dashboard foundation; no executable markup or server.
export function dashboardText(model){
 return ["Cineorder administration — OFFLINE REVIEW ONLY","Role: "+model.role,"Catalogue: "+model.catalogue.guides+" guides / "+model.catalogue.titles+" titles / "+model.catalogue.episodes+" episodes","Proposals: "+Object.entries(model.counts).map(([k,v])=>k+"="+v).join(" | "),"Audit events: "+model.history.length,"Permissions: "+model.permissions.join(", "),"Publication: disabled"].join("\n");
}
