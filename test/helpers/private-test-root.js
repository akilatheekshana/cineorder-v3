// Synthetic POSIX test data only. Never modify the runtime storage guard or host permissions.
import {lstatSync,mkdtempSync,realpathSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,isAbsolute,join,resolve} from 'node:path';
import {privateStorageTarget} from '../../scripts/private-storage-path.js';

function trustedBase(base){
 if(typeof base!=='string'||!isAbsolute(base)||resolve(base)!==base||realpathSync(base)!==base)return false;
 const uid=process.getuid();
 for(let p=base;;p=dirname(p)){
  const s=lstatSync(p);
  if(!s.isDirectory()||(s.uid!==0&&s.uid!==uid)||((s.mode&0o022)!==0&&(s.mode&0o1000)===0))return false;
  if(dirname(p)===p)return true;
 }
}
export function privateTestRoot(prefix,bases=[tmpdir(),'/tmp','/var/tmp']){
 if(process.platform==='win32'||typeof process.getuid!=='function')throw Error('POSIX test root required');
 if(typeof prefix!=='string'||!/^cine-[a-z0-9-]+-$/.test(prefix))throw Error('Invalid test root prefix');
 for(const base of new Set(bases)){
  let dir;
  try{
   if(!trustedBase(base))continue;
   dir=mkdtempSync(join(base,prefix));
   privateStorageTarget(join(dir,'probe'));
   return dir;
  }catch{
   // Remove only the empty directory just created; never clean an existing path recursively here.
   if(dir)rmdirSync(dir);
  }
 }
 throw Error('No trusted temporary root available for POSIX persistence tests');
}
