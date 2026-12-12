// Offline-only physical schema audit and recovery. No network or Worker imports.
import {DatabaseSync} from "node:sqlite";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,statSync,copyFileSync,constants,mkdirSync,realpathSync,existsSync} from "node:fs";
import {join,resolve,dirname,relative,sep,isAbsolute} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {execFileSync} from "node:child_process";
import {performance} from "node:perf_hooks";
import {canonicalJSON as json,sha256,buildReviewSnapshot} from "./catalogue-export.js";
import {normalizeSnapshot,importCatalogue,signature,checkRows} from "./catalogue-import.js";
const v1=readFileSync(new URL("../database/migrations/001-catalogue.sql",import.meta.url),"utf8");
const v2=readFileSync(new URL("../database/migrations/002-offline-indexes.sql",import.meta.url),"utf8");
const eq=(a,b,label)=>{if(json(a)!==json(b))throw Error("Mismatch: "+label);};
const hashFile=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const version=db=>db.prepare("PRAGMA user_version").get().user_version;
function expectedSchema(n){
 if(![1,2].includes(n))throw Error("Unsupported physical schema version");
 const db=new DatabaseSync(":memory:");
 try{db.exec(v1);if(n===2)db.exec(v2);return signature(db);}finally{db.close();}
}
export function verifyDatabase(db,rows,n){
 db.exec("PRAGMA foreign_keys=ON");
 if(db.prepare("PRAGMA foreign_keys").get().foreign_keys!==1||version(db)!==n)throw Error("Unexpected physical schema version or foreign keys disabled");
 eq(signature(db),expectedSchema(n),"schema signature");
 return checkRows(db,rows);
}
export function migrateIndexes(db,rows){
 const n=version(db);
 if(n===2){const verified=verifyDatabase(db,rows,2);return {mode:"verified-existing",writes:0,parity:verified.parityHash};}
 if(n!==1)throw Error("Unsupported migration origin");
 const before=verifyDatabase(db,rows,1);
 db.exec("BEGIN IMMEDIATE");
 try{
  // Verify within the write transaction, then commit only on identical data.
  eq(verifyDatabase(db,rows,1).parityHash,before.parityHash,"migration precondition");
  db.exec(v2);db.exec("PRAGMA user_version=2");
  const after=verifyDatabase(db,rows,2);eq(after.parityHash,before.parityHash,"migration data");
  db.exec("COMMIT");return {mode:"migrated",writes:0,parity:after.parityHash};
 }catch(e){try{db.exec("ROLLBACK");}catch{}throw e;}
}
export function storage(db){
 const pageSize=db.prepare("PRAGMA page_size").get().page_size,pageCount=db.prepare("PRAGMA page_count").get().page_count,freePages=db.prepare("PRAGMA freelist_count").get().freelist_count;
 let objects=null;
 try{objects=db.prepare("SELECT name,count(*) pages,sum(pgsize) bytes,sum(payload) payloadBytes,sum(unused) unusedBytes FROM dbstat GROUP BY name ORDER BY bytes DESC,name").all().map(r=>({...r}));}catch{}
 return {pageSize,pageCount,freePages,allocatedBytes:pageSize*pageCount,freeBytes:pageSize*freePages,objects,dbstatAvailable:objects!==null};
}
export function queryCases(db){
 const source=db.prepare("SELECT source_id,count(*) n FROM field_sources WHERE relation_kind='record-reference-only' GROUP BY source_id ORDER BY n DESC,source_id LIMIT 1").get().source_id;
 return [
 ["guide-titles","SELECT id,title FROM titles WHERE guide_id=? ORDER BY id",["star-wars"]],
 ["season-episodes","SELECT id,episode_label FROM episodes WHERE parent_title_id=? ORDER BY ordinal,id",["star-wars-cw1"]],
 ["title-metadata","SELECT field_key,value_json FROM metadata_fields WHERE entity_id=? ORDER BY field_key,qualifier_key,ordinal",["star-wars-1"]],
 ["missing-trailers","SELECT entity_id FROM metadata_fields WHERE field_key=? AND presence=? ORDER BY entity_id",["trailerUrl","absent"]],
 ["present-runtimes","SELECT entity_id FROM metadata_fields WHERE field_key=? AND presence=? ORDER BY entity_id",["runtime","present"]],
 ["source-provenance","SELECT entity_id,field_key FROM field_sources WHERE source_id=? AND relation_kind=? ORDER BY entity_id,field_key",[source,"record-reference-only"]],
 ["route-items","SELECT entity_id FROM order_items WHERE guide_id=? AND mode=? ORDER BY position",["star-wars","clone"]],
 ["rights-subject","SELECT rights_id,commercial_clearance FROM rights_records WHERE subject_kind=? AND subject_ref=? ORDER BY rights_id",["source",source]],
 ["release-schedule","SELECT id,schedule FROM release_announcements WHERE schedule>=? ORDER BY schedule,id",["2026-12-12"]]
 ];
}
export function measureQueries(db,cases){
 return cases.map(([id,sql,args])=>{
  const plan=db.prepare("EXPLAIN QUERY PLAN "+sql).all(...args).map(x=>x.detail);
  const q=db.prepare(sql),result=q.all(...args),samples=[];
  for(let i=0;i<5;i++){const t=performance.now();for(let j=0;j<10;j++)q.all(...args);samples.push((performance.now()-t)/10);}
  samples.sort((a,b)=>a-b);
  return {id,plan,rows:result.length,resultHash:sha256(json(result)),medianMs:samples[2],iterations:50};
 });
}
export function makeBackup(db,rows,snapshot,folder){
 const n=version(db),parity=verifyDatabase(db,rows,n).parityHash;
 mkdirSync(folder,{recursive:false});
 const file=join(folder,"catalogue.sqlite");
 db.prepare("VACUUM INTO ?").run(file);
 const b=new DatabaseSync(file,{readOnly:true});try{eq(verifyDatabase(b,rows,n).parityHash,parity,"backup parity");}finally{b.close();}
 const snapshotText=json(snapshot)+"\n";
 writeFileSync(join(folder,"source-snapshot.json"),snapshotText,{flag:"wx"});
 const manifest={format:"cineorder-local-backup-v1",physicalSchema:n,sourceCommit:snapshot.manifest.sourceCommit,snapshotManifest:snapshot.manifestSha256,sourceSnapshotHash:sha256(snapshotText),databaseHash:hashFile(file),databaseBytes:statSync(file).size,parity,publicationAuthorized:false};
 writeFileSync(join(folder,"manifest.json"),json(manifest)+"\n",{flag:"wx"});
 return manifest;
}
export function restoreBackup(folder,target,snapshot){
 if(existsSync(target))throw Error("Restore target already exists");
 const m=JSON.parse(readFileSync(join(folder,"manifest.json"),"utf8")),file=join(folder,"catalogue.sqlite"),text=readFileSync(join(folder,"source-snapshot.json"),"utf8");
 if(m.format!=="cineorder-local-backup-v1"||m.publicationAuthorized!==false||![1,2].includes(m.physicalSchema)||m.sourceCommit!==snapshot.manifest.sourceCommit||m.snapshotManifest!==snapshot.manifestSha256)throw Error("Backup manifest rejected");
 if(sha256(text)!==m.sourceSnapshotHash||hashFile(file)!==m.databaseHash||statSync(file).size!==m.databaseBytes)throw Error("Backup checksum rejected");
 eq(JSON.parse(text),snapshot,"backup trusted snapshot");
 const rows=normalizeSnapshot(snapshot),verifyPath=p=>{const db=new DatabaseSync(p,{readOnly:true});try{return verifyDatabase(db,rows,m.physicalSchema);}finally{db.close();}};
 eq(verifyPath(file).parityHash,m.parity,"backup trusted parity");
 copyFileSync(file,target,constants.COPYFILE_EXCL);
 eq(hashFile(target),m.databaseHash,"restored file hash");
 eq(verifyPath(target).parityHash,m.parity,"restored data");
 return {physicalSchema:m.physicalSchema,parity:m.parity,bytes:m.databaseBytes};
}
// Local D1-portability inventory, not a hosted D1 migration. SQL objects from trusted schema only.
export function portableSchemaProbe(){
 const src=new DatabaseSync(":memory:"),dest=new DatabaseSync(":memory:");
 try{
  src.exec(v1);src.exec(v2);dest.exec("PRAGMA foreign_keys=ON");
  const statements=src.prepare("SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY rowid").all().map(r=>r.sql);
  // A trigger body contains BEGIN/END; those are not top-level transaction commands.
  if(statements.some(s=>!/^CREATE (TABLE|INDEX|TRIGGER)\b/i.test(s)))throw Error("Unsupported schema statement");
  dest.exec("BEGIN");try{for(const s of statements)dest.exec(s);dest.exec("COMMIT");}catch(e){dest.exec("ROLLBACK");throw e;}
  eq(signature(dest),signature(src),"portable schema objects");
  return {statements:statements.length,maxStatementBytes:Math.max(...statements.map(s=>Buffer.byteLength(s))),sqliteReplay:true,hostedD1Verified:false,localEmulatorVerified:false,excluded:["top-level BEGIN/COMMIT/ROLLBACK","PRAGMA user_version","VACUUM INTO","dbstat","file-copy and Node SQLite APIs"]};
 }finally{src.close();dest.close();}
}
export function runRecoveryAudit(snapshot,folder){
 mkdirSync(folder,{recursive:false});
 const path=join(folder,"catalogue.sqlite"),rows=normalizeSnapshot(snapshot),db=new DatabaseSync(path);
 try{
  const first=importCatalogue(db,snapshot),cases=queryCases(db),before={storage:storage(db),queries:measureQueries(db,cases)};
  const backup1=makeBackup(db,rows,snapshot,join(folder,"backup-v1"));
  const migration=migrateIndexes(db,rows),repeat=migrateIndexes(db,rows);
  // Collect statistics after both query plans; avoid introducing a second variable.
  const after={storage:storage(db),queries:measureQueries(db,cases)};
  eq(before.queries.map(q=>[q.id,q.resultHash]),after.queries.map(q=>[q.id,q.resultHash]),"query results");
  db.exec("VACUUM");
  const compact=storage(db),verified=verifyDatabase(db,rows,2);
  const backup2=makeBackup(db,rows,snapshot,join(folder,"backup-v2"));
  const rollback=restoreBackup(join(folder,"backup-v1"),join(folder,"rollback-v1.sqlite"),snapshot);
  const restored=restoreBackup(join(folder,"backup-v2"),join(folder,"restored-v2.sqlite"),snapshot);
  eq([first.parityHash,migration.parity,repeat.parity,verified.parityHash,rollback.parity,restored.parity],Array(6).fill(first.parityHash),"full round trip parity");
  const report={before,after,compact,migration,repeat,backup1,backup2,rollback,restored,parity:first.parityHash,counts:first.counts,queryResultsEqual:true,physicalSchemaVersion:2,snapshotFormatVersion:1,portableProbe:portableSchemaProbe(),productionAuthorized:false};
  writeFileSync(join(folder,"audit-report.json"),json(report)+"\n",{flag:"wx"});
  return report;
 }finally{db.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const root=realpathSync(fileURLToPath(new URL("../",import.meta.url))),git=args=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
 if(git(["status","--porcelain","--untracked-files=all"]))throw Error("Clean checkout required");
 const args=process.argv.slice(2);if(args.length!==2||args[0]!=="--out")throw Error("Usage: node scripts/catalogue-recovery-audit.js --out /new/directory/outside/repo");
 const out=resolve(args[1]),parent=realpathSync(dirname(out)),target=join(parent,out.split(sep).at(-1)),rel=relative(root,target);
 if(rel===""||(!rel.startsWith(".."+sep)&&rel!==".."&&!isAbsolute(rel)))throw Error("Output must be outside repository");
 console.log(json(runRecoveryAudit(buildReviewSnapshot(git(["rev-parse","HEAD"])),target)));
}
