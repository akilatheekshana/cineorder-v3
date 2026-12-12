import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdtempSync,mkdirSync,rmSync,lstatSync,readFileSync,writeFileSync,chmodSync,linkSync,unlinkSync,symlinkSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {writeReceipt,verifyReceipt} from "../scripts/offline-candidate-receipt.js";
import {canonicalCandidateJSON as json,candidateDigest,tableIntegrity,projectCandidate,verifyProjection,rollbackProjection} from "../scripts/catalogue-candidate-core.js";
const hash=v=>createHash("sha256").update(json(v)).digest("hex");
function fixture(){
 const principals=[{id:"editor",role:"editor"},{id:"owner",role:"owner"},{id:"reviewer",role:"reviewer"}],manifest="a".repeat(64),base="review:"+manifest;
 const descriptor={format:"cineorder-private-workspace-v1",manifest,sourceCommit:"b".repeat(40),principalsHash:hash(principals),publicationAuthorized:false};
 const rows={catalogue_entities:[["t","title","g","g","guide"]],catalogue_revisions:[[base]],metadata_fields:[["t","summary","editorial",0,"present",'"old"',null,"record-reference-only",'{"old":true}'],["t","runtime","editorial",0,"present","90",null,"record-reference-only","{}"]],sources:[["s","https://example.invalid/",null,null,"unreviewed",null,"reference-only","{}"]],field_sources:[["t","summary","editorial",0,"s","record-reference-only",0,null,null,"{}"],["t","runtime","editorial",0,"s","explicit-evidence-review-required",0,null,null,"{}"]],rights_records:[["r","source","s","reference",null,null,"unreviewed",null,0,"[]","{}"]],review_queue:[],audit_events:[],orders:[["t"]]};
 const proposal=(id,field,value,old)=>({proposal_id:id,base_revision:base,state:"approved",version:3,reviewer_reference:"reviewer",change:{entityId:"t",field,creator:"editor",reason:"Synthetic fixture",previous:{presence:"present",valueJSON:old},proposed:value},evidence:{sourceIds:["s"],reviewer:"reviewer",approver:"owner",reviewNote:"Synthetic review",approvalNote:"Synthetic approval",rightsClearance:false,publicationAuthorized:false}});
 const proposals=[proposal("p1","summary","new",'"old"'),proposal("p2","runtime",95,"90")];
 return {rows,descriptor,principals,proposals,selection:[{proposalId:"p1",version:3},{proposalId:"p2",version:3}],audit:{tip:"c".repeat(64),baseline:tableIntegrity(rows).parity,publicationAuthorized:false,events:6,proposals:2}};
}
test("R132 deterministic candidate, exact diff, blocked rights and zero-write rollback",()=>{
 const f=fixture(),before=json(f.rows),c=projectCandidate(f);
 assert.equal(c.manifest.validation.status,"blocked");assert.equal(c.manifest.validation.commercialClearance,false);assert.equal(c.manifest.publicationAuthorized,false);
 assert.equal(c.diffs[1].before[5],'"old"');assert.equal(c.diffs[1].after[5],'"new"');assert.equal(c.diffs[1].after[7],"unreviewed");assert.equal(c.diffs[1].after[8],"{}");
 assert.deepEqual(c.projection.catalogue_entities,f.rows.catalogue_entities);assert.deepEqual(c.projection.field_sources,f.rows.field_sources);
 assert.equal(c.diffs[0].evidence[0].rightsStatus,"not-cleared");assert.equal(c.diffs[0].evidence[0].proposedValueVerified,false);
 assert.equal(projectCandidate({...f,selection:[...f.selection].reverse()}).seal,c.seal);
 assert.deepEqual(verifyProjection(c,c.seal,f),c);const restored=rollbackProjection(c,c.seal,f);assert.deepEqual(restored.restored,f.rows);assert.equal(restored.writes,0);assert.equal(json(f.rows),before);
});
test("R132 rejects stale selection, baseline and conflicting fields",()=>{
 let f=fixture();f.selection[0].version=2;assert.throws(()=>projectCandidate(f),/Stale proposal/);
 f=fixture();f.proposals[0].change.previous.valueJSON='"stale"';assert.throws(()=>projectCandidate(f),/Stale field/);
 f=fixture();f.proposals[1].change=structuredClone(f.proposals[0].change);assert.throws(()=>projectCandidate(f),/Conflicting/);
 f=fixture();f.rows.orders.push(["bad"]);assert.throws(()=>projectCandidate(f),/Baseline parity/);
 f=fixture();f.selection.push(f.selection[0]);assert.throws(()=>projectCandidate(f),/duplicate/);
});
test("R132 rejects non-independent decisions, wrong-field sources, invalid values and rights escalation",()=>{
 let f=fixture();f.proposals[0].state="draft";assert.throws(()=>projectCandidate(f),/Independent/);
 f=fixture();f.proposals[0].evidence.approver="reviewer";assert.throws(()=>projectCandidate(f),/Independent/);
 f=fixture();f.proposals[0].evidence.rightsClearance=true;assert.throws(()=>projectCandidate(f),/Independent/);
 f=fixture();f.rows.field_sources.shift();f.audit.baseline=tableIntegrity(f.rows).parity;assert.throws(()=>projectCandidate(f),/exact field/);
 f=fixture();f.proposals[1].change.proposed=-5;assert.throws(()=>projectCandidate(f),/Invalid candidate field/);
 f=fixture();f.rows.rights_records[0][8]=1;f.audit.baseline=tableIntegrity(f.rows).parity;assert.throws(()=>projectCandidate(f),/Unexpected rights/);
 f=fixture();f.rows.rights_records=[];f.audit.baseline=tableIntegrity(f.rows).parity;assert.equal(projectCandidate(f).diffs[0].evidence[0].rightsStatus,"missing-rights-record");
});
test("R132 rejects tampering including coherently resealed content and stale audit tip",()=>{
 const f=fixture(),c=projectCandidate(f);assert.throws(()=>verifyProjection(c,"0".repeat(64),f),/seal/);
 let bad=structuredClone(c);bad.projection.metadata_fields[0][5]='"forged"';assert.throws(()=>verifyProjection(bad,c.seal,f),/tampering/);
 bad=structuredClone(c);bad.manifest.validation.commercialClearance=true;bad.seal=hash(bad.manifest);assert.throws(()=>verifyProjection(bad,bad.seal,f),/tampering/);
 const stale={...f,audit:{...f.audit,tip:"d".repeat(64)}};assert.throws(()=>rollbackProjection(c,c.seal,stale),/stale checkpoint/);
});

test("R133 incremental digests preserve canonical bytes including Unicode and chunk boundaries",()=>{
 const v={z:["x".repeat(65535)+"😀","\ud800",null,1],a:{c:true,b:"é"}};
 assert.equal(candidateDigest(v),hash(v));assert.throws(()=>candidateDigest([,]),/Sparse/);assert.throws(()=>candidateDigest({bad:NaN}),/Non-JSON/);
 const f=fixture();assert.equal(projectCandidate(f).manifest.projectionSha256,hash(projectCandidate(f).projection));
});
test("R133 private compact receipt: no overwrite, replay, tampering and stale seal",{skip:process.platform==="win32"},()=>{
 const root=mkdtempSync(join(tmpdir(),"cine-r133-")),dir=join(root,"receipt");
 try{
  const f=fixture(),c=projectCandidate(f),saved=writeReceipt(dir,c,c.seal),file=join(dir,"receipt.json");
  assert.equal(saved.publicationAuthorized,false);assert.equal(lstatSync(file).mode&0o777,0o600);assert.equal(lstatSync(dir).mode&0o777,0o700);
  const raw=readFileSync(file);assert.equal(Object.hasOwn(JSON.parse(raw),"projection"),false);assert.equal(verifyReceipt(dir,c,c.seal).bytes,raw.length);
  assert.throws(()=>writeReceipt(dir,c,c.seal),/EEXIST/);assert.deepEqual(readFileSync(file),raw);
  const bad=JSON.parse(raw);bad.diffs[0].after[5]='999';writeFileSync(file,JSON.stringify(bad));assert.throws(()=>verifyReceipt(dir,c,c.seal),/tampering/);writeFileSync(file,raw);
  const stale=projectCandidate({...f,audit:{...f.audit,tip:"d".repeat(64)}});assert.throws(()=>verifyReceipt(dir,stale,c.seal),/external seal/);
  chmodSync(file,0o644);assert.throws(()=>verifyReceipt(dir,c,c.seal),/Unsafe/);chmodSync(file,0o600);
  linkSync(file,join(root,"hardlink"));assert.throws(()=>verifyReceipt(dir,c,c.seal),/Unsafe/);unlinkSync(join(root,"hardlink"));
  symlinkSync(dir,join(root,"linked-dir"));assert.throws(()=>verifyReceipt(join(root,"linked-dir"),c,c.seal),/Unsafe|Symlink/);
  unlinkSync(file);symlinkSync(join(root,"missing"),file);assert.throws(()=>verifyReceipt(dir,c,c.seal));
  assert.throws(()=>writeReceipt(fileURLToPath(new URL("../forbidden-receipt",import.meta.url)),c,c.seal),/outside repository/);
 }finally{rmSync(root,{recursive:true,force:true});}
});

test("R134 receipt refuses non-private parent and unsafe ancestor",{skip:process.platform==="win32"},()=>{
 const root=mkdtempSync(join(tmpdir(),"cine-r134-parent-"));
 try{
  const c=projectCandidate(fixture()),shared=join(root,"shared"),child=join(shared,"private");
  mkdirSync(shared,{mode:0o700});chmodSync(shared,0o777);mkdirSync(child,{mode:0o700});
  assert.throws(()=>writeReceipt(join(shared,"receipt"),c,c.seal),/Private storage parent/);
  assert.throws(()=>writeReceipt(join(child,"receipt"),c,c.seal),/Unsafe storage ancestor/);
  chmodSync(shared,0o700);const dir=join(child,"receipt");writeReceipt(dir,c,c.seal);assert.ok(verifyReceipt(dir,c,c.seal).bytes>0);
  chmodSync(shared,0o777);assert.throws(()=>verifyReceipt(dir,c,c.seal),/Unsafe storage ancestor/);
 }finally{rmSync(root,{recursive:true,force:true});}
});

test("R136 reused digests match full recomputation; rollback results remain detached",()=>{
 const f=fixture(),c=projectCandidate(f),saved=json(c),baseline=json(f.rows);
 assert.deepEqual(c.manifest.projected,tableIntegrity(c.projection));
 assert.deepEqual(c.manifest.baseline,tableIntegrity(f.rows));
 const r=rollbackProjection(c,c.seal,f);r.restored.orders[0][0]="mutated";r.restored.metadata_fields[0][5]='"mutated"';
 assert.equal(json(c),saved);assert.equal(json(f.rows),baseline);
 const copy=verifyProjection(c,c.seal,f);copy.projection.orders[0][0]="changed";assert.equal(json(c),saved);assert.equal(json(f.rows),baseline);
 c.projection.orders[0][0]="forged";assert.throws(()=>rollbackProjection(c,c.seal,f),/tampering/);
});
