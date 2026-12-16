import test from "node:test";
import assert from "node:assert/strict";
import {rmSync,readFileSync,writeFileSync,existsSync} from "node:fs";
import {privateTestRoot} from "./helpers/private-test-root.js";
import {join} from "node:path";
import {performance} from "node:perf_hooks";
import {buildReviewSnapshot,canonicalJSON} from "../scripts/catalogue-export.js";
import {normalizeSnapshot} from "../scripts/catalogue-import.js";
import {createOfflineAdmin} from "../scripts/offline-admin.js";
import {workspaceDescriptor} from "../scripts/offline-workspace-files.js";
import {canonicalCandidateJSON,candidateDigest} from "../scripts/catalogue-candidate-core.js";
import {buildOfflineCandidate,verifyOfflineCandidate,rollbackOfflineCandidate,saveOfflineCandidateReceipt,verifyOfflineCandidateReceipt} from "../scripts/offline-catalogue-candidate.js";
const prior=JSON.parse(readFileSync(new URL("../docs/PHASE06-C2-WORKSPACE-R131.json",import.meta.url),"utf8"));
const fixture=JSON.parse(readFileSync(new URL("../docs/PHASE06-PRIVATE-CATALOGUE-FIXTURE-R361.json",import.meta.url),"utf8")).candidate;
const principals=[{id:"editor-a",role:"editor"},{id:"reviewer-a",role:"reviewer"},{id:"owner-a",role:"owner"},{id:"audit-a",role:"auditor"}];
test("R132 real persistent workspace candidate and rollback preserve catalogue parity and identities",{skip:process.platform==="win32"?"Positive persistence requires POSIX; Windows rejection tested separately":false},()=>{
 const snapshot=buildReviewSnapshot(fixture.sourceCommit),rows=normalizeSnapshot(snapshot);
 assert.equal(canonicalCandidateJSON(rows),canonicalJSON(rows));
 const linked=rows.field_sources.find(r=>r[1]==="summary"&&r[2]==="editorial"&&r[3]===0&&rows.catalogue_entities.some(e=>e[0]===r[0]&&["title","episode"].includes(e[1])));
 assert.ok(linked,"Expected a field-specific reference");
 const dir=privateTestRoot("cine-r132-"),path=join(dir,"workspace");let h;
 try{
  h=createOfflineAdmin(snapshot,principals,{path,create:true});
  const editor=h.actors["editor-a"],record=editor.record(linked[0]);
  const proposal=editor.create({baseRevision:record.baseRevision,entityId:linked[0],field:"summary",value:"Synthetic R132 regression, never a catalogue fact.",sourceIds:[linked[4]],reason:"Offline fixture only"});
  h.actors["reviewer-a"].review(proposal.proposal_id,1,"Synthetic independent review");
  h.actors["owner-a"].approve(proposal.proposal_id,2,"Synthetic offline approval only");
  const anchor=h.verifyBaseline(),checkpoint={descriptor:workspaceDescriptor(snapshot,principals),audit:anchor.audit},selection=[{proposalId:proposal.proposal_id,version:3}];
  assert.throws(()=>h.candidateInputs("editor-a",anchor.audit),/Separate offline auditor/);
  const detached=h.candidateInputs("audit-a",anchor.audit);detached.rows.catalogue_entities[0][0]="mutated";detached.proposals[0].state="draft";detached.principals[0].role="owner";
  assert.deepEqual(h.verifyBaseline(),anchor);assert.equal(h.actors["audit-a"].dashboard().proposals[0].state,"approved");
  h.close();h=null;
  const before=readFileSync(join(path,"catalogue.sqlite"));
  const c=buildOfflineCandidate(snapshot,principals,path,checkpoint,selection);
  assert.equal(c.manifest.baseline.parity,fixture.parity);assert.equal(c.manifest.validation.status,"blocked");
  assert.equal(c.diffs.length,1);assert.equal(c.diffs[0].entityId,linked[0]);assert.equal(c.diffs[0].evidence[0].sourceId,linked[4]);
  assert.equal(c.manifest.baseline.tables.catalogue_entities.sha256,c.manifest.projected.tables.catalogue_entities.sha256);
  assert.equal(c.manifest.baseline.tables.order_items.sha256,c.manifest.projected.tables.order_items.sha256);
  assert.equal(verifyOfflineCandidate(snapshot,principals,path,checkpoint,selection,c,c.seal).seal,c.seal);
  const restored=rollbackOfflineCandidate(snapshot,principals,path,checkpoint,selection,c,c.seal);
  assert.equal(restored.parity,anchor.parity);assert.deepEqual(restored.restored,rows);assert.equal(restored.writes,0);
  assert.deepEqual(readFileSync(join(path,"catalogue.sqlite")),before);
  assert.throws(()=>buildOfflineCandidate(snapshot,principals,path,{...checkpoint,audit:{...checkpoint.audit,tip:"0".repeat(64)}},selection),/External audit checkpoint/);
  h=createOfflineAdmin(snapshot,principals,{path,create:false});assert.deepEqual(h.verifyBaseline(),anchor);h.close();h=null;
 }finally{h?.close();rmSync(dir,{recursive:true,force:true});}
});

// Real catalogue, synthetic changes only; deliberately exercise the maximum selection.
test("R134 real 50-proposal candidate batch, private receipts and deterministic rollback",{skip:process.platform==="win32"},()=>{
 const begin=performance.now(),snapshot=buildReviewSnapshot(fixture.sourceCommit),rows=normalizeSnapshot(snapshot);
 const byId=new Map(rows.catalogue_entities.map(r=>[r[0],r[1]])),links=new Map();
 for(const r of rows.field_sources){
  if(r[1]!=="summary"||r[2]!=="editorial"||r[3]!==0||!["title","episode"].includes(byId.get(r[0]))||!["record-reference-only","explicit-evidence-review-required"].includes(r[5]))continue;
  if(!links.has(r[0]))links.set(r[0],new Set());links.get(r[0]).add(r[4]);
 }
 const targets=[...links].sort((a,b)=>b[1].size-a[1].size||(a[0]<b[0]?-1:a[0]>b[0]?1:0)).slice(0,50);
 assert.equal(targets.length,50);
 const dir=privateTestRoot("cine-r134-"),path=join(dir,"workspace"),receipt=join(dir,"receipt"),selection=[],timings={};let h;
 const measure=(label,fn)=>{const t=performance.now(),value=fn();timings[label]=Math.round(performance.now()-t);return value;};
 try{
  h=createOfflineAdmin(snapshot,principals,{path,create:true});
  const editor=h.actors["editor-a"],reviewer=h.actors["reviewer-a"],owner=h.actors["owner-a"];
  for(const [entityId,ids] of targets){
   const record=editor.record(entityId),prefix="Synthetic R134 benchmark only; ";
   const proposal=editor.create({baseRevision:record.baseRevision,entityId,field:"summary",value:prefix+"x".repeat(2000-prefix.length),sourceIds:[...ids].sort().slice(0,5),reason:"Offline max-batch fixture"});
   reviewer.review(proposal.proposal_id,1,"Synthetic independent review");owner.approve(proposal.proposal_id,2,"Synthetic approval only");
   selection.push({proposalId:proposal.proposal_id,version:3});
  }
  const anchor=h.verifyBaseline(),checkpoint={descriptor:workspaceDescriptor(snapshot,principals),audit:anchor.audit};assert.equal(anchor.audit.events,150);
  h.close();h=null;
  const bytes=readFileSync(join(path,"catalogue.sqlite")),c=measure("build",()=>buildOfflineCandidate(snapshot,principals,path,checkpoint,selection));
  assert.equal(c.diffs.length,50);assert.equal(c.manifest.baseline.parity,fixture.parity);assert.equal(c.manifest.validation.status,"blocked");
  assert.ok(c.diffs.every(d=>d.after[7]==="unreviewed"&&d.commercialClearance===false&&d.proposedValueVerified===false&&d.review.identityAuthenticated===false&&d.evidence.every(e=>e.commercialClearance===false)));
  assert.equal(c.manifest.projected.tables.catalogue_entities.sha256,c.manifest.baseline.tables.catalogue_entities.sha256);
  for(const t of Object.keys(c.manifest.baseline.tables))if(t!=="metadata_fields")assert.deepEqual(c.manifest.projected.tables[t],c.manifest.baseline.tables[t]);
  assert.equal(measure("verifyReversed",()=>verifyOfflineCandidate(snapshot,principals,path,checkpoint,[...selection].reverse(),c,c.seal)).seal,c.seal);
  const saved=measure("saveReceipt",()=>saveOfflineCandidateReceipt(snapshot,principals,path,checkpoint,selection,receipt,c.seal));
  assert.equal(measure("verifyReceipt",()=>verifyOfflineCandidateReceipt(snapshot,principals,path,checkpoint,selection,receipt,c.seal)).bytes,saved.bytes);
  const receiptPath=join(receipt,"receipt.json"),original=readFileSync(receiptPath);assert.equal(Object.hasOwn(JSON.parse(original),"projection"),false);
  const altered=JSON.parse(original);altered.diffs[0].after[5]='"tampered"';writeFileSync(receiptPath,JSON.stringify(altered));
  assert.throws(()=>verifyOfflineCandidateReceipt(snapshot,principals,path,checkpoint,selection,receipt,c.seal),/tampering/);writeFileSync(receiptPath,original);
  const restored=measure("rollback",()=>rollbackOfflineCandidate(snapshot,principals,path,checkpoint,selection,c,c.seal));
  assert.equal(restored.parity,anchor.parity);assert.deepEqual(restored.restored,rows);assert.equal(restored.writes,0);assert.deepEqual(readFileSync(join(path,"catalogue.sqlite")),bytes);
  assert.throws(()=>buildOfflineCandidate(snapshot,principals,path,checkpoint,[...selection,selection[0]]),/selection/);
  assert.throws(()=>saveOfflineCandidateReceipt(snapshot,principals,path,checkpoint,selection,join(dir,"bad-seal"),"0".repeat(64)),/seal/);assert.equal(existsSync(join(dir,"bad-seal")),false);
  h=createOfflineAdmin(snapshot,principals,{path,create:false});assert.deepEqual(h.verifyBaseline(),anchor);h.close();h=null;
  console.log("R134 real batch "+JSON.stringify({rows:Object.values(rows).reduce((n,r)=>n+r.length,0),proposals:50,sourceLinks:c.diffs.reduce((n,d)=>n+d.evidence.length,0),receiptBytes:saved.bytes,workspaceBytes:bytes.length,parity:restored.parity,seal:c.seal,projectionHash:candidateDigest(c.projection),timingsMs:timings,totalMs:Math.round(performance.now()-begin),maxRssKiB:process.resourceUsage().maxRSS,publicationAuthorized:false}));
 }finally{h?.close();rmSync(dir,{recursive:true,force:true});}
});
