import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {canonicalJSON,sha256,identityIndex,buildReviewSnapshot,verifyReviewSnapshot} from "../scripts/catalogue-export.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const sql=read("database/migrations/001-catalogue.sql");
const r=JSON.parse(read("docs/PHASE06-B1-SCHEMA-R127.json")),prior=JSON.parse(read("docs/PHASE06-A2-ADR-R126.json"));
function fixture(){
 const db=new DatabaseSync(":memory:");db.exec(sql);
 db.exec("INSERT INTO catalogue_entities VALUES('avatar','guide','avatar',NULL,NULL); INSERT INTO guides(id,name,original_payload_json) VALUES('avatar','Avatar','{}'); INSERT INTO catalogue_entities VALUES('avatar-1','title','avatar','avatar','guide'); INSERT INTO titles(id,guide_id,kind,title,original_payload_json) VALUES('avatar-1','avatar','Film','Avatar','{}'); INSERT INTO catalogue_entities VALUES('avatar-1-ep1','episode','avatar','avatar-1','title'); INSERT INTO episodes(id,parent_title_id,episode_label,ordinal,original_payload_json) VALUES('avatar-1-ep1','avatar-1','Episode 1',1,'{}');");
 return db;
}
test("R127 versioned offline SQL compiles, preserves identity, typed parent and guide scope",()=>{
 const db=fixture();try{
 assert.equal(sha256(sql),r.schema.localTestSha256);
 assert.equal(db.prepare("PRAGMA user_version").get().user_version,1);
 assert.equal(db.prepare("PRAGMA foreign_keys").get().foreign_keys,1);
 assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").get().n,14);
 for(const statement of [
 "INSERT INTO catalogue_entities VALUES('avatar-1','guide','avatar-1',NULL,NULL)",
 "INSERT INTO catalogue_entities VALUES('bad','episode','avatar','avatar','guide')",
 "INSERT INTO catalogue_entities VALUES('bad','episode','avatar','missing','title')",
 "UPDATE catalogue_entities SET id='new' WHERE id='avatar-1'",
 "DELETE FROM catalogue_entities WHERE id='avatar-1-ep1'",
 "INSERT INTO guides(id,name,original_payload_json) VALUES('avatar-1','Wrong subtype','{}')"
 ])assert.throws(()=>db.exec(statement));
 db.exec("INSERT INTO order_sets(guide_id,mode,label,evidence_level,provenance_json,source_sequence_json) VALUES('avatar','release','Release','editorial','{}','[]'); INSERT INTO order_items VALUES('avatar','release',0,'avatar-1','title',NULL); INSERT INTO order_items VALUES('avatar','release',1,'avatar-1','title',NULL);");
 assert.throws(()=>db.exec("INSERT INTO order_items VALUES('avatar','release',1,'avatar-1','title',NULL)"));
 assert.throws(()=>db.exec("INSERT INTO order_sets VALUES('avatar','custom','Personal','editorial',NULL,'{}','[]')"));
 assert.equal(db.prepare("PRAGMA integrity_check").get().integrity_check,"ok");assert.equal(db.prepare("PRAGMA foreign_key_check").all().length,0);
 }finally{db.close();}
});
test("R127 provenance, release identity, rights and audit default-deny structural constraints",()=>{
 const db=fixture();try{
 db.exec("INSERT INTO sources(source_id,original_url) VALUES('s1','https://example.invalid/'); INSERT INTO metadata_fields(entity_id,field_key,presence,value_json) VALUES('avatar-1','rating','explicit-null','null'),('avatar-1','runtime','unknown',NULL),('avatar-1','cast','present','[]'); INSERT INTO field_sources(entity_id,field_key,source_id,relation_kind) VALUES('avatar-1','cast','s1','record-reference-only'); INSERT INTO rights_records(rights_id,subject_kind,subject_ref) VALUES('r','asset','x'); INSERT INTO release_announcements(id,guide_id,title,schedule,precision,region,source_id,original_payload_json) VALUES('radar-test','avatar','Test','2027-06','month','unknown','s1','{}'); INSERT INTO audit_events(event_id,actor_ref,occurred_at,action,target_ref,result) VALUES('e','synthetic','2026-12-12','test','r','ok');");
 assert.equal(db.prepare("SELECT commercial_clearance FROM rights_records").get().commercial_clearance,0);
 for(const statement of [
 "INSERT INTO metadata_fields(entity_id,field_key,presence,value_json) VALUES('avatar-1','date','explicit-null',NULL)",
 "INSERT INTO metadata_fields(entity_id,field_key,presence,value_json) VALUES('avatar-1','date','present','not json')",
 "INSERT INTO field_sources(entity_id,field_key,source_id,relation_kind) VALUES('avatar-1','cast','s1','verified')",
 "INSERT INTO field_sources(entity_id,field_key,source_id,relation_kind) VALUES('avatar-1','missing','s1','record-reference-only')",
 "UPDATE rights_records SET commercial_clearance=1 WHERE rights_id='r'",
 "INSERT INTO catalogue_entities VALUES('radar-test','guide','radar-test',NULL,NULL)",
 "UPDATE release_announcements SET availability_state='released'",
 "UPDATE audit_events SET result='changed'",
 "DELETE FROM audit_events"
 ])assert.throws(()=>db.exec(statement));
 assert.equal(db.prepare("PRAGMA foreign_key_check").all().length,0);
 }finally{db.close();}
});
test("R127 canonical serialization rejects lossy inputs and identity errors",()=>{
 assert.equal(canonicalJSON({z:null,a:[2,1]}),'{"a":[2,1],"z":null}');
 assert.notEqual(canonicalJSON({a:null}),canonicalJSON({}));
 assert.notEqual(sha256(canonicalJSON([1,2])),sha256(canonicalJSON([2,1])));
 for(const v of [undefined,NaN,Infinity,-0,[,1],{x:undefined},new Date()])assert.throws(()=>canonicalJSON(v));
 const c={};c.self=c;assert.throws(()=>canonicalJSON(c));
 assert.throws(()=>identityIndex([{id:"a",entries:[{id:"a"}]}],[],[]));
 assert.throws(()=>identityIndex([{id:"a",entries:[]}],[{id:"e",parentId:"missing"}],[]));
});
test("R127 actual catalogue review export is deterministic and preserves identities, evidence and rights",()=>{
 const a=buildReviewSnapshot(r.baseline.commit),b=buildReviewSnapshot(r.baseline.commit);
 assert.equal(a.manifestSha256,b.manifestSha256);assert.ok(verifyReviewSnapshot(a));
 const s=a.sections;
 assert.equal(s.identities.length,1278);assert.equal(s.identities.filter(x=>x.kind==="guide").length,40);
 assert.equal(s.identities.filter(x=>x.kind==="title").length,328);assert.equal(s.identities.filter(x=>x.kind==="episode").length,910);
 assert.equal(s.catalogue.filter(g=>g.url).length,1);assert.equal(s.releaseAnnouncements.length,6);
 assert.equal(s.provenance.counts.total,5921);assert.equal(s.provenance.counts.explicit,1591);assert.equal(s.provenance.counts.recordOnly,4330);
 assert.equal(s.canonicalRights.length,2081);assert.equal(s.originalAssets.length,294);assert.equal(s.generatedAssets.length,1238);assert.equal(s.brandProposals.length,375);
 assert.ok([...s.canonicalRights,...s.providerRights,...s.originalAssets,...s.generatedAssets,...s.brandProposals].every(x=>x.commercialClearance===false));
 assert.equal(s.approvedMedia.length,0);assert.ok(s.orders.every(o=>o.mode!=="custom"));
 assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
 const tampered=structuredClone(a);tampered.sections.releaseAnnouncements[0].date="changed";assert.equal(verifyReviewSnapshot(tampered),false);
});
test("R127 limited owner architecture approval preserves all gates and authorizes offline work only",()=>{
 assert.deepEqual(r.carryForward,prior.carryForward);assert.deepEqual(r.phase05,prior.phase05);assert.deepEqual(r.account,prior.account);
 assert.equal(r.approval.architectureApproved,true);assert.equal(r.approval.providerSelected,true);
 for(const flag of ["provisioningAuthorized","productionAuthorized","paidAuthorized","cloudBindingAuthorized"])assert.equal(r.approval[flag],false);
 assert.deepEqual(r.approval.waivers,[]);assert.equal(r.schema.fullImportVerified,false);
});
