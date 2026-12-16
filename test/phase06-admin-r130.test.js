import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildReviewSnapshot,canonicalJSON,sha256} from "../scripts/catalogue-export.js";
import {createOfflineAdmin,dashboardText} from "../scripts/offline-admin.js";
import worker from "../src/worker.js";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
const r=read("PHASE06-C1-ADMIN-R130.json"),prior=read("PHASE06-B3-RECOVERY-R129.json");
const fixture=JSON.parse(readFileSync(new URL("../docs/PHASE06-PRIVATE-CATALOGUE-FIXTURE-R362.json",import.meta.url),"utf8")).candidate;
const snapshot=buildReviewSnapshot(fixture.sourceCommit);
test("R130 offline dashboard, role denial, metadata proposal, optimistic conflicts, independent approval and audit parity",()=>{
 const harness=createOfflineAdmin(snapshot,[{id:"editor-a",role:"editor"},{id:"editor-b",role:"editor"},{id:"reviewer-a",role:"reviewer"},{id:"owner-a",role:"owner"},{id:"audit-a",role:"auditor"}]);
 try{
 const {actors:a}=harness,e=a["editor-a"],other=a["editor-b"],review=a["reviewer-a"],owner=a["owner-a"],audit=a["audit-a"];
 const record=e.record("star-wars-1");
 const input={baseRevision:record.baseRevision,entityId:"star-wars-1",field:"summary",value:"Synthetic review proposal, not a catalogue fact.",sourceIds:[record.references[0].source_id],reason:"Offline validation fixture"};
 assert.match(dashboardText(audit.dashboard()),/Publication: disabled/);
 assert.throws(()=>owner.create(input),/Permission denied/);
 assert.throws(()=>audit.create(input),/Permission denied/);
 assert.throws(()=>e.create({...input,field:"id"}),/Field not editable/);
 assert.throws(()=>e.create({...input,baseRevision:"stale"}),/Stale base/);
 assert.throws(()=>e.create({...input,sourceIds:["unrelated"]}),/Evidence references/);
 assert.throws(()=>e.create({...input,value:"<script>"}),/Invalid summary/);
 assert.throws(()=>e.create({...input,field:"runtime",value:-1}),/Invalid runtime/);
 assert.throws(()=>e.create({...input,role:"owner"}),/Invalid request shape/);
 const p=e.create(input);
 assert.equal(p.state,"draft");assert.equal(p.version,1);
 assert.throws(()=>owner.approve(p.proposal_id,1,"Too early"),/Independent review/);
 assert.throws(()=>e.review(p.proposal_id,1,"No"),/Permission denied/);
 assert.throws(()=>other.amend(p.proposal_id,1,input),/draft creator/);
 const amended=e.amend(p.proposal_id,1,{...input,value:"Revised synthetic proposal."});
 assert.equal(amended.version,2);
 assert.throws(()=>review.review(p.proposal_id,1,"Stale"),/Revision conflict/);
 const checked=review.review(p.proposal_id,2,"Synthetic evidence review; not factual approval.");
 assert.equal(checked.state,"reviewed");
 assert.throws(()=>e.amend(p.proposal_id,3,input),/draft creator/);
 const accepted=owner.approve(p.proposal_id,3,"Offline proposal approval only");
 assert.equal(accepted.state,"approved");assert.equal(accepted.version,4);
 assert.equal(accepted.evidence.rightsClearance,false);assert.equal(accepted.evidence.publicationAuthorized,false);
 assert.throws(()=>owner.reject(p.proposal_id,4,"Terminal"),/Terminal proposal/);
 const q=e.create({...input,value:"Conflicting proposal"});
 review.review(q.proposal_id,1,"Synthetic review");
 assert.throws(()=>owner.approve(q.proposal_id,2,"Conflict"),/Conflicting approved/);
 owner.reject(q.proposal_id,2,"Conflicting proposal");
 const view=audit.dashboard();assert.deepEqual(view.counts,{draft:0,reviewed:0,approved:1,rejected:1});
 assert.equal(view.history.length,7);assert.equal(view.history[0].previous_hash,null);
 for(let i=1;i<4;i++)assert.equal(view.history[i].previous_hash,view.history[i-1].new_hash);
 assert.equal(view.history[4].previous_hash,null);
 for(let i=5;i<7;i++)assert.equal(view.history[i].previous_hash,view.history[i-1].new_hash);
 assert.deepEqual(e.record("star-wars-1"),record);
 const parity=harness.verifyBaseline();assert.equal(parity.originalCatalogueUnchanged,true);assert.equal(parity.parity,fixture.parity);
 assert.equal(view.publicationAuthorized,false);assert.equal(view.authActivated,false);
 console.log("R130 offline admin "+JSON.stringify({counts:view.counts,auditEvents:view.history.length,parity:parity.parity,originalCatalogueUnchanged:true,publicationAuthorized:false}));
 }finally{harness.close();}
 assert.throws(()=>harness.actors["editor-a"].dashboard(),/closed/);
});
test("R130 admin foundation is not reachable from the deployed Worker and prior gates remain open",async()=>{
 for(const path of ["/admin","/admin/dashboard","/api/admin","/api/admin/proposals"]){
  const url="https://staging.invalid"+path;
  assert.equal((await worker.fetch(new Request(url))).status,404);
  assert.equal((await worker.fetch(new Request(url,{method:"POST",headers:{"Cf-Access-Jwt-Assertion":"forged","X-Role":"owner"}}))).status,405);
 }
 assert.deepEqual(r.approval,prior.approval);assert.deepEqual(r.account,prior.account);assert.deepEqual(r.carryForward,prior.carryForward);assert.deepEqual(r.phase05,prior.phase05);
 assert.equal(r.auth.activated,false);assert.equal(r.auth.selected,false);assert.equal(r.admin.publicRoute,false);assert.equal(r.admin.publicationAuthorized,false);
 assert.equal(r.verifiedR129.compactedBytes,32100352);assert.equal(r.verifiedR129.rows,54005);
});
