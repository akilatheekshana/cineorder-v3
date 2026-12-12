// Shared path boundary for offline workspace, backup and receipt persistence.
// Trusted local POSIX user only. Windows requires a separately verified ACL backend.
import {constants,lstatSync,realpathSync} from "node:fs";
import {dirname,isAbsolute,relative,resolve,sep} from "node:path";
import {fileURLToPath} from "node:url";
const root=realpathSync(fileURLToPath(new URL("../",import.meta.url)));
const fail=m=>{throw Error(m);};
export function privateStorageTarget(path){
 if(process.platform==="win32"||typeof process.getuid!=="function"||!constants.O_NOFOLLOW)fail("Private storage requires verified POSIX permissions; Windows ACL review pending");
 if(typeof path!=="string"||!isAbsolute(path)||resolve(path)!==path)fail("Absolute normalized private storage path required");
 if(realpathSync(dirname(path))!==dirname(path))fail("Symlink storage parent denied");
 const rel=relative(root,path);if(rel===""||(!isAbsolute(rel)&&rel!==".."&&!rel.startsWith(".."+sep)))fail("Private storage must be outside repository");
 const parent=dirname(path),owner=process.getuid(),st=lstatSync(parent);
 if(!st.isDirectory()||st.uid!==owner||(st.mode&0o077)!==0)fail("Private storage parent must be owned by current user with no group/other access");
 for(let a=dirname(parent);;a=dirname(a)){
  const s=lstatSync(a);
  if(!s.isDirectory()||(s.uid!==0&&s.uid!==owner)||((s.mode&0o022)!==0&&(s.mode&0o1000)===0))fail("Unsafe storage ancestor");
  if(dirname(a)===a)break;
 }
 return path;
}
