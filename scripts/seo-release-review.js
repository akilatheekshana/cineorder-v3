// Draft-only release planning. Never emits a sitemap, canonical tag, JSON-LD or authorization.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import catalogue from '../src/catalogue.js';
import {titles,series} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import worker from '../src/worker.js';
import {currentPreviewSeeds} from './preview-current-audit.js';
const origin='https://seo-review.invalid';
const legacy=JSON.parse(readFileSync(new URL('../docs/V2-ARCHIVE-MIGRATION-FIXTURE.json',import.meta.url),'utf8'));
const rootAliases={'/index.html':'/','/universes.html':'/universes','/watchlist.html':'/watchlist','/data-vault.html':'/data-vault','/watch-orders.html':'/watch-orders','/release-radar.html':'/release-radar','/about':'/about.html','/faq':'/faq.html','/how-to-watch':'/how-to-watch.html','/privacy':'/privacy.html','/terms':'/terms.html'};
const candidateRoots=new Set(['','universes','guides','title','episode','series','movies','genres','catalogue-years','film-journeys','editorial','discover','title-directory','about.html','faq.html','how-to-watch.html']);
const toolRoots=new Set(['watch-orders','order-comparison','route-planner','compare','search','credits','film-connections','universe-effort']);
const evidenceRoots=new Set(['catalogue-coverage','title-evidence','episode-explorer','source-directory','catalogue-scope','editorial-standards']);
const safePath=path=>typeof path==='string'&&/^\/(?!\/)[a-z0-9./-]*$/.test(path)&&!path.includes('..');
const byTitle=new Map(titles.map(t=>['/title/'+t.e.id,t]));
const byEpisode=new Map(episodes.map(e=>['/episode/'+e.id,e]));
const bySeries=new Map(series.map(s=>['/series/'+s.id,s]));
export function seoReviewScope(){
 const paths=[...currentPreviewSeeds(),'/brand-review',...catalogue.map(g=>'/brand-review/universe/'+g.id),...titles.map(t=>'/brand-review/title/'+t.e.id)];
 if(paths.some(p=>!safePath(p))||new Set(paths).size!==paths.length)throw Error('Invalid or duplicate release review path');
 return paths;
}
export function seoReviewRecord(path){
 if(!safePath(path))throw Error('Invalid path');const root=path.split('/')[1];
 let disposition,reason;
 if(['watchlist','data-vault'].includes(root)){disposition='private-tool';reason='Local user progress and backups; do not propose indexing.';}
 else if(root==='brand-review'){disposition='brand-review';reason='Unapproved brand and sharing artwork review only.';}
 else if(['privacy.html','terms.html'].includes(root)){disposition='policy-review';reason='Preview policy text; final legal review pending.';}
 else if(root==='release-radar'){disposition='release-review';reason='Announcement evidence and freshness require review.';}
 else if(toolRoots.has(root)){disposition='utility-review';reason='Utility or query-dependent route; decide index scope separately.';}
 else if(evidenceRoots.has(root)){disposition='evidence-review';reason='Catalogue and source review workspace; not an accuracy or licensing certificate.';}
 else if(candidateRoots.has(root)){disposition='content-review';reason='Potential public editorial or catalogue page; requires rights, content, browser and owner approval.';}
 else{disposition='unclassified';reason='Explicit review required before any release decision.';}
 let schemaType=null,parentPath=null;const t=byTitle.get(path),ep=byEpisode.get(path),s=bySeries.get(path);
 if(t){schemaType=['Film','Animated film'].includes(t.e.kind)?'Movie':/season/i.test(t.e.kind)?'TVSeason':null;parentPath='/guides/'+t.g.id+'.html';}
 else if(ep){schemaType='TVEpisode';parentPath='/title/'+ep.parentId;}
 else if(s){schemaType='TVSeries';parentPath='/guides/'+s.guide+'.html';}
 else if(/^\/guides\/[a-z0-9-]+\.html$/.test(path)){parentPath='/universes';}
 else if(path==='/guides/star-wars/clone-wars'){parentPath='/guides/star-wars.html';}
 return {path,disposition,reason,schemaTypeHint:schemaType,parentPath,breadcrumbReview:!!parentPath,indexingAuthorized:false};
}
export function seoReviewAliases(paths=seoReviewScope(),legacyPaths=legacy.htmlRoutes){
 const base=new Set(paths),map=new Map();const add=(path,preferred)=>{if(!safePath(path)||!base.has(preferred)||base.has(path)||map.has(path))throw Error('Invalid alias mapping: '+path);map.set(path,preferred);};
 for(const [path,preferred] of Object.entries(rootAliases))if(base.has(preferred))add(path,preferred);
 for(const path of paths){if(/^\/guides\/[a-z0-9-]+\.html$/.test(path)){const stem=path.slice(0,-5);for(const variant of [stem,stem+'/',path+'/'])add(variant,path);}else if(/^\/(title|episode|catalogue-coverage|watch-orders)\/[a-z0-9/-]+$/.test(path)||['/catalogue-coverage','/guides/star-wars/clone-wars'].includes(path))add(path+'/',path);}
 const aliases=[...map].map(([path,preferredPath])=>({path,preferredPath,action:'review-equivalence-only',redirectAuthorized:false})).sort((a,b)=>a.path.localeCompare(b.path,'en'));
 const legacyRoutes=legacyPaths.map(path=>{const preferredPath=base.has(path)?path:map.get(path);if(!preferredPath)throw Error('Unmapped legacy route: '+path);return {path,preferredPath,action:path===preferredPath?'retain-path':'review-alias',redirectAuthorized:false};});
 if(new Set(legacyPaths).size!==legacyPaths.length)throw Error('Duplicate legacy path');return {aliases,legacyRoutes};
}
export async function auditSeoRelease({paths=seoReviewScope(),legacyPaths=legacy.htmlRoutes,fetcher=worker.fetch}={}){
 const rows=paths.map(seoReviewRecord),{aliases,legacyRoutes}=seoReviewAliases(paths,legacyPaths),base=new Map(),failures=[];
 const fail=(path,reason)=>failures.push({path,reason});
 async function inspect(path){const res=await fetcher(new Request(origin+path)),body=await res.text(),head=body.split('</head>')[0],type=res.headers.get('Content-Type')||'';
  if(res.status!==200||!type.startsWith('text/html')||res.headers.get('X-Robots-Tag')!=='noindex, nofollow'||res.headers.get('Cache-Control')!=='no-store'||!res.headers.get('Content-Security-Policy')||!head.includes('<meta name="robots" content="noindex,nofollow">')||/rel=["']canonical["']|application\/ld\+json/i.test(head))fail(path,'Preview protection or HTML response differs');
  const title=/<title>([^<]*)<\/title>/.exec(head)?.[1]||'',description=/<meta name="description" content="([^"]*)">/.exec(head)?.[1]||'';if(!title||!description)fail(path,'Missing title or description');
  return {body,title,description};}
 for(const row of rows){if(row.disposition==='unclassified'||row.parentPath&&!paths.includes(row.parentPath))fail(row.path,'Unclassified route or unresolved parent');const info=await inspect(row.path);base.set(row.path,{title:info.title,description:info.description});}
 // Compare exact default HTML for known aliases, keeping only one body in memory at a time.
 const grouped=new Map();for(const a of aliases){if(!grouped.has(a.preferredPath))grouped.set(a.preferredPath,[]);grouped.get(a.preferredPath).push(a);}
 for(const [preferred,group] of grouped){const reference=await inspect(preferred);for(const a of group){const actual=await inspect(a.path);a.defaultHtmlEquivalent=actual.body===reference.body;if(!a.defaultHtmlEquivalent)fail(a.path,'Default HTML differs from preferred review path');}}
 const robots=await fetcher(new Request(origin+'/robots.txt')),sitemap=await fetcher(new Request(origin+'/sitemap.xml'));
 if(robots.status!==200||!/^User-agent: \*\nDisallow: \/\n$/.test(await robots.text())||sitemap.status!==404||sitemap.headers.get('X-Robots-Tag')!=='noindex, nofollow')fail('/robots.txt','Preview crawl restrictions differ');
 const count=key=>rows.reduce((m,r)=>(m[r[key]??'none']=(m[r[key]??'none']||0)+1,m),{});
 return {status:failures.length?'incomplete':'draft-review-ready',indexingAuthorized:false,publicationAuthorized:false,redirectsAuthorized:false,structuredDataAuthorized:false,scope:{preferredPaths:rows.length,aliases:aliases.length,legacyRoutes:legacyRoutes.length,dispositions:count('disposition'),schemaTypeHints:count('schemaTypeHint')},rows:rows.map(r=>({...r,...base.get(r.path)})),aliases,legacyRoutes,failures,note:'Offline default HTML and known alias review only. Not an indexable sitemap, redirect configuration, validated structured data, live crawl, rights approval or independent release acceptance. Query variants are not covered; schema type hints require field-level review.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const result=await auditSeoRelease();console.log(JSON.stringify(result,null,2));if(result.failures.length)process.exitCode=1;}
