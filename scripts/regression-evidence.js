// Offline byte-integrity evidence; not a signed test result or independent acceptance.
import {createHash} from 'node:crypto';
import {lstatSync,readFileSync,readdirSync,realpathSync} from 'node:fs';
import {isAbsolute,relative,resolve,sep} from 'node:path';
const hash=value=>createHash('sha256').update(value).digest('hex');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ignored=name=>['.git','node_modules','.cloudflare','dist'].includes(name)||name.endsWith('.log')||name==='.env'||(name.startsWith('.env.')&&name!=='.env.example')||name==='.dev.vars'||name.startsWith('.dev.vars.');
export function sourceInventory(root){
 root=realpathSync(root);const rows=[];
 function walk(dir,prefix=''){for(const entry of readdirSync(dir,{withFileTypes:true})){
  if(ignored(entry.name))continue;const path=prefix+entry.name,full=resolve(dir,entry.name);
  if(entry.isDirectory())walk(full,path+'/');else if(entry.isFile())rows.push([path,hash(readFileSync(full))]);else throw Error('Non-regular source entry: '+path);
 }}walk(root);rows.sort(([a],[b])=>a<b?-1:a>b?1:0);return Object.fromEntries(rows);
}
export const sourceDigest=inventory=>hash(JSON.stringify(inventory));
export function verifyPublicEvidence(root,directory,publicGroups,parseSummary,auditSkips){
 const failures=[];const fail=reason=>failures.push(reason);
 root=realpathSync(root);directory=realpathSync(directory);const rel=relative(root,directory);
 if(!rel||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel)))throw Error('Evidence directory must be outside checkout');
 const read=name=>{const path=resolve(directory,name),stat=lstatSync(path);if(!stat.isFile()||stat.size>16*1024*1024)throw Error('Invalid evidence file: '+name);return readFileSync(path);};
 let report;try{report=JSON.parse(read('report.json').toString('utf8'));}catch(e){return {status:'incomplete',failures:['Invalid regression manifest: '+e.message],independentApproval:false,productionAuthorized:false};}
 const source=sourceInventory(root),digest=sourceDigest(source),groups=publicGroups(readdirSync(resolve(root,'test'),{withFileTypes:true}).filter(e=>e.isFile()).map(e=>e.name)),testHashes=Object.fromEntries(groups.flatMap(g=>g.files).map(n=>[n,source['test/'+n]]));
 const totals={tests:0,pass:0,fail:0,cancelled:0,skipped:0,todo:0},skips=[];
 if(!report||report.scope!=='public-only'||report.privateAcceptanceComplete!==false||report.productionAuthorized!==false||report.passed!==true||report.inventoryUnchanged!==true||report.sourceUnchanged!==true||report.skipPolicyPassed!==true)fail('Manifest gates or scope do not match a completed public run');
 if(!same(report?.sourceFiles,source)||report?.sourceDigest!==digest||!same(report?.files,testHashes))fail('Source or test inventory differs');
 if(!Array.isArray(report?.groups)||report.groups.length!==groups.length)fail('Group inventory differs');
 for(const [i,g] of groups.entries()){
  try{const saved=report?.groups?.[i],bytes=read(g.id+'.log'),log=bytes.toString('utf8'),summary=parseSummary(log),skip=auditSkips(log,summary.skipped);for(const k of Object.keys(totals))totals[k]+=summary[k];skips.push(...skip.names);
   if(!saved||saved.id!==g.id||!same(saved.files,g.files)||saved.exitCode!==0||saved.signal!==null||saved.passed!==true||saved.logSha256!==hash(bytes)||!same(saved.summary,summary)||!same(saved.skipAudit,skip)||summary.fail||summary.cancelled||summary.todo||!skip.passed)fail('Group evidence differs: '+g.id);
  }catch(e){fail('Unreadable or invalid group evidence: '+g.id);}
 }
 if(new Set(skips).size!==skips.length||!same(report?.totals,totals))fail('Aggregate results or skip policy differ');
 return {status:failures.length?'incomplete':'byte-integrity-matched',sourceDigest:digest,sourceFiles:Object.keys(source).length,testFiles:Object.keys(testHashes).length,totals,failures,independentApproval:false,productionAuthorized:false,note:'Matches local source bytes and recorded log summaries only. Does not authenticate who ran the tests, replace rerunning regression, inspect installed dependencies or certify production.'};
}
