// Offline review of controlled, rendered query paths. Never publishes canonical tags or indexes.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {seoReviewScope,seoReviewAliases,seoReviewRecord} from './seo-release-review.js';
import {formCases,formAuditSeeds} from './preview-form-audit.js';
import {currentPreviewSeeds} from './preview-current-audit.js';
import worker from '../src/worker.js';
const origin='https://seo-query-review.invalid';
const decode=s=>s.replace(/&(?:amp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"})[x]);
const hash=s=>createHash('sha256').update(s).digest('hex');
const held={indexingAuthorized:false,canonicalAuthorized:false,publicationAuthorized:false};
const downloadPath=path=>path==='/route-checklist.txt'||path==='/release-calendar.ics'||/^\/(?:series-checklist\/[a-z0-9-]+\.txt|release-calendar\/[a-z0-9-]+\.ics)$/.test(path);
export function queryReviewRecord(path,preferred,base,variant){
 const equal=base?.digest===variant.digest&&!!base,metadataEqual=!!base&&base.title===variant.title&&base.description===variant.description;
 const disposition=preferred?seoReviewRecord(preferred).disposition:'unclassified';
 let action='hold-unclassified';
 if(downloadPath(new URL(path,origin).pathname))action='hold-download';
 else if(disposition==='private-tool')action='hold-private-tool';
 else if(disposition!=='content-review'&&disposition!=='unclassified')action='hold-review-route';
 else if(disposition==='content-review')action=equal?'equivalent-default-candidate':'hold-distinct-content';
 return {path,preferredPath:preferred??null,disposition,action,defaultHtmlEquivalent:equal,metadataEquivalent:metadataEqual,canonicalTargetHint:action==='equivalent-default-candidate'?preferred:null,...held};
}
export async function auditSeoQueries({linkSeeds=currentPreviewSeeds(),formSeeds=formAuditSeeds(),fetcher=worker.fetch}={}){
 const scope=seoReviewScope(),preferred=new Set(scope),aliases=new Map(seoReviewAliases(scope).aliases.map(a=>[a.path,a.preferredPath])),targets=new Map(),cache=new Map(),failures=[];
 const fail=(path,reason)=>failures.push({path,reason});
 function add(raw,seed,kind){try{const u=new URL(raw,origin+seed);if(u.origin!==origin||!u.search)return;const path=u.pathname+u.search;if(!targets.has(path))targets.set(path,{path,links:0,forms:0,exampleSeed:seed});targets.get(path)[kind]++;}catch{fail(seed,'Malformed generated query URL');}}
 async function inspect(path,keepBody=false){if(!keepBody&&cache.has(path))return cache.get(path);const r=await fetcher(new Request(origin+path)),body=await r.text(),head=body.split('</head>')[0],html=r.headers.get('Content-Type')?.startsWith('text/html')===true;
  if(r.headers.get('X-Robots-Tag')!=='noindex, nofollow'||r.headers.get('Cache-Control')!=='no-store'||!r.headers.get('Content-Security-Policy'))fail(path,'Missing preview protections');
  if(html&&(!head.includes('<meta name="robots" content="noindex,nofollow">')||/rel=["']canonical["']|application\/ld\+json/i.test(head)))fail(path,'Unexpected index or structured-data markup');
  const info={status:r.status,html,digest:hash(body),title:html?/<title>([^<]*)<\/title>/.exec(head)?.[1]??'':null,description:html?/<meta name="description" content="([^"]*)">/.exec(head)?.[1]??'':null,type:r.headers.get('Content-Type')||''};
  if(html&&(!info.title||!info.description))fail(path,'Missing metadata');cache.set(path,info);return keepBody?{...info,body}:info;
 }
 const links=new Set(linkSeeds),forms=new Set(formSeeds);
 for(const seed of new Set([...links,...forms])){const page=await inspect(seed,true);if(page.status!==200||!page.html){fail(seed,'Invalid query review seed');continue;}
  if(links.has(seed))for(const [,href] of page.body.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)){const raw=decode(href);if(raw.startsWith('/')||raw.startsWith('#'))add(raw,seed,'links');}
  if(forms.has(seed)){const r=formCases(page.body,seed);for(const issue of r.issues)fail(seed,issue);for(const c of r.cases)add(c.path,seed,'forms');}
 }
 const rows=[];for(const t of [...targets.values()].sort((a,b)=>a.path.localeCompare(b.path,'en'))){const path=new URL(t.path,origin).pathname,p=preferred.has(path)?path:aliases.get(path),v=await inspect(t.path);let base=null;
  if(downloadPath(path)){if(v.status!==200||v.html||!['text/plain','text/calendar'].some(type=>v.type.startsWith(type)))fail(t.path,'Unexpected download response');}
  else{if(!p||v.status!==200||!v.html)fail(t.path,'Unclassified or invalid query page');else{base=await inspect(p);if(base.status!==200||!base.html)fail(p,'Invalid preferred default page');}}
  rows.push({...t,...queryReviewRecord(t.path,p,base,v)});
 }
 const counts=rows.reduce((m,r)=>(m[r.action]=(m[r.action]||0)+1,m),{});
 return {status:failures.length?'incomplete':'draft-query-review-ready',...held,linkSeeds:links.size,formSeeds:forms.size,uniqueQueryPaths:rows.length,linkQueryPaths:rows.filter(r=>r.links).length,formQueryPaths:rows.filter(r=>r.forms).length,counts,rows,failures,note:'Controlled rendered anchors and bounded GET form samples only, not a crawl of all query combinations or user searches. Exact HTML equivalence is a draft hint, not a canonical or indexability decision. Distinct pages, private tools, evidence, downloads and utility routes remain held.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const report=await auditSeoQueries();console.log(JSON.stringify(report,null,2));if(report.failures.length)process.exitCode=1;}
