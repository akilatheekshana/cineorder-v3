// Offline owner incident triage. No network, service changes, or approval mechanism.
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const signals=['availability','progressIntegrity','privacy','commercialRights','quota','releaseAccuracy'];
const checks=['affectedScopeRecorded','evidencePreserved','knownGoodArchiveVerified','isolatedRecoveryVerified','publicRegressionVerified','privateAcceptanceVerified','independentReviewRecorded'];
const states=['unknown','normal','degraded','critical'];
const held={productionAuthorized:false,rollbackAuthorized:false,independentApproval:false,serviceChangesAuthorized:false};
const exact=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function incidentTemplate(){return {schema:1,mode:'offline-incident-scenario',signals:Object.fromEntries(signals.map(k=>[k,'unknown'])),checks:Object.fromEntries(checks.map(k=>[k,false]))};}
export function incidentReadiness(input){
 if(!exact(input,['schema','mode','signals','checks'])||input.schema!==1||input.mode!=='offline-incident-scenario'||!exact(input.signals,signals)||!exact(input.checks,checks)||signals.some(k=>!states.includes(input.signals[k]))||checks.some(k=>typeof input.checks[k]!=='boolean'))throw Error('Use exact incident scenario template');
 const affected=signals.filter(k=>['degraded','critical'].includes(input.signals[k])),unknown=signals.filter(k=>input.signals[k]==='unknown');
 const severity=signals.some(k=>input.signals[k]==='critical')?'critical':affected.length?'degraded':unknown.length?'unknown':'normal';
 const actions=[];
 if(severity!=='normal')actions.push('Hold optional changes; record affected scope and preserve existing evidence without collecting unnecessary personal data.');
 if(affected.includes('availability'))actions.push('Record affected routes and response evidence; compare against the last verified isolated checkpoint.');
 if(affected.includes('progressIntegrity'))actions.push('Avoid destructive recovery or import. Preserve existing data and verify recovery only in an isolated synthetic environment.');
 if(affected.includes('privacy'))actions.push('Escalate to the owner and independent reviewer; restrict access to incident evidence and assess notification obligations.');
 if(affected.includes('commercialRights'))actions.push('Hold affected material for rights review; preserve source references and obtain owner-approved handling.');
 if(affected.includes('quota'))actions.push('Pause optional work; verify actual account usage, current free-tier terms and billing before any service decision.');
 if(affected.includes('releaseAccuracy'))actions.push('Hold disputed release claims; recheck the source, territory and date precision.');
 if(unknown.length)actions.push('Resolve unknown signals from authorized evidence; absence of evidence is not a healthy state.');
 const pending=checks.filter(k=>!input.checks[k]);
 return {status:'offline-incident-review',severity,affected,unknown,actions,pendingChecks:pending,allChecksReported:pending.length===0,reviewState:severity==='normal'&&!pending.length?'scenario-complete-still-held':'review-required',...held,note:'Inputs are unverified owner-reported scenario values. Even all reported checks do not authorize a rollback, production change, account activation or independent acceptance. Never include credentials, personal progress, or raw private logs in this report.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [op,file,...rest]=process.argv.slice(2);let result;if(op==='--template'&&!file)result=incidentTemplate();else if(op==='--review'&&file&&!rest.length){const s=statSync(file);if(!s.isFile()||s.size>65536)throw Error('Use a regular scenario JSON file up to 64 KiB');result=incidentReadiness(JSON.parse(readFileSync(file,'utf8')));}else throw Error('Use --template or --review SCENARIO.json');console.log(JSON.stringify(result,null,2));}
