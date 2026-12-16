// Reconstruct the deployed public module graph without running code or contacting Cloudflare.
import vm from 'node:vm';
import {readFileSync,writeFileSync,realpathSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {posix,resolve,relative,isAbsolute,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const hash=text=>createHash('sha256').update(text).digest('hex');
export function publicWorkerArchive(){
const files=Object.create(null);
function add(path){
 if(Object.hasOwn(files,path))return;
 if(!/^src\/[a-zA-Z0-9-]+\.js$/.test(path)||/^src\/(private-account|private-hosted|private-tracking|user-account|google-private|private-https)/.test(path))throw Error('Unexpected dependency '+path);
 const file=resolve(root,path);
 if(realpathSync(file)!==file)throw Error('Unexpected symlink');
 const text=files[path]=readFileSync(file,'utf8');
 for(const spec of new vm.SourceTextModule(text).dependencySpecifiers)add(posix.join(posix.dirname(path),spec));
}
add('src/worker.js');
const graph=hash(JSON.stringify(files));
if(graph!=='a779c92f2b68d4cc1684b3c2c3e689d88dd3103a3d9350a46ad64b921a8c01b4')throw Error('Public modules differ from 98c023e');
const entry=readFileSync(resolve(root,'entry.js'),'utf8');
if(hash(entry)!=='26cb13cc90d87333d5ee238824b73dea38508f27fed4e851f4d6d333bb949d8b')throw Error('Public entry differs from 98c023e');
const result={revision:'98c023e637773088355753b51e0af419122899df',version:'97cfa735-8792-477e-9a82-f75b54e9836c',graph,entry:hash(entry),modules:Object.keys(files).length+1,compatibilityDate:'2026-12-09'};
return {...result,files:{...files,'entry.js':entry}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const {files,...result}=publicWorkerArchive();
const output=process.argv[2];
if(output){
 const path=resolve(output),rel=relative(root,realpathSync(dirname(path)));
 if(!rel||isAbsolute(rel)||!rel.startsWith('..'+posix.sep)&&rel!=='..')throw Error('Choose a directory outside the checkout');
 writeFileSync(path,JSON.stringify({...result,files}),{flag:'wx',mode:0o600});
}
console.log(JSON.stringify(result));
}
