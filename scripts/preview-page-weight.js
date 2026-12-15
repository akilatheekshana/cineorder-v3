// Offline document + declared asset inventory, not a browser/network performance measurement.
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {seoReviewScope} from './seo-release-review.js';
import worker from '../src/worker.js';
const origin='https://page-weight.invalid';
const attr=(tag,key)=>new RegExp('(?:^|\\s)'+key+'="([^"]*)"','i').exec(tag)?.[1]??null;
const decode=s=>s.replace(/&(?:amp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"})[x]);
const safe=p=>typeof p==='string'&&/^\/(?!\/)[a-z0-9./-]*$/.test(p)&&!p.includes('..');
const gates={productionAuthorized:false,browserPerformanceVerified:false};
export function declaredPageAssets(html){
 const assets=new Map(),issues=[];
 for(const [tag,kind] of html.matchAll(/<(link|script|img|source)\b[^>]*>/gi)){
  const type=kind.toLowerCase(),rel=attr(tag,'rel');
  if(type==='link'&&!['stylesheet','icon'].includes(rel))continue;
  if(attr(tag,'srcset')!==null){issues.push('Responsive source selection not modeled');continue;}
  const raw=attr(tag,type==='link'?'href':'src');if(!raw){if(type==='img'||type==='source')issues.push('Missing image source');continue;}
  const path=decode(raw);if(!safe(path)){issues.push('Unsupported asset reference');continue;}
  const role=type==='link'?rel:type==='script'?'script':'image',lazy=role==='image'&&attr(tag,'loading')==='lazy';
  const previous=assets.get(path);if(previous&&previous.role!==role){issues.push('Conflicting asset roles: '+path);continue;}
  assets.set(path,{path,role,lazy:previous?previous.lazy&&lazy:lazy});
 }
 return {assets:[...assets.values()].sort((a,b)=>a.path.localeCompare(b.path,'en')),issues};
}
const bytes=(body,type)=>({raw:body.length,estimatedTransfer:/^(?:text\/|application\/(?:javascript|json)|image\/svg\+xml)/.test(type)?Math.min(body.length,gzipSync(body).length):body.length});
export async function pageWeightAudit({paths=seoReviewScope(),fetcher=worker.fetch}={}){
 if(!Array.isArray(paths)||new Set(paths).size!==paths.length||paths.some(p=>!safe(p)))throw Error('Invalid or duplicate page scope');
 const assets=new Map(),rows=[],failures=[];
 const inspect=async path=>{const r=await fetcher(new Request(origin+path)),body=Buffer.from(await r.arrayBuffer()),type=r.headers.get('content-type')??'';
  if(r.status!==200||r.headers.get('x-robots-tag')!=='noindex, nofollow'||r.headers.get('cache-control')!=='no-store'||!r.headers.get('content-security-policy'))throw Error('Unexpected preview response');return {body,type,...bytes(body,type)};};
 for(const path of paths){try{const page=await inspect(path);if(!page.type.startsWith('text/html'))throw Error('Unexpected page type');const html=page.body.toString('utf8'),declared=declaredPageAssets(html);for(const reason of declared.issues)failures.push({path,reason});
  const sum={raw:page.raw,estimatedTransfer:page.estimatedTransfer},lazy={raw:0,estimatedTransfer:0};
  for(const a of declared.assets){if(!assets.has(a.path)){const r=await inspect(a.path),valid=a.role==='script'?r.type.startsWith('text/javascript'):a.role==='stylesheet'?r.type.startsWith('text/css'):r.type.startsWith('image/');if(!valid)throw Error('Unexpected asset type: '+a.path);assets.set(a.path,{path:a.path,type:r.type,raw:r.raw,estimatedTransfer:r.estimatedTransfer,references:0});}const r=assets.get(a.path);r.references++;const dest=a.lazy?lazy:sum;dest.raw+=r.raw;dest.estimatedTransfer+=r.estimatedTransfer;}
  const dataCatalogueBytes=[...html.matchAll(/\sdata-catalogue="([^"]*)"/g)].reduce((n,m)=>n+Buffer.byteLength(m[1]),0);
  rows.push({path,document:{raw:page.raw,estimatedTransfer:page.estimatedTransfer},declaredInitial:sum,declaredLazy:lazy,dataCatalogueBytes,assetPaths:declared.assets.map(a=>a.path)});
 }catch(e){failures.push({path,reason:String(e.message).slice(0,200)});}}
 rows.sort((a,b)=>b.declaredInitial.estimatedTransfer-a.declaredInitial.estimatedTransfer||a.path.localeCompare(b.path,'en'));
 const distribution=key=>{const values=rows.map(key).sort((a,b)=>a-b);return Object.fromEntries([['min',0],['median',.5],['p90',.9],['p95',.95],['max',1]].map(([label,p])=>[label,values.length?values[Math.max(0,Math.ceil(values.length*p)-1)]:null]));};
 return {status:failures.length?'incomplete':'offline-page-weight-review',...gates,scope:paths.length,reviewed:rows.length,assets:[...assets.values()].sort((a,b)=>b.references-a.references||a.path.localeCompare(b.path,'en')),distribution:{documentRaw:distribution(r=>r.document.raw),initialRaw:distribution(r=>r.declaredInitial.raw),initialEstimatedTransfer:distribution(r=>r.declaredInitial.estimatedTransfer)},largest:rows.slice(0,20),rows,failures,note:'Controlled rendered HTML: document plus distinct declared non-lazy same-origin assets; lazy images counted separately. Gzip arithmetic for text/SVG, original bytes for other formats. No HTTP overhead, cache assumption, CSS-discovered assets, browser execution, memory, timing or Core Web Vitals measurement. Data catalogue bytes are already included in document bytes.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await pageWeightAudit();console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
