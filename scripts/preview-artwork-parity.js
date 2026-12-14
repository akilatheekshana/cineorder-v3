// Offline comparison of generated SVG attributes and response sizes, not browser or network performance.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {releaseRecordRoutes} from './preview-release-record-audit.js';
import {journeyRoutes} from './preview-film-journey-audit.js';
import {comparisonRoutes} from './preview-order-comparison-audit.js';
import {genreRoutes} from './preview-genre-audit.js';
import worker from '../src/worker.js';
// Expand only groups introduced by the solid-fill optimization. The leaf opacity must remain individual.
export function expandSolidFillGroups(html){return html.replace(/<g fill="(#[0-9a-fA-F]{6})">((?:<(?:circle|ellipse) [^<>]+\/>)+)<\/g>/g,(whole,fill,body)=>{
 const shapes=[...body.matchAll(/<(?:circle|ellipse) [^<>]+\/>/g)].map(m=>m[0]);
 if(!shapes.length||shapes.some(s=>/\bfill=/.test(s)||!s.includes(' opacity=')))return whole;
 return shapes.map(s=>s.replace(' opacity=',' fill="'+fill+'" opacity=')).join('');
});}
export function artworkParityRoutes(){return [...releaseRecordRoutes(),...journeyRoutes(),...comparisonRoutes(),'/route-planner',...genreRoutes(),'/watchlist','/data-vault','/assets/foundation.css','/assets/foundation.js'];}
export async function artworkParity(baseline){
 const oldWorker=(await import(pathToFileURL(resolve(baseline,'src/worker.js')).href)).default;
 const routes=artworkParityRoutes(),failures=[],rows=[];if(new Set(routes).size!==routes.length)throw Error('Duplicate route scope');
 for(const route of routes){const request=new Request('https://audit.invalid'+route),a=await oldWorker.fetch(request),b=await worker.fetch(request),old=await a.text(),next=await b.text();
  if(a.status!==b.status||JSON.stringify([...a.headers])!==JSON.stringify([...b.headers])||old!==expandSolidFillGroups(next))failures.push(route);
  rows.push({route,before:Buffer.byteLength(old),after:Buffer.byteLength(next),gzipBefore:gzipSync(old).length,gzipAfter:gzipSync(next).length});
 }
 const totals=rows.reduce((a,r)=>({before:a.before+r.before,after:a.after+r.after,gzipBefore:a.gzipBefore+r.gzipBefore,gzipAfter:a.gzipAfter+r.gzipAfter}),{before:0,after:0,gzipBefore:0,gzipAfter:0});
 return {status:'offline-markup-parity-only',scope:routes.length,changed:rows.filter(r=>r.before!==r.after).length,failures,totals,examples:rows.filter(r=>['/','/movies','/search','/guides/star-wars.html','/title/star-wars-1'].includes(r.route)),note:'Exact expanded-markup and header parity; raw response bytes and locally computed gzip, not actual transfers or browser rendering.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){if(!process.argv[2])throw Error('Provide extracted verified baseline');const r=await artworkParity(process.argv[2]);console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
