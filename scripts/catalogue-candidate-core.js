// Offline candidate projection only. No filesystem, database, network or publication API.
import {createHash} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
// Candidate seals cover plain JSON data, never hidden properties or accessors.
const ownData=(v,k)=>{const d=Object.getOwnPropertyDescriptor(v,k);return !!d&&d.enumerable&&Object.hasOwn(d,"value");};
export const candidateDataObject=(v,keys)=>!!v&&Object.getPrototypeOf(v)===Object.prototype&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>ownData(v,k));
export const candidateDenseArray=(v,min,max)=>Array.isArray(v)&&Object.getPrototypeOf(v)===Array.prototype&&v.length>=min&&v.length<=max&&Reflect.ownKeys(v).length===v.length+1&&Array.from({length:v.length},(_,i)=>ownData(v,i)).every(Boolean);
// Emit the same canonical UTF-8 bytes incrementally for large projections.
function visitCanonical(value,emit){
 const stack=new Set();
 function encode(v){
  if(v===null||typeof v==="string"||typeof v==="boolean"){emit(JSON.stringify(v));return;}
  if(typeof v==="number"){if(!Number.isFinite(v)||Object.is(v,-0))throw Error("Non-JSON number");emit(JSON.stringify(v));return;}
  if(!v||typeof v!=="object"||stack.has(v))throw Error("Unsupported or cyclic JSON value");
  stack.add(v);
  if(Array.isArray(v)){
   if(!candidateDenseArray(v,0,Number.MAX_SAFE_INTEGER))throw Error("Sparse or non-JSON array");
   emit("[");for(let i=0;i<v.length;i++){if(i)emit(",");encode(v[i]);}emit("]");
  }else{
   if(![Object.prototype,null].includes(Object.getPrototypeOf(v))||!Reflect.ownKeys(v).every(k=>typeof k==="string"&&ownData(v,k)))throw Error("Non-JSON object");
   emit("{");let first=true;for(const k of Object.keys(v).sort()){if(!first)emit(",");first=false;emit(JSON.stringify(k));emit(":");encode(v[k]);}emit("}");
  }
  stack.delete(v);
 }
 encode(value);
}
export function canonicalCandidateJSON(value){const pieces=[];visitCanonical(value,p=>pieces.push(p));return pieces.join("");}
export function candidateDigest(value){
 const h=createHash("sha256");let pending="";
 visitCanonical(value,p=>{pending+=p;if(pending.length>=65536){h.update(pending,"utf8");pending="";}});
 h.update(pending,"utf8");return h.digest("hex");
}
const json=canonicalCandidateJSON,hash=candidateDigest,clone=v=>JSON.parse(json(v));
const fail=m=>{throw Error(m);},eq=(a,b)=>json(a)===json(b),hex=v=>typeof v==="string"&&/^[a-f0-9]{64}$/.test(v);
const key=(id,field)=>json([id,field,"editorial",0]);
const rowKey=r=>json(r.slice(0,4));
const fields=["summary","runtime","date","language","genres"];
const clean=(v,max)=>typeof v==="string"&&v.trim().length>0&&v.length<=max&&!/[\u0000-\u001f\u007f<>]/u.test(v);
function valueOK(field,v){
 if(field==="summary")return clean(v,2000);
 if(field==="language")return clean(v,80);
 if(field==="runtime")return Number.isInteger(v)&&v>=1&&v<=1440;
 if(field==="date")return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v&&Number(v.slice(0,4))>=1888;
 return field==="genres"&&Array.isArray(v)&&v.length>=1&&v.length<=12&&Object.keys(v).length===v.length&&v.every(x=>clean(x,60))&&new Set(v.map(x=>x.trim().toLowerCase())).size===v.length;
}
export function tableIntegrity(rows){
 const tables=Object.fromEntries(Object.keys(rows).sort().map(t=>[t,{count:rows[t].length,sha256:hash(rows[t].map(r=>json(r)).sort())}]));
 return {tables,parity:hash(Object.fromEntries(Object.entries(tables).map(([t,r])=>[t,r.sha256])))};
}
// Internal projection helper: inputs MUST come from verified offline workspace replay.
// It is not an authentication boundary or a way to attest evidence/rights.
export function projectCandidate({rows,descriptor,audit,principals,proposals,selection}){
 if(!hex(descriptor.manifest)||!hex(descriptor.principalsHash)||!hex(audit.tip)||audit.publicationAuthorized!==false||descriptor.publicationAuthorized!==false||!candidateDenseArray(selection,1,50))fail("Invalid candidate checkpoint or selection");
 if(!/^[a-f0-9]{40}$/.test(descriptor.sourceCommit))fail("Invalid source commit");
 const principalHash=hash([...principals].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0));
 if(principalHash!==descriptor.principalsHash)fail("Principal registry mismatch");
 const base=tableIntegrity(rows),revision="review:"+descriptor.manifest;
 if(base.parity!==audit.baseline||rows.catalogue_revisions.length!==1||rows.catalogue_revisions[0][0]!==revision||rows.review_queue.length||rows.audit_events.length)fail("Baseline parity or revision mismatch");
 const roles=new Map(principals.map(p=>[p.id,p.role])),byId=new Map(proposals.map(p=>[p.proposal_id,p])),selected=new Set(),targets=new Set(),diffs=[];
 const original=new Map(rows.metadata_fields.map((r,i)=>[rowKey(r),{r,i}]));
 const identities=new Map(rows.catalogue_entities.map(r=>[r[0],r]));
 const sources=new Map(rows.sources.map(r=>[r[0],r]));
 const projection=structuredClone(rows);
 const linksBySource=new Map(),rightsBySource=new Map();
 for(const r of rows.field_sources){if(!["record-reference-only","explicit-evidence-review-required"].includes(r[5]))continue;const k=json([...r.slice(0,4),r[4]]);if(!linksBySource.has(k))linksBySource.set(k,[]);linksBySource.get(k).push(r);}
 for(const r of rows.rights_records){if(r[1]!=="source")continue;if(!rightsBySource.has(r[2]))rightsBySource.set(r[2],[]);rightsBySource.get(r[2]).push(r);}
 for(const pick of selection){
  if(!candidateDataObject(pick,["proposalId","version"])||typeof pick.proposalId!=="string"||!Number.isSafeInteger(pick.version)||selected.has(pick.proposalId))fail("Invalid or duplicate proposal selection");
  selected.add(pick.proposalId);const p=byId.get(pick.proposalId);
  if(!p||p.version!==pick.version||p.base_revision!==revision)fail("Stale proposal revision");
  const d=p.change,e=p.evidence;
  if(p.state!=="approved"||!d||!e||roles.get(d.creator)!=="editor"||roles.get(e.reviewer)!=="reviewer"||roles.get(e.approver)!=="owner"||new Set([d.creator,e.reviewer,e.approver]).size!==3||p.reviewer_reference!==e.reviewer||!clean(e.reviewNote,500)||!clean(e.approvalNote,500)||e.rightsClearance!==false||e.publicationAuthorized!==false)fail("Independent offline review and approval required");
  const k=key(d.entityId,d.field),entry=original.get(k),entity=identities.get(d.entityId);
  if(!entry||!entity||!["title","episode"].includes(entity[1])||!fields.includes(d.field)||(["language","genres"].includes(d.field)&&entity[1]!=="title")||!valueOK(d.field,d.proposed)||!clean(d.reason,500))fail("Invalid candidate field");
  if(targets.has(k))fail("Conflicting candidate field");targets.add(k);
  const before=entry.r;
  if(!eq(d.previous,{presence:before[4],valueJSON:before[5]})||(before[4]==="present"&&before[5]===json(d.proposed)))fail("Stale field revision or no change");
  if(!Array.isArray(e.sourceIds)||e.sourceIds.length<1||e.sourceIds.length>5||new Set(e.sourceIds).size!==e.sourceIds.length)fail("Invalid candidate sources");
  const evidence=e.sourceIds.slice().sort().map(id=>{
   const source=sources.get(id),links=linksBySource.get(json([d.entityId,d.field,"editorial",0,id]))??[];
   if(!source||!links.length)fail("Source is not linked to exact field");
   const rights=[...(rightsBySource.get(id)??[])].sort((a,b)=>json(a)<json(b)?-1:json(a)>json(b)?1:0);
   if(rights.some(r=>r[8]!==0))fail("Unexpected rights clearance; separate policy review required");
   return {sourceId:id,url:source[1],sourceRightsState:source[6],baselineFieldLinks:clone(links),baselineRightsRecords:clone(rights),rightsStatus:rights.length?"not-cleared":"missing-rights-record",proposedValueVerified:false,commercialClearance:false};
  });
  // Only the candidate projection gets a new field value. Old evidence is not carried
  // forward as evidence for that value. The source/link tables remain baseline reference data.
  const after=[...before];after[4]="present";after[5]=json(d.proposed);after[6]=null;after[7]="unreviewed";after[8]="{}";
  projection.metadata_fields[entry.i]=after;
  diffs.push({entityId:d.entityId,field:d.field,proposalId:p.proposal_id,version:p.version,before:clone(before),after:clone(after),reason:d.reason,review:{editor:d.creator,reviewer:e.reviewer,owner:e.approver,reviewNote:e.reviewNote,approvalNote:e.approvalNote,identityAuthenticated:false},evidence,proposedValueVerified:false,commercialClearance:false});
 }
 diffs.sort((a,b)=>{const x=key(a.entityId,a.field),y=key(b.entityId,b.field);return x<y?-1:x>y?1:0;});
 // Reuse a table digest only after exact deep comparison with the freshly verified input.
 const tables=structuredClone(base.tables);
 for(const t of Object.keys(tables))if(t!=="metadata_fields"&&!isDeepStrictEqual(projection[t],rows[t]))fail("Unrelated table changed");
 tables.metadata_fields=tableIntegrity({metadata_fields:projection.metadata_fields}).tables.metadata_fields;
 const projected={tables,parity:hash(Object.fromEntries(Object.entries(tables).map(([t,r])=>[t,r.sha256])))};
 if(base.tables.metadata_fields.count!==projected.tables.metadata_fields.count)fail("Metadata row count changed");
 const manifest={format:"cineorder-offline-candidate-v1",purpose:"private-blocked-review-projection-not-importable",descriptor:clone(descriptor),audit:clone(audit),selection:diffs.map(d=>({proposalId:d.proposalId,version:d.version})),baseline:base,projected,diffSha256:hash(diffs),projectionSha256:hash(projection),validation:{status:"blocked",structuralChecksPassed:true,proposedValueVerified:false,commercialClearance:false,independentOfflineWorkflow:true,realIdentityVerified:false,publicationAuthorized:false},publicationAuthorized:false};
 return {manifest,seal:hash(manifest),diffs,projection};
}
// Require an external seal AND replay against the current trusted inputs; a self-rehashed
// candidate is not accepted. Rollback is a checked in-memory reconstruction, never a write.
export function verifyProjection(candidate,expectedSeal,inputs){
 if(!hex(expectedSeal)||candidate?.seal!==expectedSeal||hash(candidate.manifest)!==expectedSeal)fail("Candidate seal mismatch");
 const expected=projectCandidate(inputs);
 if(expected.seal!==expectedSeal||!isDeepStrictEqual(candidate,expected))fail("Candidate tampering or stale checkpoint");
 return expected;
}
export function rollbackProjection(candidate,expectedSeal,inputs){
 const checked=verifyProjection(candidate,expectedSeal,inputs),restored=checked.projection; // Freshly regenerated, not the caller's candidate.
 const positions=new Map(restored.metadata_fields.map((r,i)=>[rowKey(r),i]));
 for(const d of checked.diffs){const i=positions.get(key(d.entityId,d.field));if(!eq(restored.metadata_fields[i],d.after))fail("Rollback field mismatch");restored.metadata_fields[i]=clone(d.before);}
 if(!isDeepStrictEqual(restored,inputs.rows)||!eq(tableIntegrity(restored),checked.manifest.baseline))fail("Rollback parity mismatch");
 return {restored,parity:checked.manifest.baseline.parity,publicationAuthorized:false,writes:0};
}
