// Offline scenario planner, not live billing evidence or service authorization.
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
// Historical proposed planning limits from docs/PHASE06-A2-ADR-R126.md.
// These are deliberately not asserted as the current provider contract.
export const historicalLimits=Object.freeze({
 workerRequests:Object.freeze({limit:100000,unit:'requests/day'}),
 d1RowsRead:Object.freeze({limit:5000000,unit:'rows/day'}),
 d1RowsWritten:Object.freeze({limit:100000,unit:'rows/day'}),
 databaseMB:Object.freeze({limit:500,unit:'MB/database'}),
 aggregateStorageMB:Object.freeze({limit:5000,unit:'MB/account'}),
 databaseSlots:Object.freeze({limit:10,unit:'databases/account'}),
 buildMinutes:Object.freeze({limit:3000,unit:'minutes/month'}),
 assetFiles:Object.freeze({limit:20000,unit:'files/version'})
});
const keys=Object.keys(historicalLimits);
const exact=(v,expected)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===expected.length&&expected.every(k=>Object.hasOwn(v,k));
const validNumber=(value,key)=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=Number.MAX_SAFE_INTEGER&&(['databaseMB','aggregateStorageMB','buildMinutes'].includes(key)||Number.isSafeInteger(value));
export function capacityTemplate(){return {schema:1,mode:'offline-hypothetical',metrics:Object.fromEntries(keys.map(k=>[k,{used:null,additional:null}]))};}
export function capacityReview(scenario){
 if(!exact(scenario,['schema','mode','metrics'])||scenario.schema!==1||scenario.mode!=='offline-hypothetical'||!exact(scenario.metrics,keys))throw Error('Invalid scenario: use the exact offline template');
 const rows=keys.map(key=>{
  const {limit,unit}=historicalLimits[key],row=scenario.metrics[key];
  if(!exact(row,['used','additional'])||!['used','additional'].every(k=>row[k]===null||validNumber(row[k],key)))throw Error('Invalid metric: '+key);
  const {used,additional}=row,projected=used===null||additional===null?null:used+additional;
  if(projected!==null&&projected>Number.MAX_SAFE_INTEGER)throw Error('Metric total too large: '+key);
  const warnAt=limit*.6,pauseAt=limit*.8;
  const state=projected===null?'unknown':projected>limit?'over-ceiling':projected>=pauseAt?'pause':projected>=warnAt?'warning':'below-warning';
  return {key,unit,historicalLimit:limit,warnAt,pauseAt,used,additional,projected,state,remaining:projected===null?null:limit-projected,optionalHeadroom:projected===null?null:Math.max(0,pauseAt-projected)};
 });
 const counts=Object.fromEntries(['unknown','over-ceiling','pause','warning','below-warning'].map(s=>[s,rows.filter(r=>r.state===s).length]));
 const blockers=[];
 if(counts.unknown)blockers.push('Missing scenario values; do not assume zero usage.');
 if(counts['over-ceiling']||counts.pause)blockers.push('Projected usage reaches the historical optional-work pause threshold or exceeds the historical ceiling.');
 if(counts.warning)blockers.push('Projected usage reaches the historical warning threshold.');
 blockers.push('Current product terms, applicable limits, actual account-wide usage, billing plan and owner approval require separate verification.');
 return {status:'scenario-only',reference:'ADR-006 R126 (historical proposal; not verified current provider limits)',metrics:rows,counts,blockers,planVerified:false,liveUsageVerified:false,costCertified:false,serviceActivationAuthorized:false,productionAuthorized:false,note:'Inputs are hypothetical and must use the same accounting period and scope as each metric. No quota is reserved or enforced; remaining values are arithmetic only. Actual account-wide usage, shared resources, index writes, build billing and service eligibility may differ.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [op,file,...extra]=process.argv.slice(2);let result;
 if(op==='--template'&&!file)result=capacityTemplate();
 else if(op==='--review'&&file&&!extra.length){if(!statSync(file).isFile()||statSync(file).size>65536)throw Error('Use a regular scenario JSON file of at most 64 KiB');result=capacityReview(JSON.parse(readFileSync(file,'utf8')));}
 else throw Error('Use --template or --review scenario.json');
 console.log(JSON.stringify(result,null,2));
}
