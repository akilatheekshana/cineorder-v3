// Offline response-size audit, not network performance or production acceptance.
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {expandedPreviewRoutes} from './preview-expanded-inventory.js';
import worker from '../src/worker.js';
export function payloadRoutes(){return [...expandedPreviewRoutes(),'/search','/compare','/credits','/source-directory','/watchlist','/data-vault','/assets/foundation.css','/assets/foundation.js'];}
export async function payloadAudit(routes=payloadRoutes(),fetcher=worker.fetch){
 const origin='https://audit.invalid',seen=new Set(),rows=[],failures=[];
 for(const route of routes){if(!/^\/(?!\/)[a-z0-9./-]*$/.test(route)||route.includes('..')||seen.has(route))throw Error('Invalid or duplicate audit route');seen.add(route);
  const res=await fetcher(new Request(origin+route)),body=Buffer.from(await res.arrayBuffer());
  if(res.status!==200||res.headers.get('X-Robots-Tag')!=='noindex, nofollow'||res.headers.get('Cache-Control')!=='no-store'||!res.headers.get('Content-Security-Policy'))failures.push(route);
  rows.push({route,type:res.headers.get('Content-Type'),status:res.status,rawBytes:body.length,gzipBytes:gzipSync(body).length});
 }
 rows.sort((a,b)=>b.rawBytes-a.rawBytes||a.route.localeCompare(b.route,'en'));
 return {status:'offline-preview-only',productionAcceptance:false,scope:rows.length,failures,largest:rows.slice(0,20),rows,note:'Raw response bytes and locally computed gzip sizes; actual network transfer, browser performance and caching are not measured.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const result=await payloadAudit();console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;}
