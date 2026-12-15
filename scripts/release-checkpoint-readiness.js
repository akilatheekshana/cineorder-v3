// Milestone handoff: local evidence must match the same source. All release approvals remain held.
import {createHash} from 'node:crypto';
import {lstatSync,readFileSync,realpathSync} from 'node:fs';
import {resolve,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {releaseReadiness} from './release-readiness-review.js';
import {verifyOfflineAuditBundle} from './offline-audit-bundle.js';
import {sourceInventory,sourceDigest} from './regression-evidence.js';
const root=fileURLToPath(new URL('..',import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const held={productionAuthorized:false,indexingAuthorized:false,monetizationAuthorized:false,accountActivationAuthorized:false,independentApproval:false,browserPerformanceVerified:false};
function regressionPin(checkout,path){
 const dir=realpathSync(path),rel=relative(checkout,dir);if(!rel||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)))throw Error('Regression evidence directory must be outside checkout');
 const file=resolve(dir,'report.json'),st=lstatSync(file);if(!st.isFile()||st.size>16*1024*1024)throw Error('Invalid regression manifest file');return hash(readFileSync(file));
}
export function releaseCheckpointReadiness(regressionDirectory,auditDirectory,regressionSha256,auditSha256,checkout=root){
 if(!hex(regressionSha256)||!hex(auditSha256))throw Error('Both externally retained manifest SHA-256 pins are required');
 checkout=realpathSync(checkout);const before=sourceInventory(checkout),digest=sourceDigest(before),failures=[];
 let regression=null,audits=null,handoff=null;
 try{if(regressionPin(checkout,regressionDirectory)!==regressionSha256)throw Error('Regression manifest pin differs');handoff=releaseReadiness(regressionDirectory,checkout);regression=handoff.regression;
  if(regression.status!=='byte-integrity-matched'||regression.sourceDigest!==digest||regressionPin(checkout,regressionDirectory)!==regressionSha256)throw Error('Regression evidence does not match the checkpoint');
 }catch(e){failures.push({stage:'regression',reason:String(e.message).slice(0,240)});}
 try{audits=verifyOfflineAuditBundle(auditDirectory,auditSha256,checkout);if(audits.sourceDigest!==digest)throw Error('Audit source digest differs');}catch(e){failures.push({stage:'audits',reason:String(e.message).slice(0,240)});}
 if(JSON.stringify(sourceInventory(checkout))!==JSON.stringify(before))failures.push({stage:'source',reason:'Source changed while verifying checkpoint'});
 return {schema:1,status:failures.length?'checkpoint-evidence-incomplete-release-held':'checkpoint-evidence-matched-release-held',sourceDigest:digest,sourceFiles:Object.keys(before).length,regressionManifestSha256:regressionSha256,auditManifestSha256:auditSha256,regression,audits,checks:handoff?.checks??null,counts:{pendingAcceptance:handoff?.counts.pendingAcceptance??null},failures,...held,note:'Pinned local evidence only. Missing, stale or altered reports fail closed. No real browser, hosted runtime, rights review, production smoke test or independent acceptance is certified; no approval or deployment is performed.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [regression,audits,regressionPin,auditPin,...rest]=process.argv.slice(2);if(!regression||!audits||!regressionPin||!auditPin||rest.length)throw Error('Use REGRESSION_DIRECTORY AUDIT_DIRECTORY REGRESSION_MANIFEST_SHA256 AUDIT_MANIFEST_SHA256');const r=releaseCheckpointReadiness(regression,audits,regressionPin,auditPin);console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
