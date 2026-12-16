// Local publishing candidate only. No network, no deployment, no automatic approval.
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import worker from '../src/worker.js';
import {seoReviewScope,seoReviewRecord,seoReviewAliases} from './seo-release-review.js';
import {structuredReview} from './seo-structured-review.js';
import {approvedPreviewHead} from './preview-seo-inventory.js';
const origin='https://cineorder.top';
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|#39);/g,c=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"})[c]);
const digest=s=>createHash('sha256').update(s).digest('hex');
const url=p=>origin+p;
const routes=seoReviewScope();
const content=new Set(routes.filter(p=>seoReviewRecord(p).disposition==='content-review'));
export function renderSearchTags(page,graph){
 const canonical=url(page.path);
 const json=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
 const properties={'og:type':'website','og:site_name':'Cineorder.Top','og:url':canonical,'og:title':page.title,'og:description':page.description};
 return '<link rel="canonical" href="'+escape(canonical)+'">'+Object.entries(properties).map(([key,value])=>'<meta property="'+key+'" content="'+escape(value)+'">').join('')+
  '<meta name="twitter:card" content="summary">'+(graph.length?'<script type="application/ld+json">'+json+'</script>':'');
}
export async function compileSearchRelease({paths=[...content],lastModified=[],fetcher=worker.fetch,today=new Date().toISOString().slice(0,10)}={}){
 if(!Array.isArray(paths)||!paths.length||paths.some(p=>!content.has(p))||new Set(paths).size!==paths.length)throw Error('Invalid or held route');
 const dates=new Map(),pages=new Map();
 for(const {path,date,sourceSha256} of lastModified){
  if(!paths.includes(path)||dates.has(path)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>today||new Date(date).toISOString().slice(0,10)!==date||!/^[a-f0-9]{64}$/.test(sourceSha256))throw Error('Invalid modification evidence');
  dates.set(path,{date,sourceSha256});
 }
 const selected=[...paths].sort();
 for(const path of selected){
  const res=await fetcher(new Request(origin+path)),body=await res.text();
  if(res.status!==200||!res.headers.get('content-type')?.startsWith('text/html')||res.headers.get('x-robots-tag')!=='noindex, nofollow'||!approvedPreviewHead(body))throw Error('Invalid preview response '+path);
  const head=body.split('</head>')[0],title=decode(head.match(/<title>([^<]+)<\/title>/)[1]),description=decode(head.match(/name="description" content="([^"]+)"/)[1]);
  const sourceSha256=digest(body),evidence=dates.get(path);
  if(evidence&&evidence.sourceSha256!==sourceSha256)throw Error('Stale modification evidence');
  pages.set(path,{path,title,description,sourceSha256,lastmod:evidence?.date??null});
 }
 const typed=new Map(structuredReview().records.map(r=>[r.path,r]));
 for(const page of pages.values()){
  const record=typed.get(page.path),graph=[];
  if(record){
   const node={'@type':record.typeHint,'@id':url(page.path)+'#work',name:record.catalogueLabel,url:url(page.path)};
   const rel=record.relations;
   for(const [key,target] of [['partOfSeries',rel.seriesPath],['partOfSeason',rel.seasonPath]]){
    if(target&&pages.has(target))node[key]={'@id':url(target)+'#work','@type':typed.get(target).typeHint,name:typed.get(target).catalogueLabel};
   }
   if(rel.listedEpisodeNumber)node.episodeNumber=rel.listedEpisodeNumber;
   if(rel.listedSeasonNumber)node.seasonNumber=rel.listedSeasonNumber;
   graph.push(node);
  }
  const chain=[];
  for(let p=page.path;p;p=seoReviewRecord(p).parentPath){
   if(chain.includes(p))throw Error('Cyclic parent');
   if(pages.has(p))chain.unshift(p);
  }
  if(page.path!=='/'&&pages.has('/'))chain.unshift('/');
  if(chain.length>1)graph.push({'@type':'BreadcrumbList',itemListElement:chain.map((p,i)=>({'@type':'ListItem',position:i+1,name:p==='/'?'Cineorder.Top':typed.get(p)?.catalogueLabel??pages.get(p).title.replace(/ \| Cineorder\.Top$/,''),item:url(p)}))});
  page.tags=renderSearchTags(page,graph);
 }
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...pages.values()].map(p=>'<url><loc>'+escape(url(p.path))+'</loc>'+(p.lastmod?'<lastmod>'+p.lastmod+'</lastmod>':'')+'</url>').join('\n')+'\n</urlset>';
 const aliases=seoReviewAliases(routes).aliases.filter(a=>pages.has(a.preferredPath));
 return {publicationAuthorized:false,indexingAuthorized:false,structuredDataAuthorized:false,commercialClearance:false,pages:[...pages.values()],aliases,sitemap};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=await compileSearchRelease();
 if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(result),{flag:'wx',mode:0o600});
 console.log(JSON.stringify({pages:result.pages.length,aliases:result.aliases.length,indexingAuthorized:false}));
}
