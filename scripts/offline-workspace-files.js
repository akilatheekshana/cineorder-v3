// Local private directory utilities. No network. Trusted OS user only, not authentication or encryption.
import {mkdirSync,lstatSync,realpathSync,writeFileSync,readFileSync,unlinkSync,chmodSync,copyFileSync,constants,existsSync,statSync} from "node:fs";
import {resolve,dirname,join,relative,sep,isAbsolute} from "node:path";
import {fileURLToPath} from "node:url";
import {createHash} from "node:crypto";
import {canonicalJSON as json,sha256} from "./catalogue-export.js";
const root=realpathSync(fileURLToPath(new URL("../",import.meta.url)));
const hash=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const fail=m=>{throw Error(m);};
function target(path){
 if(typeof path!=="string"||!isAbsolute(path))fail("Absolute private workspace path required");
 const p=resolve(path),parent=realpathSync(dirname(p)),actual=join(parent,p.split(sep).at(-1));
 const rel=relative(root,actual);
 if(rel===""||(!rel.startsWith(".."+sep)&&rel!==".."&&!isAbsolute(rel)))fail("Workspace must be outside repository");
 return actual;
}
function privatePath(p,directory=false,max=100*1024*1024){
 const st=lstatSync(p);
 if(st.isSymbolicLink()||(directory?!st.isDirectory():!st.isFile())||(!directory&&(st.nlink!==1||st.size>max)))fail("Unsafe workspace file");
 if(process.platform!=="win32"&&((st.mode&0o077)!==0||(typeof process.getuid==="function"&&st.uid!==process.getuid())))fail("Workspace is not private to current OS user");
 return p;
}
const file=(dir,name,max)=>privatePath(join(dir,name),false,max);
const write=(p,data)=>writeFileSync(p,data,{flag:"wx",mode:0o600});
const read=(dir,name,max=1048576)=>JSON.parse(readFileSync(file(dir,name,max),"utf8"));
function newDir(path){const p=target(path);mkdirSync(p,{mode:0o700});return privatePath(p,true);}
export function workspaceDescriptor(snapshot,principals){
 return {format:"cineorder-private-workspace-v1",manifest:snapshot.manifestSha256,sourceCommit:snapshot.manifest.sourceCommit,principalsHash:sha256(json([...principals].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0))),publicationAuthorized:false};
}
export function acquireWorkspace(path,create,descriptor){
 const dir=create?newDir(path):privatePath(target(path),true);
 const lock=join(dir,"workspace.lock");
 write(lock,"Exclusive local workspace lock; close session before reopening.\n");
 try{
  const dbPath=join(dir,"catalogue.sqlite");
  if(create){write(join(dir,"workspace.json"),json(descriptor)+"\n");write(dbPath,"");}
  else{
   if(json(read(dir,"workspace.json"))!==json(descriptor))fail("Workspace baseline or principal mismatch");
   file(dir,"catalogue.sqlite");
   // No automatic recovery of interrupted journal or unexpected sidecar; manual recovery from backup.
   for(const suffix of ["-journal","-wal","-shm"])if(existsSync(dbPath+suffix))fail("Workspace recovery required");
  }
  let released=false;
  return {dir,dbPath,release(){if(!released){unlinkSync(lock);released=true;}}};
 }catch(e){unlinkSync(lock);throw e;}
}
export function writeWorkspaceBackup(db,path,descriptor,audit){
 const dir=newDir(path),dbPath=join(dir,"catalogue.sqlite");
 // Precreate mode 0600, VACUUM INTO accepts an existing empty file.
 write(dbPath,"");db.prepare("VACUUM INTO ?").run(dbPath);
 chmodSync(dbPath,0o600);file(dir,"catalogue.sqlite");
 write(join(dir,"workspace.json"),json(descriptor)+"\n");
 const manifest={format:"cineorder-private-backup-v1",descriptor,dbSha256:hash(dbPath),bytes:statSync(dbPath).size,audit,publicationAuthorized:false};
 const seal=sha256(json(manifest));
 write(join(dir,"backup.json"),json(manifest)+"\n");
 return {seal,manifest};
}
export function copyVerifiedBackup(path,destination,descriptor,seal){
 const dir=privatePath(target(path),true),m=read(dir,"backup.json"),dbPath=file(dir,"catalogue.sqlite");
 if(typeof seal!=="string"||!/^[a-f0-9]{64}$/.test(seal)||sha256(json(m))!==seal||m.format!=="cineorder-private-backup-v1"||m.publicationAuthorized!==false||json(m.descriptor)!==json(descriptor)||json(read(dir,"workspace.json"))!==json(descriptor))fail("Backup seal or baseline mismatch");
 if(hash(dbPath)!==m.dbSha256||statSync(dbPath).size!==m.bytes)fail("Backup checksum mismatch");
 const out=newDir(destination);
 copyFileSync(dbPath,join(out,"catalogue.sqlite"),constants.COPYFILE_EXCL);
 chmodSync(join(out,"catalogue.sqlite"),0o600);
 if(hash(join(out,"catalogue.sqlite"))!==m.dbSha256)fail("Restored file checksum mismatch");
 write(join(out,"workspace.json"),json(descriptor)+"\n");
 return m;
}
