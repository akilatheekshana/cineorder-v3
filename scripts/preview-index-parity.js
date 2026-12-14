// Compare an extracted verified baseline with the new static indexes, offline only.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {searchCatalogue,searchCandidateCount,searchOptions} from '../src/search.js';
import {releaseRecordRoutes} from './preview-release-record-audit.js';
import {journeyRoutes} from './preview-film-journey-audit.js';
import {comparisonRoutes} from './preview-order-comparison-audit.js';
import worker from '../src/worker.js';
export async function indexParity(baseline){
 const load=p=>import(pathToFileURL(resolve(baseline,'src',p)).href),oldSearch=(await load('search.js')).searchCatalogue,oldWorker=(await load('worker.js')).default;
 const facets=[{},...Object.entries({type:searchOptions.types.map(x=>x[0]),year:searchOptions.years,universe:searchOptions.universes.map(x=>x[0]),genre:searchOptions.genres,runtime:searchOptions.runtime.map(x=>x[0]),season:searchOptions.seasons,episode:searchOptions.episodeNumbers}).flatMap(([k,values])=>values.map(v=>({[k]:String(v)}))),{type:'film',year:'2022',universe:'avatar'},{type:'episode',universe:'star-wars',season:'1',episode:'1'},{type:'episode',year:'2022'},{type:'invalid'},{genre:'Science fiction',runtime:'91to120'}];
 const queries=['','Star Wars','A New Hope','Jmes Cameron','James Cameron','S01E01','the dark','<script>','🚀'];
 const failures=[],searches=[];for(const f of facets)for(const q of queries){const previous=oldSearch(q,f),next=searchCatalogue(q,f);if(JSON.stringify(previous)!==JSON.stringify(next))failures.push({query:q,filters:f});searches.push({query:q,filters:f,baselineCandidates:1278,indexedCandidates:searchCandidateCount(f),matches:next.length});}
 const routes=[...releaseRecordRoutes(),...journeyRoutes(),...comparisonRoutes(),'/watchlist','/data-vault','/assets/foundation.css','/assets/foundation.js','/search?q=James+Cameron&type=film&year=2022&universe=avatar','/movies?genre=Science+fiction&runtime=91to120','/search?type=episode&universe=star-wars&season=1&episode=1'];
 for(const route of routes){const req=new Request('https://audit.invalid'+route),a=await oldWorker.fetch(req),b=await worker.fetch(req);if(a.status!==b.status||JSON.stringify([...a.headers])!==JSON.stringify([...b.headers])||await a.text()!==await b.text())failures.push({route});}
 return {status:'offline-parity-only',searchCases:searches.length,routeCases:routes.length,failures,baselineCandidates:searches.reduce((n,r)=>n+r.baselineCandidates,0),indexedCandidates:searches.reduce((n,r)=>n+r.indexedCandidates,0),examples:searches.filter(r=>r.query===''&&Object.keys(r.filters).length>1),note:'Candidate rows before final filtering and ranking, not measured response times. Body and header parity applies only to the listed offline requests.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){if(!process.argv[2])throw Error('Provide an extracted verified baseline directory');const r=await indexParity(process.argv[2]);console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
