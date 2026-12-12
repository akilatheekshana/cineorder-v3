import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,mkdirSync,chmodSync,rmSync,existsSync,symlinkSync,unlinkSync,writeFileSync,linkSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {acquireWorkspace,writeWorkspaceBackup,copyVerifiedBackup} from "../scripts/offline-workspace-files.js";
const descriptor={fixture:true,publicationAuthorized:false};
test("R135 workspace and backup require private parent and reject unsafe ancestors",{skip:process.platform==="win32"},()=>{
 const root=mkdtempSync(join(tmpdir(),"cine-r135-"));
 try{
  const shared=join(root,"shared"),privateDir=join(shared,"private");mkdirSync(shared,{mode:0o700});chmodSync(shared,0o777);mkdirSync(privateDir,{mode:0o700});
  let lease;try{assert.throws(()=>{lease=acquireWorkspace(join(shared,"workspace"),true,descriptor);},/Private storage parent/);}finally{lease?.release();}
  assert.equal(existsSync(join(shared,"workspace")),false);
  assert.throws(()=>acquireWorkspace(join(privateDir,"workspace"),true,descriptor),/Unsafe storage ancestor/);
  const never={prepare(){throw Error("Unexpected database access");}};
  assert.throws(()=>writeWorkspaceBackup(never,join(shared,"backup"),descriptor,{}),/Private storage parent/);
  chmodSync(shared,0o700);const path=join(privateDir,"workspace");lease=acquireWorkspace(path,true,descriptor);lease.release();
  chmodSync(shared,0o777);assert.throws(()=>acquireWorkspace(path,false,descriptor),/Unsafe storage ancestor/);
  assert.throws(()=>copyVerifiedBackup(path,join(root,"restore"),descriptor,"0".repeat(64)),/Unsafe storage ancestor/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
test("R135 workspace denies linked parents, hard links and dangling SQLite sidecars",{skip:process.platform==="win32"},()=>{
 const root=mkdtempSync(join(tmpdir(),"cine-r135-"));
 try{
  const dir=join(root,"private");mkdirSync(dir,{mode:0o700});symlinkSync(dir,join(root,"alias"));
  assert.throws(()=>acquireWorkspace(join(root,"alias","workspace"),true,descriptor),/Symlink storage parent/);
  const path=join(dir,"workspace"),lease=acquireWorkspace(path,true,descriptor);lease.release();
  const db=join(path,"catalogue.sqlite"),hard=join(root,"hard");linkSync(db,hard);
  assert.throws(()=>acquireWorkspace(path,false,descriptor),/Unsafe workspace file/);unlinkSync(hard);
  symlinkSync(join(root,"missing"),db+"-wal");assert.throws(()=>acquireWorkspace(path,false,descriptor),/Workspace recovery required/);
  assert.equal(existsSync(join(path,"workspace.lock")),false);unlinkSync(db+"-wal");
  writeFileSync(db+"-journal","fixture",{mode:0o600});assert.throws(()=>acquireWorkspace(path,false,descriptor),/Workspace recovery required/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
