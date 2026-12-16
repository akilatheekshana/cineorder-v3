// Local, non-deployable review. No public host, crawler access, network requests
// or redirects. The HTML body and response protections must survive the overlay.
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {compileSearchRelease} from './compile-search-release.js';
import {approvedPreviewHead} from './preview-seo-inventory.js';
import {guestReferences,verifyAssets} from './guest-resources.js';
import {seoReviewScope} from './seo-release-review.js';
import {guestRuntime} from './guest-runtime.js';
const local='https://review.invalid',origin='https://cineorder.top';
const hash=text=>createHash('sha256').update(text).digest('hex');
export async function searchRehearsal(runtime,options={},inspect){
 const resources=await verifyAssets(runtime);
 const candidate=await compileSearchRelease({...options,fetcher:runtime.fetch});
 const integrity=path=>resources.find(r=>r.path===path).integrity;
 const pages=new Map(candidate.pages.map(p=>[p.path,p]));
 const aliases=new Map(candidate.aliases.map(r=>[r.path,r.preferredPath]));
 const blocked=(status)=>new Response(null,{status,headers:{'cache-control':'no-store','x-robots-tag':'noindex, nofollow'}});
 const fetch=async request=>{
  const url=new URL(request.url);
  if(url.origin!==local||url.username||url.password||url.hash||request.headers.has('authorization')||request.headers.has('cookie'))return blocked(403);
  if(!['GET','HEAD'].includes(request.method))return blocked(405);
  const path=url.pathname,head=request.method==='HEAD';
  const response=await runtime.fetch(new Request(origin+path+url.search,{method:'GET'}));
  const h=new Headers(response.headers);
  if(response.redirected||h.has('location')||h.has('set-cookie')||h.get('x-robots-tag')!=='noindex, nofollow'||h.get('cache-control')!=='no-store'||!h.get('content-security-policy'))return blocked(503);
  const page=pages.get(aliases.get(path)??path);
  const send=(content,status=response.status)=>new Response(head?null:content,{headers:h,status});
  const asset=resources.find(r=>r.path===path);
  if(asset){
   const bytes=new Uint8Array(await response.arrayBuffer());
   if(response.status!==200||asset.sha256!==hash(bytes)||h.get('content-type')?.split(';')[0]!==asset.type||
      h.get('x-content-type-options')!=='nosniff')return blocked(503);
   return send(bytes);
  }
  if(!url.search&&path==='/sitemap.xml'){
   if(response.status!==404)return blocked(503);
   h.set('content-type','application/xml; charset=utf-8');
   return send(candidate.sitemap,200);
  }
  if(url.search)return send(response.body);
  if(!page){
   if(!inspect||!response.ok||!h.get('content-type')?.startsWith('text/html'))return send(response.body);
   const html=await response.text();
   inspect(path,html);
   return send(html);
  }
  if(response.status!==200||h.get('content-type')?.split(';')[0]!=='text/html')return blocked(503);
  const source=await response.text();
  if(!approvedPreviewHead(source)||hash(source)!==page.sourceSha256)return blocked(503);
  if(inspect&&!aliases.has(path))inspect(path,source);
  h.delete('content-length');h.delete('etag');h.delete('last-modified');
  const body=source.replace('</head>',()=>page.tags+'</head>')
   .replace('href="/assets/foundation.css"',s=>s+' integrity="'+integrity('/assets/foundation.css')+'"')
   .replace('src="/assets/foundation.js"',s=>s+' integrity="'+integrity('/assets/foundation.js')+'"');
  if(body.split('</head>')[1]!==source.split('</head>')[1])return blocked(503);
  return send(body);
 };
 return {fetch,resources,paths:[...pages.keys()],aliases:[...aliases],publicationAuthorized:false,indexingAuthorized:false};
}

export async function verifySearchRehearsal(runtime,output){
 const refs=guestReferences(),scope=new Set(seoReviewScope()),checked=new Set();
 const preview=await searchRehearsal(runtime,{},(path,html)=>{
  if(!scope.has(path)||checked.has(path))throw Error('Unexpected route '+path);
  refs.inspect(path,html);
  checked.add(path);
 });
 const get=p=>preview.fetch(new Request(local+p));
 const sitemap=await (await get('/sitemap.xml')).text();
 const links=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 if(links.length!==preview.paths.length||links.some((u,i)=>u!==origin+preview.paths[i]))throw Error('Sitemap mismatch');
 const seen=new Map(),titles=new Set(),descriptions=new Set();
 const counts={};
 for(const path of preview.paths){
  const res=await get(path),html=await res.text(),head=html.split('</head>')[0];
  const title=head.match(/<title>([^<]+)<\/title>/)?.[1],description=head.match(/name="description" content="([^"]+)"/)?.[1];
  if(!res.ok||!title||titles.has(title)||!description||descriptions.has(description)||
    !head.includes('<meta name="robots" content="noindex,nofollow">')||
    !head.includes('<link rel="canonical" href="'+origin+path+'">')||
    !head.includes('property="og:url" content="'+origin+path+'"')||
    head.split('rel="canonical"').length!==2)throw Error('Metadata mismatch '+path);
  titles.add(title);descriptions.add(description);
  seen.set(path,hash(html));
  const graph=head.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
  if(graph)for(const row of JSON.parse(graph[1])['@graph']){
   const key=row['@type'];counts[key]=(counts[key]??0)+1;
  }
 }
 for(const [path,target] of preview.aliases){
  const r=await get(path);
  if(r.status!==200||r.headers.has('location')||hash(await r.text())!==seen.get(target))throw Error('Alias mismatch '+path);
 }
 for(const p of scope)if(!seen.has(p)){
  const r=await get(p),body=await r.text();
  if(!r.ok||body.includes('rel="canonical"')||body.includes('application/ld+json'))throw Error('Unexpected metadata for held page '+p);
 }
 if(checked.size!==scope.size)throw Error('Incomplete page coverage');
 const ledger=refs.ledger(),summary=refs.summary();
 if(ledger.length!==summary.combined||ledger.filter(row=>row.occurrences).length!==summary.distinctLinks||
    ledger.some(row=>row.commercialClearance!==false||row.fieldRightsVerified!==false))throw Error('Incomplete reference reconciliation');
 if(output)writeFileSync(output,JSON.stringify({runtime:runtime.inventory,summary,ledger})+'\n',{flag:'wx'});
 return {ledgerSha256:hash(JSON.stringify(ledger)),resources:preview.resources,references:refs.summary(),runtime:runtime.inventory,pages:seen.size,aliases:preview.aliases.length,uniqueTitles:titles.size,
  uniqueDescriptions:descriptions.size,counts,indexingAuthorized:false,publicationAuthorized:false};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(JSON.stringify(await verifySearchRehearsal(await guestRuntime(),process.argv[2])));
}
