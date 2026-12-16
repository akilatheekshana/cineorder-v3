import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,writeFileSync,mkdtempSync,rmSync,copyFileSync,existsSync,statSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createHash} from "node:crypto";
import {buildReviewSnapshot,canonicalJSON,sha256} from "../scripts/catalogue-export.js";
import {normalizeSnapshot,importCatalogue} from "../scripts/catalogue-import.js";
import {runRecoveryAudit,restoreBackup,migrateIndexes,verifyDatabase,portableSchemaProbe} from "../scripts/catalogue-recovery-audit.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const r=JSON.parse(read("docs/PHASE06-B3-RECOVERY-R129.json")),prior=JSON.parse(read("docs/PHASE06-B2-IMPORT-R128.json"));
const fixture=JSON.parse(readFileSync(new URL("../docs/PHASE06-PRIVATE-CATALOGUE-FIXTURE-R361.json",import.meta.url),"utf8")).candidate;
const snapshot=buildReviewSnapshot(fixture.sourceCommit);
test("R129 full catalogue measured query plans, physical v2 migration, independent backups and rollback",()=>{
 const dir=mkdtempSync(join(tmpdir(),"cine-r129-")),folder=join(dir,"audit");
 try{
 const report=runRecoveryAudit(snapshot,folder);
 assert.equal(report.parity,fixture.parity);assert.deepEqual(report.counts,fixture.counts);
 assert.equal(snapshot.manifestSha256,fixture.manifest);assert.deepEqual(snapshot.manifest.sections,fixture.sections);
 assert.equal(report.before.storage.allocatedBytes,fixture.databaseBytes);
 assert.equal(report.queryResultsEqual,true);assert.equal(report.before.queries.length,9);
 assert.equal(report.migration.mode,"migrated");assert.equal(report.repeat.mode,"verified-existing");
 assert.equal(report.repeat.writes,0);assert.equal(report.rollback.physicalSchema,1);assert.equal(report.restored.physicalSchema,2);
 assert.equal(report.backup1.parity,report.backup2.parity);assert.equal(report.compact.allocatedBytes,statSync(join(folder,"catalogue.sqlite")).size);
 for(const q of report.after.queries.filter(q=>["missing-trailers","present-runtimes"].includes(q.id)))assert.match(q.plan.join(" "),/metadata_by_field_presence/);
 assert.match(report.after.queries.find(q=>q.id==="source-provenance").plan.join(" "),/field_sources_by_source_relation/);
 // Corrupt a real backup, then demonstrate both byte-check rejection and rehashed row discrepancy.
 const b=join(folder,"backup-v2"),p=join(b,"catalogue.sqlite"),original=readFileSync(p),manifestPath=join(b,"manifest.json"),manifest=JSON.parse(readFileSync(manifestPath,"utf8"));
 const corrupt=Buffer.from(original);corrupt[100]^=1;writeFileSync(p,corrupt);
 const rejected=join(dir,"rejected.sqlite");assert.throws(()=>restoreBackup(b,rejected,snapshot),/checksum/);assert.equal(existsSync(rejected),false);
 writeFileSync(p,original);
 const edited=new DatabaseSync(p);try{edited.exec("UPDATE titles SET title='synthetic backup discrepancy' WHERE id='star-wars-1'");}finally{edited.close();}
 manifest.databaseHash=createHash("sha256").update(readFileSync(p)).digest("hex");manifest.databaseBytes=statSync(p).size;writeFileSync(manifestPath,canonicalJSON(manifest)+"\n");
 assert.throws(()=>restoreBackup(b,rejected,snapshot),/Parity discrepancy: titles/);assert.equal(existsSync(rejected),false);
 const compact={...report.compact,objects:report.compact.objects?.slice(0,8)??null};
 console.log("R129 recovery measurement "+JSON.stringify({before:{...report.before,storage:{...report.before.storage,objects:report.before.storage.objects?.slice(0,8)??null}},after:{...report.after,storage:{...report.after.storage,objects:report.after.storage.objects?.slice(0,8)??null}},compact,backupBytes:[report.backup1.databaseBytes,report.backup2.databaseBytes],rollback:report.rollback,restored:report.restored,parity:report.parity,counts:report.counts,portable:report.portableProbe,corruptBackupRejected:true,rehashedBackupRejected:true}));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test("R129 migration refuses damaged data and unsupported versions; failed index DDL rolls back",()=>{
 const db=new DatabaseSync(":memory:"),rows=normalizeSnapshot(snapshot);
 try{
 importCatalogue(db,snapshot);
 db.exec("PRAGMA max_page_count="+db.prepare("PRAGMA page_count").get().page_count);
 assert.throws(()=>migrateIndexes(db,rows));
 assert.equal(db.prepare("PRAGMA user_version").get().user_version,1);
 const verified=verifyDatabase(db,rows,1);assert.equal(verified.parityHash,fixture.parity);assert.deepEqual(verified.hashes,fixture.hashes);
 db.exec("PRAGMA max_page_count=1073741823");
 db.exec("PRAGMA user_version=99");assert.throws(()=>migrateIndexes(db,rows),/Unsupported migration/);
 db.exec("PRAGMA user_version=1");db.exec("UPDATE titles SET title='synthetic' WHERE id='star-wars-1'");
 assert.throws(()=>migrateIndexes(db,rows),/Parity discrepancy: titles/);assert.equal(db.prepare("PRAGMA user_version").get().user_version,1);
 }finally{db.close();}
});
test("R129 portable SQL probe and all approval gates remain separate from hosted D1",()=>{
 const p=portableSchemaProbe();assert.equal(p.sqliteReplay,true);assert.ok(p.statements>=30);assert.ok(p.maxStatementBytes<100000);assert.equal(p.hostedD1Verified,false);
 assert.deepEqual(r.approval,prior.approval);assert.deepEqual(r.account,prior.account);assert.deepEqual(r.carryForward,prior.carryForward);assert.deepEqual(r.phase05,prior.phase05);
 assert.equal(r.hostedDialectVerified,false);assert.equal(r.approval.provisioningAuthorized,false);assert.equal(r.approval.productionAuthorized,false);
 assert.equal(Object.values(r.verifiedR128.counts).reduce((a,b)=>a+b,0),r.verifiedR128.writes);
});
