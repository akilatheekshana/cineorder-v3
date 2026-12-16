// Local public regression only. Phase06 and independent acceptance remain separate gates.
import {createHash} from 'node:crypto';
import {sourceInventory,sourceDigest,verifyPublicEvidence} from './regression-evidence.js';
import {closeSync, mkdirSync, openSync, readFileSync, readdirSync, realpathSync, writeFileSync} from 'node:fs';
import {dirname, isAbsolute, relative, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
const media='phase04-publication-r107.test.js';
const hash=value=>createHash('sha256').update(value).digest('hex');
export function publicGroups(names,size=70){
 if(!Number.isSafeInteger(size)||size<1||size>100)throw Error('Invalid group size');
 const tests=names.filter(n=>n.endsWith('.test.js')&&!n.startsWith('phase06-')).sort();
 if(new Set(tests).size!==tests.length||tests.some(n=>!/^[a-zA-Z0-9._-]+\.test\.js$/.test(n)))throw Error('Invalid or duplicate test filename');
 if(!tests.includes(media))throw Error('Missing isolated media/publication test');
 const ordinary=tests.filter(n=>n!==media),groups=[];
 for(let i=0;i<ordinary.length;i+=size)groups.push({id:'group-'+(groups.length+1),files:ordinary.slice(i,i+size)});
 return [...groups,{id:'media',files:[media]}];
}
export function parsePublicSummary(log){
 const fields=['tests','pass','fail','cancelled','skipped','todo'],out={};
 for(const k of fields){const matches=[...log.matchAll(new RegExp('^# '+k+' (\\d+)\\r?$','gm'))];if(matches.length!==1)throw Error('Missing or ambiguous test summary: '+k);out[k]=Number(matches[0][1]);}
 if(!Object.values(out).every(Number.isSafeInteger)||out.tests<1||out.tests!==out.pass+out.fail+out.cancelled+out.skipped+out.todo)throw Error('Inconsistent test summary');
 return out;
}
// The two existing dependency-licence tests may skip when the build environment is absent.
const permittedSkips=new Set(['R108 nested licence notice evidence from installed packages','R106 installed dependency licence inventory in installed build environment']);
export function auditPublicSkips(log,expectedCount){
 const names=[...log.matchAll(/^ *ok \d+ - (.+?) # SKIP(?: .*?)?\r?$/gm)].map(m=>m[1]);
 const unexpected=names.filter((name,index)=>!permittedSkips.has(name)||names.indexOf(name)!==index);
 return {names,unexpected,countMatches:names.length===expectedCount,passed:names.length===expectedCount&&unexpected.length===0};
}
export function publicRegression(root,output){
 root=realpathSync(root);const target=resolve(output),parent=realpathSync(dirname(target)),dest=resolve(parent,target.split(sep).at(-1)),rel=relative(root,dest);
 if(!rel||(!rel.startsWith('..'+sep)&&rel!=='..'&&!isAbsolute(rel)))throw Error('Evidence directory must be outside checkout');
 const testNames=()=>readdirSync(resolve(root,'test'),{withFileTypes:true}).filter(e=>e.isFile()).map(e=>e.name);
 const groups=publicGroups(testNames()),files=groups.flatMap(g=>g.files),fingerprint=()=>Object.fromEntries(files.map(n=>[n,hash(readFileSync(resolve(root,'test',n)))]));
 const before=fingerprint(),sourceFiles=sourceInventory(root);mkdirSync(dest,{recursive:false});
 const report={scope:'public-only',node:process.version,files:before,sourceFiles,sourceDigest:sourceDigest(sourceFiles),groups:[],totals:{tests:0,pass:0,fail:0,cancelled:0,skipped:0,todo:0},privateAcceptanceComplete:false,productionAuthorized:false};
 for(const g of groups){const path=resolve(dest,g.id+'.log'),fd=openSync(path,'wx');let result;
  try{result=spawnSync(process.execPath,['--test','--test-reporter=tap','--test-concurrency=1',...g.files.map(n=>'test/'+n)],{cwd:root,stdio:['ignore',fd,fd],timeout:1800000});}finally{closeSync(fd);}
  const bytes=readFileSync(path),entry={...g,exitCode:result.status,signal:result.signal,logSha256:hash(bytes)};
  try{entry.summary=parsePublicSummary(bytes.toString('utf8'));entry.skipAudit=auditPublicSkips(bytes.toString('utf8'),entry.summary.skipped);for(const k of Object.keys(report.totals))report.totals[k]+=entry.summary[k];}catch{entry.summary=null;}
  entry.passed=result.status===0&&entry.summary!==null&&entry.summary.fail===0&&entry.summary.cancelled===0&&entry.summary.todo===0&&entry.skipAudit.passed;report.groups.push(entry);
  console.log(g.id+': '+(entry.summary?.pass??'unknown')+' passed; '+(entry.passed?'completed':'FAILED'));
 }
 report.sourceUnchanged=JSON.stringify(sourceFiles)===JSON.stringify(sourceInventory(root));
 report.inventoryUnchanged=JSON.stringify(groups)===JSON.stringify(publicGroups(testNames()))&&JSON.stringify(before)===JSON.stringify(fingerprint());
 const skipped=report.groups.flatMap(g=>g.skipAudit?.names??[]);report.skipPolicyPassed=new Set(skipped).size===skipped.length&&report.groups.every(g=>g.skipAudit?.passed===true);report.passed=report.sourceUnchanged&&report.inventoryUnchanged&&report.skipPolicyPassed&&report.groups.every(g=>g.passed);writeFileSync(resolve(dest,'report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const root=fileURLToPath(new URL('..',import.meta.url));if(process.argv.length===4&&process.argv[2]==='--verify'){const result=verifyPublicEvidence(root,process.argv[3],publicGroups,parsePublicSummary,auditPublicSkips);console.log(JSON.stringify(result,null,2));if(result.status!=='byte-integrity-matched')process.exitCode=1;}else{if(process.argv.length!==3)throw Error('Usage: node scripts/public-regression.js NEW_OUTPUT_DIRECTORY or --verify EVIDENCE_DIRECTORY');const report=publicRegression(root,process.argv[2]);console.log(JSON.stringify(report.totals));if(!report.passed)process.exitCode=1;}}
