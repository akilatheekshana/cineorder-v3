import test from "node:test";
import assert from "node:assert/strict";
import {rmSync,readFileSync,writeFileSync,existsSync} from "node:fs";
import {privateTestRoot} from "./helpers/private-test-root.js";
import {join} from "node:path";
import {DatabaseSync} from "node:sqlite";
import {buildReviewSnapshot} from "../scripts/catalogue-export.js";
import {createOfflineAdmin,restoreOfflineAdmin} from "../scripts/offline-admin.js";
import {renderPrivateDashboard} from "../scripts/offline-admin-dashboard.js";
import worker from "../src/worker.js";
const r=JSON.parse(readFileSync(new URL("../docs/PHASE06-C2-WORKSPACE-R131.json",import.meta.url),"utf8"));
const prior=JSON.parse(readFileSync(new URL("../docs/PHASE06-C1-ADMIN-R130.json",import.meta.url),"utf8"));
const fixture=JSON.parse(readFileSync(new URL("../docs/PHASE06-PRIVATE-CATALOGUE-FIXTURE-R362.json",import.meta.url),"utf8")).candidate;
const snapshot=buildReviewSnapshot(fixture.sourceCommit);
const principals=[{id:"editor-a",role:"editor"},{id:"reviewer-a",role:"reviewer"},{id:"owner-a",role:"owner"},{id:"audit-a",role:"auditor"}];
test("R131 persistent private workspace, expanded validation, audit replay and sealed restore",{skip:process.platform==="win32"?"Positive persistence requires POSIX; Windows rejection tested separately":false},()=>{
 const dir=privateTestRoot("cine-r131-"),path=join(dir,"workspace"),backup=join(dir,"backup"),restored=join(dir,"restored");let h;
 try{
 h=createOfflineAdmin(snapshot,principals,{path,create:true});
 const e=h.actors["editor-a"],record=e.record("star-wars-1");
 const input={baseRevision:record.baseRevision,entityId:"star-wars-1",field:"date",value:"2026-02-30",sourceIds:[record.references[0].source_id],reason:"Synthetic test only"};
 assert.throws(()=>e.create(input),/Invalid exact date/);
 assert.throws(()=>e.create({...input,field:"genres",value:["Drama","drama"]}),/Invalid genres/);
 assert.throws(()=>e.create({...input,field:"language",value:"<b>"}),/Invalid language/);
 assert.throws(()=>createOfflineAdmin(snapshot,principals,{path,create:false}),/EEXIST/);
 const p=e.create({...input,value:"2026-02-28"});
 const checked=h.actors["reviewer-a"].review(p.proposal_id,1,"Independent synthetic review");
 h.actors["owner-a"].approve(p.proposal_id,checked.version,"Offline approval only");
 const anchor=h.verifyBaseline();assert.equal(anchor.parity,fixture.parity);assert.equal(anchor.audit.events,3);
 const b=h.backup(backup);h.close();h=null;
 assert.throws(()=>createOfflineAdmin(snapshot,[{id:"editor-a",role:"owner"}],{path,create:false}),/principal mismatch/);
 h=createOfflineAdmin(snapshot,principals,{path,create:false});assert.deepEqual(h.verifyHistory(),anchor.audit);
 const model=h.actors["audit-a"].dashboard();
 const html=renderPrivateDashboard(model);assert.match(html,/Private review workspace/);assert.match(html,/Publication disabled/);assert.doesNotMatch(html,/<script|<form|<iframe|https?:\/\//i);
 assert.match(renderPrivateDashboard({...model,proposals:[{change:{entityId:"<img>",field:"summary",reason:"<script>"},state:"draft",version:1}]}),/&lt;script&gt;/);
 h.close();h=null;
 assert.throws(()=>restoreOfflineAdmin(snapshot,principals,backup,restored,"0".repeat(64)),/seal/);assert.equal(existsSync(restored),false);
 h=restoreOfflineAdmin(snapshot,principals,backup,restored,b.seal);assert.deepEqual(h.verifyHistory(),anchor.audit);assert.equal(h.verifyBaseline().parity,anchor.parity);h.close();h=null;
 const backupFile=join(backup,"catalogue.sqlite"),bytes=readFileSync(backupFile);bytes[100]^=1;writeFileSync(backupFile,bytes);
 assert.throws(()=>restoreOfflineAdmin(snapshot,principals,backup,join(dir,"bad"),b.seal),/checksum/);
 const db=new DatabaseSync(join(path,"catalogue.sqlite"));try{db.exec("UPDATE review_queue SET version=99");}finally{db.close();}
 assert.throws(()=>createOfflineAdmin(snapshot,principals,{path,create:false}),/Audit queue mismatch/);
 console.log("R131 persistent workspace "+JSON.stringify({events:anchor.audit.events,proposals:anchor.audit.proposals,parity:anchor.parity,backupBytes:b.manifest.bytes,restored:true,corruptBackupRejected:true,tamperedQueueRejected:true}));
 }finally{h?.close();rmSync(dir,{recursive:true,force:true});}
});
test("R131 offline scope, no single-owner waiver or public admin access",async()=>{
 assert.deepEqual(r.approval,prior.approval);assert.deepEqual(r.account,prior.account);assert.deepEqual(r.carryForward,prior.carryForward);assert.deepEqual(r.phase05,prior.phase05);
 assert.equal(r.singleOwner.approved,false);assert.equal(r.auth.activated,false);assert.equal(r.productionChanges,false);
 for(const path of ["/admin","/admin/dashboard","/api/admin/proposals"]){
  assert.equal((await worker.fetch(new Request("https://staging.invalid"+path))).status,404);
  assert.equal((await worker.fetch(new Request("https://staging.invalid"+path,{method:"POST"}))).status,405);
 }
});
