import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,mkdtempSync,rmSync,statSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {buildReviewSnapshot,canonicalJSON,sha256} from "../scripts/catalogue-export.js";
import {importCatalogue,normalizeSnapshot,runOfflineImport,checkRows} from "../scripts/catalogue-import.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const record=JSON.parse(read("docs/PHASE06-B2-IMPORT-R128.json")),prior=JSON.parse(read("docs/PHASE06-B1-SCHEMA-R127.json"));
const snapshot=buildReviewSnapshot(record.baseline.commit);
const sql=read("database/migrations/001-catalogue.sql");
test("R128 actual full offline SQLite migration verifies row parity and file size, repeat import writes zero",()=>{
 const dir=mkdtempSync(join(tmpdir(),"cineorder-r128-"));
 try{
 const target=join(dir,"review"),r=runOfflineImport(snapshot,target);
 assert.equal(r.counts.catalogue_entities,1278);assert.equal(r.counts.guides,40);assert.equal(r.counts.titles,328);assert.equal(r.counts.episodes,910);assert.equal(r.counts.release_announcements,6);
 assert.equal(r.counts.order_sets,snapshot.sections.orders.length);
 assert.equal(r.counts.order_items,snapshot.sections.orders.reduce((n,o)=>n+o.ids.length,0));
 assert.equal(r.counts.field_sources,snapshot.sections.provenance.rows.reduce((n,p)=>n+p.evidenceUrls.length+p.recordReferences.length,0));
 assert.equal(r.counts.rights_records,2081+snapshot.sections.providerRights.length+snapshot.sections.sourcePolicies.length+294+1238+375+6);
 assert.equal(r.counts.catalogue_revisions,1);assert.equal(r.counts.review_queue,0);assert.equal(r.counts.audit_events,0);
 assert.equal(r.integrity,"ok");assert.equal(r.foreignKeyViolations,0);assert.deepEqual(r.discrepancies,[]);
 assert.equal(r.repeatMode,"verified-existing");assert.equal(r.repeatWrites,0);
 assert.equal(r.databaseBytes,r.pageSize*r.pageCount);assert.equal(r.databaseBytes,statSync(join(target,"catalogue.sqlite")).size);
 assert.deepEqual(JSON.parse(readFileSync(join(target,"source-snapshot.json"),"utf8")),snapshot);
 const db=new DatabaseSync(join(target,"catalogue.sqlite"));
 try{
 assert.equal(db.prepare("SELECT count(*) n FROM rights_records WHERE commercial_clearance<>0").get().n,0);
 assert.equal(db.prepare("SELECT count(*) n FROM metadata_fields WHERE qualifier_key='editorial' AND evidence_state IN ('explicit-evidence-review-required','record-reference-only')").get().n,5921);
 assert.equal(db.prepare("SELECT count(*) n FROM metadata_fields WHERE evidence_state='explicit-evidence-review-required'").get().n,1591);
 assert.equal(db.prepare("SELECT count(*) n FROM metadata_fields WHERE evidence_state='record-reference-only'").get().n,4330);
 assert.equal(db.prepare("SELECT count(*) n FROM release_announcements WHERE availability_state<>'unverified'").get().n,0);
 assert.equal(db.prepare("SELECT count(*) n FROM order_sets WHERE mode='custom'").get().n,0);
 const orders=db.prepare("SELECT guide_id,mode,source_sequence_json FROM order_sets").all();
 for(const o of orders){const expected=snapshot.sections.orders.find(x=>x.guide===o.guide_id&&x.mode===o.mode);assert.deepEqual(JSON.parse(o.source_sequence_json),expected.ids);assert.deepEqual(db.prepare("SELECT entity_id FROM order_items WHERE guide_id=? AND mode=? ORDER BY position").all(o.guide_id,o.mode).map(x=>x.entity_id),expected.ids);}
 // Reconstruct actual editorial objects; distinguish omitted keys from explicit nulls.
 for(const [kind,source] of [["title",snapshot.sections.details],["episode",snapshot.sections.episodeFacts]]){
  const actual=Object.create(null);
  for(const x of db.prepare("SELECT m.entity_id,m.field_key,m.presence,m.value_json FROM metadata_fields m JOIN catalogue_entities e ON e.id=m.entity_id WHERE m.qualifier_key='editorial' AND e.entity_kind=? AND m.presence<>'absent'").all(kind)){
   (actual[x.entity_id]??=Object.create(null))[x.field_key]=JSON.parse(x.value_json);
  }
  for(const [id,fields] of Object.entries(source))if(!Object.keys(fields).length)actual[id]??={};
  assert.equal(canonicalJSON(actual),canonicalJSON(source));
 }
 }finally{db.close();}
 console.log("R128 full offline import "+JSON.stringify({counts:r.counts,bytes:r.databaseBytes,pageSize:r.pageSize,pageCount:r.pageCount,writes:r.writes,repeatWrites:r.repeatWrites,manifest:r.manifestSha256,parity:r.parityHash,discrepancies:r.discrepancies}));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test("R128 invalid hashes and rehashed tampered data are rejected before any writes",()=>{
 const db=new DatabaseSync(":memory:");try{
 const bad=structuredClone(snapshot);bad.sections.catalogue[0].entries[0].id="changed-id";
 assert.throws(()=>importCatalogue(db,bad),/Invalid snapshot/);
 const row=bad.manifest.sections.find(x=>x.name==="catalogue"),encoded=canonicalJSON(bad.sections.catalogue);row.bytes=Buffer.byteLength(encoded);row.sha256=sha256(encoded);bad.manifestSha256=sha256(canonicalJSON(bad.manifest));
 assert.throws(()=>importCatalogue(db,bad),/trusted manifest/);
 assert.equal(db.prepare("PRAGMA user_version").get().user_version,0);
 assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master").get().n,0);
 }finally{db.close();}
});
test("R128 interrupted writes rollback and mismatched existing rows are rejected without repair",()=>{
 const db=new DatabaseSync(":memory:");try{
 db.exec(sql);
 // Force a genuine SQLite failure halfway through bulk insert without altering schema.
 db.exec("PRAGMA max_page_count=40");
 assert.throws(()=>importCatalogue(db,snapshot));
 for(const t of ["catalogue_entities","guides","titles","episodes","metadata_fields","catalogue_revisions"])assert.equal(db.prepare("SELECT count(*) n FROM "+t).get().n,0);
 db.exec("PRAGMA max_page_count=1073741823");
 const r=importCatalogue(db,snapshot);assert.equal(r.mode,"imported");
 // R137: input order is irrelevant, but row multiplicity and exact values are not.
 const rows=normalizeSnapshot(snapshot),reversed=Object.fromEntries(Object.entries(rows).map(([t,a])=>[t,[...a].reverse()]));
 assert.equal(checkRows(db,reversed).parityHash,r.parityHash);
 const duplicate=[...rows.titles];duplicate[0]=duplicate[1];
 assert.throws(()=>checkRows(db,{...rows,titles:duplicate}),/Parity discrepancy: titles/);
 assert.throws(()=>checkRows(db,{...rows,titles:rows.titles.slice(1)}),/Parity discrepancy: titles/);
 assert.throws(()=>checkRows(db,{...rows,titles:[...rows.titles,rows.titles[0]]}),/Parity discrepancy: titles/);
 db.exec("UPDATE titles SET title='synthetic discrepancy' WHERE id=(SELECT id FROM titles LIMIT 1)");
 assert.throws(()=>importCatalogue(db,snapshot),/Parity discrepancy: titles/);
 assert.equal(db.prepare("SELECT count(*) n FROM titles WHERE title='synthetic discrepancy'").get().n,1);
 }finally{db.close();}
});
test("R128 normalization and import keep all approval and earlier acceptance gates intact",()=>{
 assert.deepEqual(record.approval,prior.approval);assert.deepEqual(record.account,prior.account);assert.deepEqual(record.carryForward,prior.carryForward);assert.deepEqual(record.phase05,prior.phase05);
 assert.equal(record.approval.provisioningAuthorized,false);assert.equal(record.approval.productionAuthorized,false);
 const a=normalizeSnapshot(snapshot),b=normalizeSnapshot(snapshot);assert.equal(sha256(canonicalJSON(a)),sha256(canonicalJSON(b)));
 assert.ok(a.rights_records.every(r=>r[8]===0));assert.ok(a.release_announcements.every(r=>r[8]==="unverified"));
 assert.equal(record.hostedDialectVerified,false);
});
