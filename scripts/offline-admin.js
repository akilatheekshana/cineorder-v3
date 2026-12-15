// PRIVATE OFFLINE HARNESS ONLY. No HTTP, authentication provider or publication.
// Trusted local process chooses the test principals. Handles are NOT real authenticated sessions.
import {DatabaseSync} from "node:sqlite";
import {randomUUID} from "node:crypto";
import {canonicalJSON as json,sha256} from "./catalogue-export.js";
import {tableIntegrity} from "./catalogue-candidate-core.js";
import {normalizeSnapshot,importCatalogue} from "./catalogue-import.js";
import {migrateIndexes,verifyDatabase} from "./catalogue-recovery-audit.js";
import {acquireWorkspace,workspaceDescriptor,writeWorkspaceBackup,copyVerifiedBackup} from "./offline-workspace-files.js";
import {listOfflineProposals} from "./offline-proposal-query.js";
import {listOfflineRecords} from "./offline-record-query.js";
import {listOfflineSources} from "./offline-source-query.js";
import {renderPrivateSourceInventory} from "./offline-source-dashboard.js";
import {parseCorrectionDraft} from "./offline-correction-import.js";
import {offlineCoverage} from "./offline-coverage-query.js";
import {renderPrivateCoverage,savePrivateCoverage} from "./offline-coverage-dashboard.js";
import {candidateReadiness,candidateSelection} from "./offline-candidate-readiness.js";
const roles=Object.freeze({editor:["dashboard","record","create","amend"],reviewer:["dashboard","record","review","reject"],owner:["dashboard","record","approve","reject"],auditor:["dashboard","record"]});
const allowedFields=Object.freeze(["summary","runtime","date","language","genres"]);
const fail=message=>{throw Error(message);};
const plain=(v,keys)=>{
 if(!v||Object.getPrototypeOf(v)!==Object.prototype||Object.keys(v).sort().join("|")!==[...keys].sort().join("|")||Object.getOwnPropertySymbols(v).length)fail("Invalid request shape");
};
const clean=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max&&!/[\u0000-\u001f\u007f<>]/u.test(v);
const idOK=v=>typeof v==="string"&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(v);
const asRow=r=>r?{...r}:null;
const rowHash=r=>sha256(json(r));
const parse=r=>({...r,change:JSON.parse(r.proposed_diff_json),evidence:JSON.parse(r.evidence_rights_json)});
export function createOfflineAdmin(snapshot,principals,options=null){
 if(!Array.isArray(principals)||principals.length<1||principals.length>16)fail("Trusted offline principals required");
 const registry=new Map();
 for(const p of principals){
  plain(p,["id","role"]);if(!idOK(p.id)||!Object.hasOwn(roles,p.role)||registry.has(p.id))fail("Invalid or duplicate principal");
  registry.set(p.id,Object.freeze({...p}));
 }
 const rows=normalizeSnapshot(snapshot),descriptor=workspaceDescriptor(snapshot,[...registry.values()]);
 if(options!==null){plain(options,["path","create"]);if(typeof options.create!=="boolean")fail("Invalid workspace mode");}
 const lease=options?acquireWorkspace(options.path,options.create,descriptor):null;
 let db,closed=false,base,initialParity;
 try{
  db=new DatabaseSync(lease?lease.dbPath:":memory:");
  db.exec("PRAGMA foreign_keys=ON");
  if(!lease||options.create){initialParity=importCatalogue(db,snapshot).parityHash;migrateIndexes(db,rows);}
  else {
   initialParity=tableIntegrity(rows).parity;
  }
  base=db.prepare("SELECT revision_id FROM catalogue_revisions").get()?.revision_id;
  if(base!=="review:"+snapshot.manifestSha256)fail("Workspace baseline revision mismatch");
 }catch(e){try{db?.close();}finally{lease?.release();}throw e;}
 const ensure=()=>{if(closed)fail("Offline session closed");};
 const gate=(p,action)=>{ensure();if(!roles[p.role].includes(action))fail("Permission denied");};
 const tx=fn=>{db.exec("BEGIN IMMEDIATE");try{const r=fn();db.exec("COMMIT");return r;}catch(e){try{db.exec("ROLLBACK");}catch{}throw e;}};
 const queue=id=>asRow(db.prepare("SELECT * FROM review_queue WHERE proposal_id=?").get(id));
 const audit=(p,action,id,before,after)=>{
  const last=asRow(db.prepare("SELECT * FROM audit_events ORDER BY rowid DESC LIMIT 1").get());
  if(db.prepare("SELECT count(*) n FROM audit_events").get().n>=2000)fail("Workspace audit capacity reached");
  const envelope={format:"offline-proposal-event-v1",previousEventHash:last?rowHash(last):null,after,publicationAuthorized:false};
  db.prepare("INSERT INTO audit_events(event_id,actor_ref,occurred_at,action,target_ref,previous_hash,new_hash,result) VALUES(?,?,?,?,?,?,?,?)").run(randomUUID(),p.id,new Date().toISOString(),action,id,before?rowHash(before):null,rowHash(after),json(envelope));
 };
 function record(p,id){
  gate(p,"record");
  const e=asRow(db.prepare("SELECT id,entity_kind,guide_id,parent_id FROM catalogue_entities WHERE id=?").get(id));
  if(!e||!["title","episode"].includes(e.entity_kind))fail("Unsupported entity");
  const fields=db.prepare("SELECT field_key,presence,value_json,evidence_state FROM metadata_fields WHERE entity_id=? AND qualifier_key='editorial' AND ordinal=0 AND field_key IN ('summary','runtime','date','language','genres') ORDER BY field_key").all(id).map(asRow);
  const references=db.prepare("SELECT DISTINCT f.source_id,s.original_url,f.relation_kind FROM field_sources f JOIN sources s ON s.source_id=f.source_id WHERE f.entity_id=? ORDER BY f.source_id,f.relation_kind").all(id).map(asRow);
  return {entity:e,fields,references,baseRevision:base,publicationAuthorized:false};
 }
 function fieldReferences(p,id,field){
  gate(p,"record");
  if(typeof id!=="string"||!/^[a-z0-9][a-z0-9-]{0,127}$/.test(id)||!allowedFields.includes(field))fail("Invalid field reference query");
  const r=record(p,id),value=r.fields.find(x=>x.field_key===field);
  if(!value||(["language","genres"].includes(field)&&r.entity.entity_kind!=="title"))fail("Field not applicable");
  const references=db.prepare("SELECT f.source_id,s.original_url,f.relation_kind,f.evidence_scope,s.publisher,s.retrieval_state,s.checked_on,s.rights_state FROM field_sources f JOIN sources s ON s.source_id=f.source_id WHERE f.entity_id=? AND f.field_key=? AND f.qualifier_key='editorial' AND f.field_ordinal=0 ORDER BY f.relation_kind,f.ordinal,f.source_id").all(id,field).map(asRow);
  return {entity:r.entity,field:value,references,baseRevision:base,publicationAuthorized:false,authActivated:false,rightsClearance:false};
 }
 function sourceImpact(p,id,options={}){
  gate(p,"record");
  if(typeof id!=="string"||!/^source:[a-f0-9]{64}$/.test(id)||!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>!["kind","guideId","field","relation","page","pageSize"].includes(k)))fail("Invalid source impact query");
  const {kind,guideId,field,relation,page=1,pageSize=25}=options;
  if((kind!==undefined&&!['title','episode'].includes(kind))||(guideId!==undefined&&(typeof guideId!=="string"||!/^[a-z0-9][a-z0-9-]{0,127}$/.test(guideId)))||(field!==undefined&&!allowedFields.includes(field))||(relation!==undefined&&!['explicit-evidence-review-required','record-reference-only'].includes(relation))||!Number.isSafeInteger(page)||page<1||page>5000||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)fail("Invalid source impact query");
  const source=asRow(db.prepare("SELECT source_id,original_url,publisher,retrieval_state,checked_on,rights_state FROM sources WHERE source_id=?").get(id));if(!source)fail("Source not found");
  const where=["f.source_id=?","f.qualifier_key='editorial'","f.field_ordinal=0","e.entity_kind IN ('title','episode')","f.field_key IN ('summary','runtime','date','language','genres')","(e.entity_kind='title' OR f.field_key NOT IN ('language','genres'))"],args=[id];
  for(const [column,value] of [["e.entity_kind",kind],["e.guide_id",guideId],["f.field_key",field],["f.relation_kind",relation]])if(value!==undefined){where.push(column+"=?");args.push(value);}
  const from=" FROM field_sources f JOIN catalogue_entities e ON e.id=f.entity_id JOIN metadata_fields m ON m.entity_id=f.entity_id AND m.field_key=f.field_key AND m.qualifier_key=f.qualifier_key AND m.ordinal=f.field_ordinal LEFT JOIN titles t ON t.id=e.id LEFT JOIN episodes ep ON ep.id=e.id WHERE "+where.join(" AND ");
  const total=db.prepare("SELECT count(*) n"+from).get(...args).n,pages=Math.max(1,Math.ceil(total/pageSize));if(page>pages)fail("Source impact page out of range");
  const links=db.prepare("SELECT e.id AS entityId,e.entity_kind AS kind,e.guide_id AS guideId,coalesce(t.title,ep.episode_label) AS label,f.field_key AS field,f.relation_kind AS relation,f.ordinal,f.evidence_scope AS evidenceScope,m.presence,m.evidence_state AS evidenceState"+from+" ORDER BY e.id,f.field_key,f.relation_kind,f.ordinal LIMIT ? OFFSET ?").all(...args,pageSize,(page-1)*pageSize).map(asRow);
  return {baseRevision:base,source,page,pageSize,total,pages,links,scope:"editorial title and episode field links",publicationAuthorized:false,authActivated:false,rightsClearance:false};
 }
 function reviewCorrection(p,raw){
  gate(p,"record");const parsed=parseCorrectionDraft(raw),r=record(p,parsed.entityId);
  if(r.entity.entity_kind!==parsed.kind)fail("Correction record kind mismatch");
  return {report:parsed.report,record:r,baseRevision:base,reportTrusted:false,publicationAuthorized:false,authActivated:false,rightsClearance:false};
 }
 function createCorrectionProposal(p,raw,input){
  gate(p,"create");plain(input,["baseRevision","field","value","sourceIds","reason"]);
  const reviewed=reviewCorrection(p,raw);
  // The editor must supply a separate proposed value, reason and existing source IDs.
  // Never persist report text or automatically trust the supplied external link.
  return create(p,{...input,entityId:reviewed.record.entity.id});
 }
 function validateChange(p,input){
  plain(input,["baseRevision","entityId","field","value","sourceIds","reason"]);
  if(input.baseRevision!==base)fail("Stale base revision");
  if(!allowedFields.includes(input.field))fail("Field not editable");
  if(!clean(input.reason,500))fail("Invalid reason");
  if(input.field==="summary"&&!clean(input.value,2000))fail("Invalid summary");
  if(input.field==="runtime"&&(!Number.isInteger(input.value)||input.value<1||input.value>1440))fail("Invalid runtime");
  if(input.field==="date"){
   const v=input.value;
   if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v||Number(v.slice(0,4))<1888)fail("Invalid exact date");
  }
  if(input.field==="language"&&!clean(input.value,80))fail("Invalid language");
  if(input.field==="genres"&&(!Array.isArray(input.value)||input.value.length<1||input.value.length>12||Object.keys(input.value).length!==input.value.length||input.value.some(v=>!clean(v,60))||new Set(input.value.map(v=>v.trim().toLowerCase())).size!==input.value.length))fail("Invalid genres");
  const r=record(p,input.entityId),f=r.fields.find(x=>x.field_key===input.field);
  if(!f||(["language","genres"].includes(input.field)&&r.entity.entity_kind!=="title"))fail("Field not applicable");
  if(f.presence==="present"&&f.value_json===json(input.value))fail("No change");
  if(!Array.isArray(input.sourceIds)||input.sourceIds.length<1||input.sourceIds.length>5||new Set(input.sourceIds).size!==input.sourceIds.length||input.sourceIds.some(id=>typeof id!=="string"||!r.references.some(s=>s.source_id===id)))fail("Evidence references must belong to entity");
  return {change:{entityId:input.entityId,field:input.field,previous:{presence:f.presence,valueJSON:f.value_json},proposed:input.value,reason:input.reason,creator:p.id},evidence:{sourceIds:[...input.sourceIds].sort(),classification:"existing-reference-only; factual review required",rightsClearance:false,publicationAuthorized:false}};
 }
 function insertDraft(p,v){
  const id=randomUUID();
  db.prepare("INSERT INTO review_queue(proposal_id,base_revision,proposed_diff_json,evidence_rights_json,state,version) VALUES(?,?,?,?,'draft',1)").run(id,base,json(v.change),json(v.evidence));
  const after=queue(id);audit(p,"create",id,null,after);return parse(after);
 }
 function create(p,input){
  gate(p,"create");
  return tx(()=>{
   verifyHistory();
   const v=validateChange(p,input);
   if(db.prepare("SELECT count(*) n FROM review_queue").get().n>=500)fail("Workspace proposal capacity reached");
   return insertDraft(p,v);
  });
 }
 function createBatch(p,inputs){
  gate(p,"create");
  if(!Array.isArray(inputs)||Object.getPrototypeOf(inputs)!==Array.prototype||inputs.length<1||inputs.length>20||Reflect.ownKeys(inputs).length!==inputs.length+1||!Array.from({length:inputs.length},(_,i)=>Object.hasOwn(inputs,i)).every(Boolean))fail("Invalid proposal batch");
  return tx(()=>{
   verifyHistory();
   const validated=inputs.map(input=>validateChange(p,input));
   const targets=new Set(validated.map(v=>json([v.change.entityId,v.change.field])));
   if(targets.size!==validated.length)fail("Duplicate proposal target in batch");
   if(db.prepare("SELECT count(*) n FROM review_queue").get().n+validated.length>500)fail("Workspace proposal capacity reached");
   if(db.prepare("SELECT count(*) n FROM audit_events").get().n+validated.length>2000)fail("Workspace audit capacity reached");
   const proposals=validated.map(v=>insertDraft(p,v));
   return {proposals,baseRevision:base,publicationAuthorized:false,authActivated:false};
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
 function applyAmendment(p,id,v,input){
  const before=current(id,v),old=parse(before);
  if(before.state!=="draft"||old.change.creator!==p.id)fail("Only draft creator may amend");
  const next=validateChange(p,input);
  if(next.change.entityId!==old.change.entityId||next.change.field!==old.change.field)fail("Proposal target immutable");
  return changeRow(p,before,next.change,next.evidence,"draft",null,"amend");
 }
 function amend(p,id,v,input){
  gate(p,"amend");
  return tx(()=>{verifyHistory();return applyAmendment(p,id,v,input);});
 }
 function amendBatch(p,inputs){
  gate(p,"amend");
  if(!Array.isArray(inputs)||Object.getPrototypeOf(inputs)!==Array.prototype||inputs.length<1||inputs.length>20||Reflect.ownKeys(inputs).length!==inputs.length+1||!Array.from({length:inputs.length},(_,i)=>Object.hasOwn(inputs,i)).every(Boolean))fail("Invalid amendment batch");
  const entries=inputs.map(entry=>{
   plain(entry,["id","version","input"]);
   const {id,version,input}=entry;
   if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)||!Number.isSafeInteger(version)||version<1||version>2000)fail("Invalid amendment batch entry");
   return {id,version,input};
  });
  if(new Set(entries.map(e=>e.id)).size!==entries.length)fail("Duplicate proposal in amendment batch");
  return tx(()=>{
   verifyHistory();
   if(db.prepare("SELECT count(*) n FROM audit_events").get().n+entries.length>2000)fail("Workspace audit capacity reached");
   const proposals=entries.map(e=>applyAmendment(p,e.id,e.version,e.input));
   return {proposals,baseRevision:base,publicationAuthorized:false,authActivated:false};
  });
 }
 function applyDecision(p,action,id,v,note){
   const before=current(id,v),old=parse(before),d=old.change,e=old.evidence;
   if(d.creator===p.id)fail("Self review denied");
   if(action==="review"){
    if(before.state!=="draft")fail("Only draft may be reviewed");
    return changeRow(p,before,d,{...e,reviewNote:note,reviewer:p.id},"reviewed",p.id,action);
   }
   if(action==="approve"){
    if(before.state!=="reviewed"||!e.reviewer||e.reviewer===p.id)fail("Independent review required");
    const conflicts=db.prepare("SELECT proposed_diff_json FROM review_queue WHERE state='approved' AND base_revision=? AND proposal_id<>?").all(base,before.proposal_id).some(r=>{const x=JSON.parse(r.proposed_diff_json);return x.entityId===d.entityId&&x.field===d.field;});
    if(conflicts)fail("Conflicting approved proposal");
    return changeRow(p,before,d,{...e,approvalNote:note,approver:p.id,publicationAuthorized:false},"approved",e.reviewer,action);
   }
   if(!["draft","reviewed"].includes(before.state))fail("Terminal proposal");
   return changeRow(p,before,d,{...e,rejectionNote:note,rejectedBy:p.id},"rejected",before.reviewer_reference,action);
 }
 function transition(p,action,id,v,note){
  gate(p,action);
  if(!clean(note,500))fail("Decision note required");
  return tx(()=>{verifyHistory();return applyDecision(p,action,id,v,note);});
 }
 function decideBatch(p,action,inputs){
  ensure();
  if(!["review","reject"].includes(action))fail("Unsupported batch decision");
  gate(p,action);
  if(!Array.isArray(inputs)||Object.getPrototypeOf(inputs)!==Array.prototype||inputs.length<1||inputs.length>20||Reflect.ownKeys(inputs).length!==inputs.length+1||!Array.from({length:inputs.length},(_,i)=>Object.hasOwn(inputs,i)).every(Boolean))fail("Invalid decision batch");
  const entries=inputs.map(input=>{
   plain(input,["id","version","note"]);
   const {id,version,note}=input;
   if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)||!Number.isSafeInteger(version)||version<1||version>2000||!clean(note,500))fail("Invalid batch decision entry");
   return {id,version,note};
  });
  if(new Set(entries.map(e=>e.id)).size!==entries.length)fail("Duplicate proposal in decision batch");
  return tx(()=>{
   verifyHistory();
   if(db.prepare("SELECT count(*) n FROM audit_events").get().n+entries.length>2000)fail("Workspace audit capacity reached");
   const proposals=entries.map(e=>applyDecision(p,action,e.id,e.version,e.note));
   return {proposals,baseRevision:base,publicationAuthorized:false,authActivated:false};
  });
 }
 function dashboard(p){
  gate(p,"dashboard");
  return tx(()=>{verifyHistory();return dashboardModel(p);});
 }
 function dashboardModel(p){
  const proposals=db.prepare("SELECT * FROM review_queue ORDER BY proposal_id").all().map(r=>parse(asRow(r)));
  const history=db.prepare("SELECT * FROM audit_events ORDER BY rowid").all().map(asRow);
  const counts=Object.fromEntries(["draft","reviewed","approved","rejected"].map(s=>[s,proposals.filter(r=>r.state===s).length]));
  return {mode:"offline-only",role:p.role,baseRevision:base,counts,proposals,history,permissions:[...roles[p.role]],catalogue:{guides:rows.guides.length,titles:rows.titles.length,episodes:rows.episodes.length},publicationAuthorized:false,authActivated:false};
 }
 function proposalHistory(p,id,options={}){
  gate(p,"dashboard");
  if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)||!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>k!=="page"&&k!=="pageSize"))fail("Invalid proposal history query");
  const {page=1,pageSize=25}=options;
  if(!Number.isSafeInteger(page)||page<1||page>2000||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)fail("Invalid proposal history query");
  return tx(()=>{
   verifyHistory();
   const proposal=queue(id);if(!proposal||proposal.base_revision!==base)fail("Proposal not found");
   const total=db.prepare("SELECT count(*) n FROM audit_events WHERE target_ref=?").get(id).n,pages=Math.max(1,Math.ceil(total/pageSize));
   if(page>pages)fail("Proposal history page out of range");
   const events=db.prepare("SELECT actor_ref,occurred_at,action,result FROM audit_events WHERE target_ref=? ORDER BY rowid LIMIT ? OFFSET ?").all(id,pageSize,(page-1)*pageSize).map(r=>{const after=JSON.parse(r.result).after;return {actor:r.actor_ref,role:registry.get(r.actor_ref).role,occurredAt:r.occurred_at,action:r.action,version:after.version,state:after.state};});
   return {proposalId:id,baseRevision:base,currentVersion:proposal.version,currentState:proposal.state,page,pageSize,total,pages,events,publicationAuthorized:false,authActivated:false};
  });
 }
 function auditActivity(p,options={}){
  gate(p,"dashboard");
  if(!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>!["actor","action","proposalId","page","pageSize"].includes(k)))fail("Invalid audit activity query");
  const {actor,action,proposalId,page=1,pageSize=25}=options;
  if((actor!==undefined&&!registry.has(actor))||(action!==undefined&&!['create','amend','review','approve','reject'].includes(action))||(proposalId!==undefined&&(typeof proposalId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(proposalId)))||!Number.isSafeInteger(page)||page<1||page>2000||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)fail("Invalid audit activity query");
  return tx(()=>{
   const verified=verifyHistory(),where=[],args=[];
   for(const [column,value] of [["actor_ref",actor],["action",action],["target_ref",proposalId]])if(value!==undefined){where.push(column+"=?");args.push(value);}
   const clause=where.length?" WHERE "+where.join(" AND "):"",total=db.prepare("SELECT count(*) n FROM audit_events"+clause).get(...args).n,pages=Math.max(1,Math.ceil(total/pageSize));
   if(page>pages)fail("Audit activity page out of range");
   const events=db.prepare("SELECT actor_ref,occurred_at,action,target_ref,result FROM audit_events"+clause+" ORDER BY rowid DESC LIMIT ? OFFSET ?").all(...args,pageSize,(page-1)*pageSize).map(r=>{const after=JSON.parse(r.result).after;return {actor:r.actor_ref,role:registry.get(r.actor_ref).role,occurredAt:r.occurred_at,action:r.action,proposalId:r.target_ref,version:after.version,state:after.state};});
   return {baseRevision:base,auditTip:verified.tip,page,pageSize,total,pages,events,publicationAuthorized:false,authActivated:false};
  });
 }
 function prepareCandidateSelection(p,input){
  gate(p,"dashboard");if(p.role!=="auditor")fail("Separate offline auditor required");
  return tx(()=>{const checked=verifiedBaselineSnapshot().result;const selection=candidateSelection(db,base,checked.audit,input);return {checkpoint:{descriptor:structuredClone(descriptor),audit:checked.audit},selection,publicationAuthorized:false,authActivated:false,rightsClearance:false,proposedValueVerified:false};});
 }
 const handles=Object.create(null);
 for(const [id,p] of registry){
  handles[id]=Object.freeze({dashboard:()=>dashboard(p),listProposals:options=>{gate(p,"dashboard");return tx(()=>{verifyHistory();return listOfflineProposals(db,base,options);});},proposalHistory:(id,options)=>proposalHistory(p,id,options),auditActivity:options=>auditActivity(p,options),candidateReadiness:options=>{gate(p,"dashboard");return tx(()=>{const checked=verifiedBaselineSnapshot().result;return candidateReadiness(db,base,checked.audit,options);});},prepareCandidateSelection:input=>prepareCandidateSelection(p,input),record:id=>record(p,id),reviewCorrection:raw=>reviewCorrection(p,raw),createCorrectionProposal:(raw,input)=>createCorrectionProposal(p,raw,input),fieldReferences:(id,field)=>fieldReferences(p,id,field),sourceImpact:(id,options)=>sourceImpact(p,id,options),listSources:options=>{gate(p,"record");return listOfflineSources(db,base,options);},sourceInventoryHTML:options=>{gate(p,"record");return renderPrivateSourceInventory(listOfflineSources(db,base,options));},listRecords:options=>{gate(p,"record");return tx(()=>{verifyHistory();return listOfflineRecords(db,base,options);});},coverage:options=>{gate(p,"record");return tx(()=>{verifyHistory();return offlineCoverage(db,base,options);});},coverageHTML:options=>{gate(p,"record");return tx(()=>{verifyHistory();return renderPrivateCoverage(offlineCoverage(db,base,options));});},saveCoverageReport:(path,options)=>{gate(p,"record");const model=tx(()=>{verifyHistory();return offlineCoverage(db,base,options);});return savePrivateCoverage(model,path);},create:input=>create(p,input),createBatch:inputs=>createBatch(p,inputs),amend:(id,v,input)=>amend(p,id,v,input),amendBatch:inputs=>amendBatch(p,inputs),review:(id,v,note)=>transition(p,"review",id,v,note),decideBatch:(action,inputs)=>decideBatch(p,action,inputs),approve:(id,v,note)=>transition(p,"approve",id,v,note),reject:(id,v,note)=>transition(p,"reject",id,v,note)});
 }
 // Privileged harness verification only. Never expose this factory or handles over HTTP.
 function verifyHistory(){
  ensure();
  const events=db.prepare("SELECT * FROM audit_events ORDER BY rowid").all().map(asRow);
  const currentRows=db.prepare("SELECT * FROM review_queue ORDER BY proposal_id").all().map(asRow);
  if(events.length>2000||currentRows.length>500)fail("Workspace capacity exceeded");
  const state=new Map();let tip=null;
  for(const event of events){
   const p=registry.get(event.actor_ref),previous=state.get(event.target_ref),env=JSON.parse(event.result),after=env.after;
   if(!p||!roles[p.role].includes(event.action)||!["create","amend","review","approve","reject"].includes(event.action)||!Number.isFinite(Date.parse(event.occurred_at))||env.format!=="offline-proposal-event-v1"||env.previousEventHash!==tip||env.publicationAuthorized!==false||!after||after.proposal_id!==event.target_ref||after.base_revision!==base||event.previous_hash!==(previous?rowHash(previous):null)||event.new_hash!==rowHash(after)||after.version!==(previous?previous.version+1:1))fail("Audit chain mismatch");
   const d=parse(after),old=previous?parse(previous):null;
   if(d.evidence.rightsClearance!==false||d.evidence.publicationAuthorized!==false)fail("Audit approval boundary");
   if(event.action==="create"||event.action==="amend"){
    if(event.action==="create"?previous||after.state!=="draft":!previous||previous.state!=="draft"||old.change.creator!==p.id||after.state!=="draft"||d.change.entityId!==old.change.entityId||d.change.field!==old.change.field)fail("Audit draft transition mismatch");
    const expected=validateChange(p,{baseRevision:base,entityId:d.change.entityId,field:d.change.field,value:d.change.proposed,sourceIds:d.evidence.sourceIds,reason:d.change.reason});
    if(json(d.change)!==json(expected.change)||json(d.evidence)!==json(expected.evidence)||after.reviewer_reference!==null)fail("Audit draft data mismatch");
   }else{
    if(!old||d.change.creator===p.id||json(d.change)!==json(old.change))fail("Audit decision mismatch");
    let expected,stateName,reviewer;
    if(event.action==="review"){
     if(previous.state!=="draft"||!clean(d.evidence.reviewNote,500))fail("Audit review mismatch");
     stateName="reviewed";reviewer=p.id;expected={...old.evidence,reviewNote:d.evidence.reviewNote,reviewer:p.id};
    }else if(event.action==="approve"){
     if(previous.state!=="reviewed"||!old.evidence.reviewer||old.evidence.reviewer===p.id||!clean(d.evidence.approvalNote,500))fail("Audit independent approval mismatch");
     if([...state.values()].some(r=>{const x=parse(r);return r.proposal_id!==after.proposal_id&&r.state==="approved"&&x.change.entityId===d.change.entityId&&x.change.field===d.change.field;}))fail("Audit conflicting approval");
     stateName="approved";reviewer=old.evidence.reviewer;expected={...old.evidence,approvalNote:d.evidence.approvalNote,approver:p.id,publicationAuthorized:false};
    }else{
     if(!["draft","reviewed"].includes(previous.state)||!clean(d.evidence.rejectionNote,500))fail("Audit rejection mismatch");
     stateName="rejected";reviewer=previous.reviewer_reference;expected={...old.evidence,rejectionNote:d.evidence.rejectionNote,rejectedBy:p.id};
    }
    if(after.state!==stateName||after.reviewer_reference!==reviewer||json(d.evidence)!==json(expected))fail("Audit decision data mismatch");
   }
   state.set(event.target_ref,after);tip=rowHash(event);
  }
  const expected=[...state.values()].sort((a,b)=>a.proposal_id<b.proposal_id?-1:a.proposal_id>b.proposal_id?1:0);
  if(json(currentRows)!==json(expected))fail("Audit queue mismatch");
  return {events:events.length,proposals:currentRows.length,tip,baseline:initialParity,publicationAuthorized:false};
 }
 function verifiedBaselineSnapshot(){
  ensure();
  const observed={...rows,review_queue:db.prepare("SELECT proposal_id,base_revision,proposed_diff_json,evidence_rights_json,state,version,reviewer_reference FROM review_queue").all().map(r=>Object.values(r)),audit_events:db.prepare("SELECT event_id,actor_ref,occurred_at,action,target_ref,previous_hash,new_hash,result FROM audit_events").all().map(r=>Object.values(r))};
  const verified=verifyDatabase(db,observed,2);
  // Exact row comparison already verified every table. Replace only the two mutable table hashes.
  const emptyHash=sha256(json([])),hashes={...verified.hashes,review_queue:emptyHash,audit_events:emptyHash};
  if(sha256(json(hashes))!==initialParity)fail("Original catalogue changed");
  return {observed,result:{parity:initialParity,originalCatalogueUnchanged:true,publicationAuthorized:false,audit:verifyHistory()}};
 }
 function verifyBaseline(){ensure();return tx(()=>verifiedBaselineSnapshot().result);}
 try{verifyBaseline();}catch(e){try{db.close();}finally{lease?.release();}throw e;}
 function candidateInputs(auditorId,externalAudit){
  const auditor=registry.get(auditorId);ensure();if(auditor?.role!=="auditor")fail("Separate offline auditor required");
  return tx(()=>{
   const checked=verifiedBaselineSnapshot().result;if(json(checked.audit)!==json(externalAudit))fail("External audit checkpoint mismatch");
   // A fresh verified read, detached from session-owned rows, within the same transaction.
   const proposals=db.prepare("SELECT * FROM review_queue ORDER BY proposal_id").all().map(r=>parse(asRow(r)));
   return {rows:structuredClone(rows),descriptor:structuredClone(descriptor),audit:checked.audit,principals:[...registry.values()].map(p=>({...p})),proposals};
  });
 }
 return Object.freeze({actors:Object.freeze(handles),verifyBaseline,verifyHistory:()=>{ensure();return tx(verifyHistory);},candidateInputs,backup(path){ensure();if(!lease)fail("Persistent workspace required");const {result,observed}=tx(()=>verifiedBaselineSnapshot());return writeWorkspaceBackup(db,path,descriptor,result.audit,observed);},close(){if(!closed){try{db.close();}finally{closed=true;lease?.release();}}}});
}
export function restoreOfflineAdmin(snapshot,principals,backup,destination,seal){
 const descriptor=workspaceDescriptor(snapshot,principals),m=copyVerifiedBackup(backup,destination,descriptor,seal);
 const session=createOfflineAdmin(snapshot,principals,{path:destination,create:false});
 try{if(json(session.verifyHistory())!==json(m.audit))fail("Restored audit checkpoint mismatch");return session;}catch(e){session.close();throw e;}
}
// Static accessible text dashboard foundation; no executable markup or server.
export function dashboardText(model){
 return ["Cineorder administration — OFFLINE REVIEW ONLY","Role: "+model.role,"Catalogue: "+model.catalogue.guides+" guides / "+model.catalogue.titles+" titles / "+model.catalogue.episodes+" episodes","Proposals: "+Object.entries(model.counts).map(([k,v])=>k+"="+v).join(" | "),"Audit events: "+model.history.length,"Permissions: "+model.permissions.join(", "),"Publication: disabled"].join("\n");
}
