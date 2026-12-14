// Bounded offline audit of rendered internal anchor, shared asset and GET form destinations.
import {pathToFileURL} from 'node:url';
import {artworkParityRoutes} from './preview-artwork-parity.js';
import worker from '../src/worker.js';
const origin='https://destination-audit.invalid';
const decode=s=>s.replace(/&(?:amp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"})[x]);
export function destinationSeeds(){return [...artworkParityRoutes().filter(r=>!r.startsWith('/assets/')),'/title-directory'];}
export async function destinationAudit(seeds=destinationSeeds(),fetcher=worker.fetch){
 const pages=new Map(),targets=new Map(),failures=[];
 const assets=new Set(),forms=new Set();
 const fail=(route,reason)=>failures.push({route,reason});
 const inspect=async path=>{
  if(pages.has(path))return pages.get(path);
  const res=await fetcher(new Request(origin+path)),body=await res.text(),html=(res.headers.get('Content-Type')||'').startsWith('text/html');
  const info={status:res.status,html,type:res.headers.get('Content-Type')||'',ids:new Set(),body};pages.set(path,info);
  if(res.status!==200)fail(path,'Expected 200; received '+res.status);
  if(res.headers.get('X-Robots-Tag')!=='noindex, nofollow'||res.headers.get('Cache-Control')!=='no-store'||!res.headers.get('Content-Security-Policy'))fail(path,'Missing preview protection');
  if(html)for(const [,id] of body.matchAll(/\sid="([^"]+)"/g)){const value=decode(id);if(info.ids.has(value))fail(path,'Duplicate element ID: '+value);info.ids.add(value);}
  return info;
 };
 for(const seed of seeds){if(!/^\/(?!\/)[a-z0-9./-]*$/.test(seed)||seed.includes('..'))throw Error('Invalid seed');const page=await inspect(seed);if(!page.html)continue;
  for(const [,href] of page.body.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)){const value=decode(href);if(!value.startsWith('/')&&!value.startsWith('#'))continue;try{const u=new URL(value,origin+seed);if(u.origin!==origin)continue;const path=u.pathname+u.search,fragment=decodeURIComponent(u.hash.slice(1)),key=path+u.hash;if(!targets.has(key))targets.set(key,{path,fragment,from:seed});}catch{fail(seed,'Malformed internal link');}}
  for(const [tag] of page.body.matchAll(/<(link|script|form)\b([^>]*)>/gi)){
   const kind=/^<(link|script|form)\b/i.exec(tag)[1].toLowerCase(),attr=name=>new RegExp('\\b'+name+'="([^"]*)"','i').exec(tag)?.[1];
   const raw=attr(kind==='script'?'src':kind==='form'?'action':'href');if(!raw)continue;
   const value=decode(raw);if(!value.startsWith('/')&&!value.startsWith('#'))continue;
   try{const u=new URL(value,origin+seed);if(u.origin!==origin)continue;const path=u.pathname+u.search,fragment=decodeURIComponent(u.hash.slice(1));
    if(kind==='form'){if((attr('method')||'get').toLowerCase()!=='get')continue;forms.add(path+u.hash);const key=path+u.hash;if(!targets.has(key))targets.set(key,{path,fragment,from:seed});}
    else {const expected=kind==='script'?'text/javascript':attr('rel')==='stylesheet'?'text/css':attr('rel')==='icon'?'image/svg+xml':'';if(expected)assets.add(JSON.stringify([path,expected]));}
   }catch{fail(seed,'Malformed form or asset destination');}
  }
  page.body='';
 }
 for(const {path,fragment,from} of targets.values()){const page=await inspect(path);if(fragment&&page.status===200&&(!page.html||!page.ids.has(fragment)))fail(from,'Missing destination fragment: '+path+'#'+fragment);page.body='';}
 for(const key of assets){const [path,expected]=JSON.parse(key),page=await inspect(path);if(page.status===200&&!page.type.startsWith(expected))fail(path,'Unexpected asset content type: '+page.type);page.body='';}
 return {status:'offline-rendered-destination-audit',seedRoutes:seeds.length,uniqueTargets:targets.size,queryTargets:[...targets.values()].filter(x=>x.path.includes('?')).length,fragmentTargets:[...targets.values()].filter(x=>x.fragment).length,formTargets:forms.size,assetTargets:assets.size,checkedRequests:pages.size,failures,note:'Bounded one-hop internal rendered anchors including query and fragment targets, GET form actions and shared link/script assets. Form submissions, external sources, script-generated links and browser behavior are not tested.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await destinationAudit();console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
