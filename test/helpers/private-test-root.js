// Synthetic POSIX test data only. Never modify the runtime storage guard or host permissions.
import {lstatSync,mkdtempSync,realpathSync,rmdirSync,statfsSync} from 'node:fs';
import {tmpdir,homedir} from 'node:os';
import {dirname,isAbsolute,join,resolve} from 'node:path';
import {privateStorageTarget} from '../../scripts/private-storage-path.js';

function trustedBase(base){
 if(typeof base!=='string'||!isAbsolute(base)||resolve(base)!==base)return 'not normalized absolute';
 if(realpathSync(base)!==base)return 'symbolic link or alias';
 const uid=process.getuid();
 for(let p=base;;p=dirname(p)){
  const s=lstatSync(p);
  if(!s.isDirectory())return 'not a directory';
  if(s.uid!==0&&s.uid!==uid)return 'foreign owner';
  if((s.mode&0o022)!==0&&(s.mode&0o1000)===0)return 'writable non-sticky ancestor';
  if(dirname(p)===p)return '';
 }
}
export function privateTestRoot(prefix,bases=[tmpdir(),'/tmp','/var/tmp',homedir(),'/dev/shm']){
 if(process.platform==='win32'||typeof process.getuid!=='function')throw Error('POSIX test root required');
 if(typeof prefix!=='string'||!/^cine-[a-z0-9-]+-$/.test(prefix))throw Error('Invalid test root prefix');
 const diagnostics=[];
 for(const [index,base] of [...new Set(bases)].entries()){
  let dir;
  try{
   const reason=trustedBase(base);if(reason){diagnostics.push('candidate '+(index+1)+': '+reason);continue;}
   if(base==='/dev/shm'){const fs=statfsSync(base,{bigint:true});if(fs.bavail*fs.bsize<2147483648n){diagnostics.push('candidate '+(index+1)+': insufficient shared-memory capacity');continue;}}
   dir=mkdtempSync(join(base,prefix));
   privateStorageTarget(join(dir,'probe'));
   return dir;
  }catch(error){
   diagnostics.push('candidate '+(index+1)+': '+(error.code||'runtime storage guard rejected root'));
   // Remove only the empty directory just created; never clean an existing path recursively here.
   if(dir)rmdirSync(dir);
  }
 }
 throw Error('No trusted temporary root available for POSIX persistence tests ('+diagnostics.join('; ')+')');
}
