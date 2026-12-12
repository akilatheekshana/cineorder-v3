import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
const r=read("PHASE06-A2-ADR-R126.json"),prior=read("PHASE06-A1-ARCHITECTURE-R125.json");
test("R126 architecture decision never substitutes analytics or owner design approval for provisioning evidence",()=>{
 assert.deepEqual(r.carryForward,prior.carryForward);
 assert.deepEqual(r.phase05,prior.phase05);
 assert.deepEqual(r.baseline.scope,prior.scope);
 for(const flag of ["architectureApproved","providerSelected","provisioningAuthorized","productionAuthorized","paidAuthorized"])assert.equal(r.approval[flag],false);
 for(const flag of ["actualPlanVerified","actualRemainingQuotaVerified","d1InventoryVerified","billedBuildMinutesVerified"])assert.equal(r.account[flag],false);
 assert.equal(r.account.analyticsRetrieved,true);assert.equal(r.decision.status,"proposed_awaiting_owner");
 assert.deepEqual(r.approval.waivers,[]);assert.equal(r.schema.status,"specification_only");
 const e=id=>r.accountEvidence.find(x=>x.id===id);
 assert.equal(e("subscriptions").http,403);assert.equal(e("d1-list").http,401);assert.equal(e("staging-settings").value.bindings,0);
 assert.deepEqual(e("graphql-d1").value.groups,[]);assert.match(e("graphql-d1").conclusion,/cannot establish/);
 const a=e("graphql-workers").value;
 assert.equal(a.conditionalLastCompleteRemaining,a.freeRequestLimit-a.completeDays.at(-1).requests);
 assert.equal(a.conditionalPartialRemaining,a.freeRequestLimit-a.partialDay.requests);
 const b=e("build-history").value;assert.equal(b.unique,162);assert.match(e("build-history").conclusion,/not billed minutes/);
 assert.equal(r.baseline.verifiedR125.tests,r.baseline.verifiedR125.passed+r.baseline.verifiedR125.failed+r.baseline.verifiedR125.skipped);
});
test("R126 local migration specification preserves identity, provenance, rights and progress with conservative budget gates",()=>{
 const names=r.schema.tables.map(t=>t.name);assert.equal(new Set(names).size,names.length);
 for(const name of ["catalogue_entities","guides","titles","episodes","order_sets","order_items","metadata_fields","sources","field_sources","rights_records","release_announcements","catalogue_revisions","review_queue","audit_events"])assert.ok(names.includes(name));
 for(const id of ["baseline","schema","export","import","parity","quota","rollback","negative","progress"])assert.ok(r.schema.migrationChecks.some(x=>x.id===id&&x.check.length>10));
 assert.match(r.schema.migrationChecks.find(x=>x.id==="progress").check,/cine-progress-v1/);
 assert.equal(r.guardrails.status,"proposed_not_implemented");
 for(const g of r.guardrails.guards){assert.equal(g.warning,g.limit*.6);assert.equal(g.pause,g.limit*.8);}
 assert.ok(r.approval.preProvisionChecklist.length>=5);assert.ok(r.sources.every(x=>x.url.startsWith("https://developers.cloudflare.com/")&&x.checked==="2026-12-12"));
});
