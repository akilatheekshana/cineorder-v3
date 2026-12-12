import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {phase05Gates,phase05Acceptance} from "../src/phase05-acceptance.js";
import {phase04Acceptance} from "../src/phase04-acceptance.js";
import {local,titles} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
const r=JSON.parse(readFileSync(new URL("../docs/PHASE05-G3-HANDOFF-R124.json",import.meta.url),"utf8"));
test("R124 technical reconciliation keeps every acceptance and production gate open",()=>{
 assert.equal(r.verifiedR123.passed+r.verifiedR123.failed+r.verifiedR123.skipped,r.verifiedR123.tests);
 assert.equal(r.verifiedR123.failed,0);
 assert.equal(r.phase05.status,"partial");assert.equal(r.phase05.ownerApproved,false);assert.equal(r.phase05.productionAuthorized,false);assert.deepEqual(r.phase05.waivers,[]);
 assert.deepEqual(r.phase05.gates.map(g=>g.id),phase05Gates.map(g=>g.id));
 assert.ok(r.phase05.gates.every(g=>g.status!=="verified"&&g.open.length));
 assert.equal(phase05Acceptance().complete,false);assert.equal(phase04Acceptance().complete,false);
 for(const id of ["03-CAT-ORD","04-RIGHTS","05-QA","09-CAT06","12-13-OWN"])assert.ok(r.carryForward.some(g=>g.id===id&&g.open.length));
 assert.equal(r.phase06.status,"open");assert.equal(r.phase06.readiness,"research_and_local_design_only");
 for(const flag of ["providerSelected","provisioningAuthorized","freeQuotaVerified"])assert.equal(r.phase06[flag],false);
 assert.equal(r.phase06.ownerApprovalRequired,true);
 assert.equal(r.r124.productionChanges,false);assert.equal(r.r124.newPaidServices,false);
});
test("R124 pinned protected-file comparison and catalogue scope reconcile without claiming factual certification",()=>{
 const p=r.preservation;
 assert.equal(p.files.length,90);assert.equal(p.unchangedFiles,90);assert.equal(p.changedFiles,0);
 assert.equal(new Set(p.files.map(f=>f.path)).size,90);
 for(const f of p.files){assert.match(f.gitBlob,/^[0-9a-f]{40}$/);assert.equal(f.gitBlob,f.baselineBlob);}
 for(const path of ["src/catalogue.js","src/editorial.js","src/progress-source.js","src/watch-orders.js","src/approved-media-registry.js","cloudflare.config.ts","package.json"])assert.ok(p.files.some(f=>f.path===path));
 assert.equal(local.length,p.scope.localGuides);assert.equal(titles.length,p.scope.titles);assert.equal(episodes.length,p.scope.episodes);
 assert.equal(phase03Audit().counts.trackedMetadata.populated,p.scope.trackedMetadataPresent);
 assert.equal(p.scope.trackedMetadataTotal-p.scope.trackedMetadataPresent,6);
});
