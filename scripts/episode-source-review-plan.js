// Offline planning against the named historical ledger, never live source verification.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {episodes,episodeFacts} from '../src/editorial.js';
import {collectSources} from './episode-source-check.js';
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const validUrl=v=>{try{const u=new URL(v);return typeof v==='string'&&u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}};
export function sourceReviewPlan(current,ledger,size=10){
 if(!Number.isSafeInteger(size)||size<1||size>50||!Array.isArray(current)||!Array.isArray(ledger?.rows))throw Error('Invalid source review plan input');
 const known=new Map();for(const r of ledger.rows){if(!r||!validUrl(r.url)||known.has(r.url)||!['active','retired'].includes(r.scope)||typeof r.status!=='string'||r.httpStatus!==null||!Array.isArray(r.currentEpisodeIds)||new Set(r.currentEpisodeIds).size!==r.currentEpisodeIds.length||r.currentEpisodeCount!==r.currentEpisodeIds.length||(r.scope==='retired')!==(r.currentEpisodeCount===0))throw Error('Invalid source ledger row');known.set(r.url,r);}
 const seen=new Set(),pending=[];let matched=0,retrieved=0;
 for(const r of current){if(!r||!validUrl(r.url)||seen.has(r.url)||!Array.isArray(r.episodeIds)||!r.episodeIds.length||new Set(r.episodeIds).size!==r.episodeIds.length||r.episodeIds.some(id=>typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,127}$/.test(id)))throw Error('Invalid current source inventory');seen.add(r.url);
  const prior=known.get(r.url),ids=[...r.episodeIds].sort(cmp),exact=prior?.scope==='active'&&prior.currentEpisodeIds.length===ids.length&&[...prior.currentEpisodeIds].sort(cmp).every((id,i)=>id===ids[i]);
  if(exact)matched++;
  if(exact&&prior.status==='retrieved'){retrieved++;continue;}
  pending.push({url:r.url,episodeIds:ids,ledgerStatus:prior?.status??null,mapping:!prior?'not-in-ledger':exact?'exact':'changed-since-ledger'});
 }
 const remaining=[...pending],covered=new Set(),batches=[];
 while(remaining.length){const selected=[],within=new Set();while(selected.length<size&&remaining.length){const marginal=r=>r.episodeIds.filter(id=>!covered.has(id)).length;remaining.sort((a,b)=>marginal(b)-marginal(a)||b.episodeIds.length-a.episodeIds.length||cmp(a.url,b.url));const row=remaining.shift(),newEpisodes=marginal(row);for(const id of row.episodeIds){covered.add(id);within.add(id);}selected.push({...row,newEpisodes});}
  batches.push({id:'batch-'+(batches.length+1),sources:selected,distinctEpisodes:within.size,cumulativeDistinctEpisodes:covered.size});
 }
 return {scope:'current episode source inventory compared with saved episode-review ledger',status:'offline-review-plan',size,currentUrls:current.length,exactLedgerMatches:matched,recordedRetrieved:retrieved,pendingUrls:pending.length,notInLedger:pending.filter(r=>r.mapping==='not-in-ledger').length,changedMappings:pending.filter(r=>r.mapping==='changed-since-ledger').length,distinctPendingEpisodes:covered.size,batches,liveHttpMeasured:false,factualAccuracyVerified:false,publicationAuthorized:false,commercialClearance:false,note:'Ranks by additional distinct episode coverage, then total linked episodes, then URL. A source missing from this ledger may have other recorded research. Retrieval is not claim verification. All batches remain private draft review work.'};
}
export function currentSourceReviewPlan(size=10){return sourceReviewPlan(collectSources(episodes,episodeFacts),JSON.parse(readFileSync(new URL('../docs/EPISODE-SOURCE-REVIEW.json',import.meta.url),'utf8')),size);}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(currentSourceReviewPlan(process.argv[2]===undefined?10:Number(process.argv[2])),null,2));
