// Owner-authorized staging-only split. npm test remains the complete suite.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const root = fileURLToPath(new URL('.', import.meta.url));
const sha = value => createHash('sha256').update(value).digest('hex');
const evidencePath = 'docs/atmospheric-review/R169-SPLIT-EVIDENCE.json';
const read = path => readFileSync(join(root, path));
function walk(path) {
 const info = lstatSync(join(root, path));
 if (info.isDirectory()) return readdirSync(join(root,path)).sort().flatMap(name=>walk(path+'/'+name));
 if (!info.isFile()) throw Error('Non-regular test input: '+path);
 return [path];
}
export function sourceFingerprint(){
 const paths = ['src','scripts','database','test'].flatMap(walk).concat(['package.json','.node-version','cloudflare.config.ts','vite.config.ts','staging-check.mjs'],readdirSync(join(root,'docs')).filter(x=>/^PHASE06-.*\.json$/.test(x)).map(x=>'docs/'+x)).sort();
 return sha(JSON.stringify(paths.map(path=>[path,sha(read(path))])));
}
export function scopes(){
 const all = walk('test').filter(path=>/\.(?:js|mjs|cjs)$/.test(path)).sort();
 const privateFiles = all.filter(path=>/^test\/phase06-.*\.test\.js$/.test(path));
 const publicFiles = all.filter(path=>!privateFiles.includes(path));
 if(privateFiles.length<2||!publicFiles.length)throw Error('Unexpected empty test scope');
 return {privateFiles,publicFiles};
}
export function validateEvidence(evidence){
 const {privateFiles}=scopes();
 if(evidence?.format!=='cineorder-staging-split-v1'||evidence.sourceFingerprint!==sourceFingerprint()||JSON.stringify(evidence.privateFiles)!==JSON.stringify(privateFiles)||evidence.platform!=='linux'||evidence.uid<=0||!Number.isInteger(evidence.uid)||evidence.exitCode!==0||evidence.passed!==36||evidence.tests!==37||evidence.failed!==0||evidence.cancelled!==0||evidence.skipped!==1||evidence.tests!==evidence.passed+evidence.skipped||evidence.skipReason!=='Requires actual Windows runtime'||!/^([0-9a-f]{64})$/.test(evidence.logSha256))throw Error('Missing, stale or incomplete private-admin evidence; staging blocked');
 return true;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const mode=process.argv[2];
 if(mode==='--fingerprint')console.log(JSON.stringify({sourceFingerprint:sourceFingerprint(),...scopes()}));
 else if(mode===undefined){
  validateEvidence(JSON.parse(read(evidencePath)));
  console.log('Staging only: separate POSIX admin evidence matched. Windows and independent security acceptance still open.');
  const r=spawnSync(process.execPath,['--test',...scopes().publicFiles],{cwd:root,stdio:'inherit'});
  process.exitCode=r.status??1;
 }else throw Error('Unsupported staging-check option');
}
