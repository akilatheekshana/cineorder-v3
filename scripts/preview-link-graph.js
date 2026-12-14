// Offline discoverability inventory, not a crawler or publication workflow.
import {pathToFileURL} from 'node:url';
import {previewRoutes} from './preview-seo-inventory.js';
import worker from '../src/worker.js';
const origin='https://preview-audit.invalid';
const decode=s=>s.replace(/&(?:amp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"})[x]);
export async function previewLinkGraph(routes=previewRoutes(),fetcher=worker.fetch){
 const scope=new Set(routes);if(scope.size!==routes.length||!scope.has('/')||routes.some(r=>!/^\/(?!\/)[a-z0-9./-]*$/.test(r)||r.includes('..')))throw Error('Invalid preview graph scope');
 const nodes=new Map(),failures=[];
 for(const route of routes){
  const res=await fetcher(new Request(origin+route)),html=await res.text(),out=new Set(),ids=new Set();
  if(res.status!==200||!res.headers.get('Content-Type')?.startsWith('text/html')||res.headers.get('X-Robots-Tag')!=='noindex, nofollow'||res.headers.get('Cache-Control')!=='no-store'||!res.headers.get('Content-Security-Policy'))failures.push({route,reason:'Preview response invariant'});
  for(const [,id] of html.matchAll(/\sid="([^"]+)"/g)){const value=decode(id);if(ids.has(value))failures.push({route,reason:'Duplicate element ID: '+value});ids.add(value);}
  const fragments=[];for(const [,href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)){
   const value=decode(href);if(!value.startsWith('/')&&!value.startsWith('#'))continue;
   try{const u=new URL(value,origin+route);if(u.origin!==origin||!scope.has(u.pathname))continue;
    // Query-controlled views are not proven by fetching the base route; count only plain links.
    if(u.search)continue;
    if(u.pathname!==route)out.add(u.pathname);if(u.hash)fragments.push({dest:u.pathname,id:decodeURIComponent(u.hash.slice(1))});
   }catch{failures.push({route,reason:'Malformed scoped link'});}
  }
  nodes.set(route,{out,ids,fragments,inbound:new Set()});
 }
 for(const [route,node] of nodes){for(const dest of node.out)nodes.get(dest).inbound.add(route);for(const {dest,id} of node.fragments)if(!nodes.get(dest).ids.has(id))failures.push({route,reason:'Missing scoped fragment '+dest+'#'+id});}
 const depth=new Map([['/',0]]),queue=['/'];for(let i=0;i<queue.length;i++){const route=queue[i];for(const dest of nodes.get(route).out)if(!depth.has(dest)){depth.set(dest,depth.get(route)+1);queue.push(dest);}}
 const rows=[...nodes].map(([route,n])=>({route,inbound:n.inbound.size,outbound:n.out.size,depth:depth.get(route)??null}));
 return {status:'offline-preview-only',indexingAuthorized:false,routes:rows.length,reachable:depth.size,unreachable:rows.filter(r=>r.depth===null).map(r=>r.route),zeroInbound:rows.filter(r=>r.route!=='/'&&!r.inbound).map(r=>r.route),maxDepth:Math.max(...depth.values()),edges:rows.reduce((n,r)=>n+r.outbound,0),failures,rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const result=await previewLinkGraph();console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;}
