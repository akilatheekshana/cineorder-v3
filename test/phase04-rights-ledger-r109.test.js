import test from "node:test";
import assert from "node:assert/strict";
import {canonicalRightsLedger,providerRightsLedger,rightsLedgerSummary} from "../src/commercial-rights-ledger.js";
import {details,episodes,episodeFacts} from "../src/editorial.js";
import {phase04Gates,phase04Acceptance} from "../src/phase04-acceptance.js";
import {bundleModuleAudit} from "../scripts/bundle-rights-audit.js";
import {renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R109 rights ledger accounts for all canonical URLs and refuses to infer field clearance",()=>{
 const p=providerRightsLedger(),rows=canonicalRightsLedger({details,episodes,episodeFacts}),a=rightsLedgerSummary(rows);
 assert.equal(p.length,29);assert.equal(a.total,2081);assert.equal(a.unreviewed,136);assert.equal(a.commerciallyCleared,0);assert.ok(a.withCheckedTerms>0);
 assert.equal(new Set(rows.map(r=>r.url)).size,rows.length);
 assert.ok(rows.every(r=>r.fieldRightsVerified===false&&r.commercialClearance===false&&r.caching&&r.redistribution&&r.attribution&&r.decision));
 assert.ok(rows.filter(r=>r.policyStatus==="unreviewed").every(r=>r.termsChecked===null&&r.rightsHolder===null));
 assert.equal(p.find(x=>x.id==="tvmaze").termsChecked,"2026-12-12");assert.equal(p.find(x=>x.id==="imdb").termsChecked,null);
 assert.match(renderRoute("/about.html").html,/2081 canonical URLs have explicit rights-ledger records/);
 assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
 console.log("R109 commercial rights ledger",JSON.stringify(a));
});
test("R109 acceptance requires explicit owner evidence and never grants production authorization",()=>{
 const verified=phase04Gates.map(g=>({...g,status:"verified",evidence:"test fixture"}));
 assert.equal(phase04Acceptance(verified).complete,false);
 assert.equal(phase04Acceptance(verified,{accepted:true,reference:""}).complete,false);
 assert.equal(phase04Acceptance(phase04Gates,{accepted:true,reference:"test fixture"}).complete,false);
 const x=phase04Acceptance(verified,{accepted:true,reference:"test fixture"});assert.equal(x.complete,true);assert.equal(x.productionAuthorized,false);
});
test("R109 emitted graph accounts for relative node_modules and unclassified virtual modules",()=>{
 const a=bundleModuleAudit({"index.js":{type:"chunk",code:"x",modules:{"src/worker.js":{},"node_modules/foo/index.js":{},"\u0000virtual:injected":{}},imports:[]}});
 assert.equal(a.moduleCount,3);assert.equal(a.projectModuleCount,1);assert.equal(a.dependencyModuleCount,1);assert.equal(a.packages[0].name,"foo");assert.equal(a.unknown.length,1);
});
