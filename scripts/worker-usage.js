// Read-only provider adapter for the Cineorder account. The caller supplies the
// authorized Cloudflare request transport. Credentials never enter the output.
import {historicalLimits} from './operations-capacity-review.js';
import {incidentReadiness,incidentTemplate} from './incident-readiness.js';
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const pin='97cfa735-8792-477e-9a82-f75b54e9836c';
const valid=x=>Number.isSafeInteger(x)&&x>=0;
function requireValue(ok){if(!ok)throw Error('Missing or inconsistent Worker evidence');}
export async function captureUsage(cloudflare,accountId,now=Date.now()){
 requireValue(/^[a-f0-9]{32}$/.test(accountId)&&valid(now));
 const end=new Date(Math.floor((now-600000)/60000)*60000),start=new Date(end);
 start.setUTCHours(0,0,0,0);
 requireValue(start<end&&start.toISOString().slice(0,10)===new Date(now).toISOString().slice(0,10));
 const query="query($id:String!, $start:Time!, $end:Time!){viewer{accounts(filter:{accountTag:$id}){byWorker:workersInvocationsAdaptive(limit:100,filter:{datetime_geq:$start,datetime_lt:$end}){dimensions{scriptName} sum{requests errors subrequests}} workersInvocationsAdaptive(limit:1,filter:{datetime_geq:$start,datetime_lt:$end}){sum{requests errors subrequests}} d1AnalyticsAdaptiveGroups(limit:1,filter:{datetime_geq:$start,datetime_lt:$end}){sum{rowsRead rowsWritten}}}}}";
 const r=await cloudflare.request({method:'POST',path:'/graphql',body:{query,variables:{id:accountId,start:start.toISOString(),end:end.toISOString()}}});
 const accounts=(r.data??r.result)?.viewer?.accounts;
 requireValue(r.errors===null&&accounts?.length===1);
 const d=await cloudflare.request({method:'GET',path:'/accounts/'+accountId+'/d1/database',query:{per_page:100}});
 const w=await cloudflare.request({method:'GET',path:'/accounts/'+accountId+'/workers/scripts/cineorder-v3-public/deployments'});
 const metrics=accounts[0];
 const byWorker=metrics.byWorker.map(x=>({guest:x.dimensions.scriptName==='cineorder-v3-public',sum:x.sum}));
 const result={start:start.toISOString(),end:end.toISOString(),metrics:{byWorker,
  workersInvocationsAdaptive:metrics.workersInvocationsAdaptive,d1AnalyticsAdaptiveGroups:metrics.d1AnalyticsAdaptiveGroups},errors:null,
  databases:d.result.map(x=>x.file_size),total:d.result_info.total_count,versions:w.result.deployments[0].versions};
 assessUsage(result,now);
 return result;
}
export function assessUsage(snapshot,now=Date.now()){
 const {start,end,metrics,errors,databases,total,versions}=snapshot;
 const from=Date.parse(start),to=Date.parse(end);
 requireValue(valid(now)&&valid(from)&&valid(to)&&new Date(from).toISOString()===start&&new Date(to).toISOString()===end&&
  from%86400000===0&&to>from&&to-from<=86400000&&to<=now&&errors===null);
 requireValue(Array.isArray(versions)&&versions.length===1&&versions[0].version_id===pin&&versions[0].percentage===100);
 const {byWorker,workersInvocationsAdaptive:all,d1AnalyticsAdaptiveGroups:d1}=metrics;
 requireValue(Array.isArray(byWorker)&&byWorker.length<100&&byWorker.filter(x=>x.guest===true).length===1&&
  Array.isArray(all)&&all.length===1&&Array.isArray(d1)&&d1.length<=1);
 for(const row of byWorker)requireValue(typeof row.guest==='boolean'&&row.sum.errors<=row.sum.requests);
 for(const k of ['requests','errors','subrequests']){
  requireValue(valid(all[0].sum[k])&&byWorker.every(x=>valid(x.sum[k]))&&byWorker.reduce((n,x)=>n+x.sum[k],0)===all[0].sum[k]);
 }
 requireValue(Array.isArray(databases)&&valid(total)&&databases.length===total&&databases.every(valid)&&valid(databases.reduce((a,b)=>a+b,0)));
 if(d1.length)requireValue(valid(d1[0].sum.rowsRead)&&valid(d1[0].sum.rowsWritten));
 const guest=byWorker.find(x=>x.guest).sum;
 const usage={workerRequests:all[0].sum.requests,d1RowsRead:d1[0]?.sum.rowsRead??null,d1RowsWritten:d1[0]?.sum.rowsWritten??null,
  databaseSlots:total,databaseMB:Math.max(0,...databases)/1e6,aggregateStorageMB:databases.reduce((a,b)=>a+b,0)/1e6};
 const warnings=[],pause=[],unknown=['buildMinutes','assetFiles'];
 for(const [key,value] of Object.entries(usage)){
  if(value===null){unknown.push(key);continue;}
  const ratio=value/historicalLimits[key].limit;
  if(ratio>=.8)pause.push(key);else if(ratio>=.6)warnings.push(key);
 }
 const stale=now-to>3600000||new Date(now).toISOString().slice(0,10)!==start.slice(0,10);
 const scenario=incidentTemplate();
 if(pause.length)scenario.signals.quota='critical';
 else if(warnings.length)scenario.signals.quota='degraded';
 if(guest.errors>0)scenario.signals.availability=guest.requests===guest.errors?'critical':'degraded';
 const incident=incidentReadiness(scenario);
 return {start,end,stale,guest,usage,unknown,warnings,pause,incident,thresholds:'historical planning limits',
  planVerified:false,accountHeadroomVerified:false,productionAuthorized:false,serviceActivationAuthorized:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const file=process.argv[2],stat=statSync(file);
 requireValue(stat.isFile()&&stat.size<=65536);
 const report=assessUsage(JSON.parse(readFileSync(file)));
 console.log(JSON.stringify(report,null,2));
 if(report.stale||report.pause.length||report.warnings.length||report.guest.errors||report.unknown.length)process.exitCode=1;
}
