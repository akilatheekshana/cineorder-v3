import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
const r=read("PHASE06-A1-ARCHITECTURE-R125.json"),prior=read("PHASE05-G3-HANDOFF-R124.json");
test("R125 research preserves every prior gate and does not authorize provisioning",()=>{
 assert.deepEqual(r.carryForward,prior.carryForward);assert.deepEqual(r.phase05,prior.phase05);assert.deepEqual(r.scope,prior.preservation.scope);
 for(const k of ["ownerApproved","providerSelected","provisioningAuthorized","productionAuthorized"])assert.equal(r.approval[k],false);
 assert.deepEqual(r.approval.waivers,[]);assert.equal(r.baseline.actualPlanVerified,false);assert.equal(r.baseline.actualRemainingQuotaVerified,false);
 assert.equal(r.verifiedR124.passed+r.verifiedR124.failed+r.verifiedR124.skipped,r.verifiedR124.tests);assert.equal(r.verifiedR124.failed,0);
});
test("R125 matrix and illustrative cost arithmetic are reproducible and unsupported providers are not selected",()=>{
 const weights=Object.values(r.decision.weights);assert.equal(weights.reduce((a,b)=>a+b,0),100);
 for(const m of r.decision.matrix){assert.ok(m.ratings.every(n=>n>=1&&n<=5));assert.equal(m.score,m.ratings.reduce((s,n,i)=>s+n*weights[i]/5,0));}
 assert.equal(r.decision.matrix[0].id,r.decision.recommendation);assert.equal(r.decision.status,"proposed_not_approved");
 for(const s of r.models.scenarios){assert.equal(s.workerRequestsIf3PerView,s.pageviews*3);assert.equal(s.rowsReadIf20PerView,s.pageviews*20);assert.equal(s.rowsReadIf1238PerView,s.pageviews*1238);assert.equal(s.monthlyEgressGBIf25KBPerView,s.pageviews*30*25000/1e9);}
 assert.equal(r.sources.find(s=>s.id==="Neon-price").retrieved,"unavailable");assert.ok(r.sources.every(s=>s.url.startsWith("https://")&&s.checked));
});
