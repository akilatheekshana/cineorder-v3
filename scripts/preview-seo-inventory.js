// Offline preview inventory. Never emits a sitemap, canonical, indexing directive or deployment.
import {pathToFileURL} from 'node:url';
import worker from '../src/worker.js';
import {local,titles} from '../src/site.js';
import {episodes} from '../src/editorial.js';
const origin='https://preview-audit.invalid';
// Controlled renderer contract, not a general-purpose HTML parser. Any additional
// head element requires explicit review before the preview can pass this gate.
export function approvedPreviewHead(body){
 const heads=[...body.matchAll(/<head(?:\s[^>]*)?>[\s\S]*?<\/head\s*>/gi)];
 if(heads.length!==1)return false;
 return /^<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="[^"<>]+"><title>[^<>]+<\/title><link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg"><link rel="stylesheet" href="\/assets\/foundation\.css"><script defer src="\/assets\/foundation\.js"><\/script><\/head>$/.test(heads[0][0]);
}

export function previewRoutes(){return ['/', '/universes','/watch-orders','/release-radar','/about.html','/faq.html','/how-to-watch.html',...local.map(g=>'/guides/'+g.id+'.html'),...titles.map(({e})=>'/title/'+e.id),...episodes.map(e=>'/episode/'+e.id)];}
export async function previewInventory(routes=previewRoutes(),fetcher=worker.fetch){
 const seen=new Set(),titlesByValue=new Map(),descriptionsByValue=new Map(),rows=[],failures=[];
 for(const route of routes){if(!/^\/(?!\/)[a-z0-9./-]*$/.test(route)||route.includes('..')||seen.has(route))throw Error('Invalid or duplicate preview route: '+route);seen.add(route);
  const res=await fetcher(new Request(origin+route)),body=await res.text(),head=body.split('</head>')[0];
  const title=/<title>([^<]*)<\/title>/.exec(head)?.[1]||'',description=/<meta name="description" content="([^"]*)">/.exec(head)?.[1]||'';
  if(res.status!==200||!approvedPreviewHead(body)||!title||!description||!head.includes('<meta name="robots" content="noindex,nofollow">')||res.headers.get('X-Robots-Tag')!=='noindex, nofollow'||res.headers.get('Cache-Control')!=='no-store'||!res.headers.get('Content-Security-Policy')||/rel=["']canonical["']|application\/ld\+json/i.test(head))failures.push(route);
  const add=(m,k)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(route);};add(titlesByValue,title);add(descriptionsByValue,description);
  rows.push({route,title,description,status:res.status});
 }
 const duplicateGroups=m=>[...m].filter(([k,v])=>k&&v.length>1).map(([value,routes])=>({value,routes}));
 return {status:'offline-preview-only',indexingAuthorized:false,routes:rows.length,failures,duplicateTitles:duplicateGroups(titlesByValue),duplicateDescriptions:duplicateGroups(descriptionsByValue),rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const result=await previewInventory();console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;}
