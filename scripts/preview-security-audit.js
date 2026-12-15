// Offline HTTP response contract; never uses live network or user storage.
import {pathToFileURL} from 'node:url';
import {seoReviewScope,seoReviewAliases} from './seo-release-review.js';
import {brandReviewRecords,brandConcepts} from '../src/brand-review.js';
import {series} from '../src/site.js';
import {releaseAnnouncements} from '../src/release-radar.js';
import {approvedMedia} from '../src/approved-media.js';
import worker from '../src/worker.js';
const origin='https://preview-security.invalid';
const required={'x-robots-tag':'noindex, nofollow','cache-control':'no-store','x-content-type-options':'nosniff','x-frame-options':'DENY','cross-origin-resource-policy':'same-origin','x-permitted-cross-domain-policies':'none','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",'permissions-policy':'camera=(), microphone=(), geolocation=()'};
const blockedHeaders=['set-cookie','access-control-allow-origin','access-control-allow-credentials'];
const methods=['POST','PUT','PATCH','DELETE','OPTIONS'];
export function securityCases(){
 const scope=seoReviewScope(),cases=scope.concat(seoReviewAliases(scope).aliases.map(r=>r.path)).map(path=>({path,statuses:[200],type:'text/html'}));
 const add=(path,statuses,type,filename)=>cases.push({path,statuses,type,...(filename?{filename}:{})});
 for(const r of brandReviewRecords())add(r.kind==='social'?'/brand-review/social/'+r.recordKind+'/'+r.recordId+'.svg':'/brand-review/'+r.kind+'/'+r.concept+'.svg',[200],'image/svg+xml');
 for(const c of brandConcepts)for(const size of [16,32,64])add('/brand-review/favicon/'+c.id+'-'+size+'.svg',[200],'image/svg+xml');
 add('/favicon.svg',[200],'image/svg+xml');add('/favicon.ico',[302],'text/plain');add('/health',[200],'application/json');add('/robots.txt',[200],'text/plain');add('/assets/foundation.css',[200],'text/css');add('/assets/foundation.js',[200],'text/javascript');add('/media-credits',[200],'text/html');
 for(const r of approvedMedia)add('/'+r.localPath,[200],'image/webp');
 for(const s of series)add('/series-checklist/'+s.id+'.txt',[200],'text/plain','cineorder-episode-checklist.txt');
 add('/route-checklist.txt?universe=star-wars',[200],'text/plain','cineorder-viewing-checklist.txt');
 for(const r of releaseAnnouncements)add('/release-calendar/'+r.id+'.ics',[200,404],'text/calendar','cineorder-release.ics');
 add('/release-calendar.ics',[200,404],'text/calendar','cineorder-release-selection.ics');
 for(const path of ['/missing-preview-audit','/admin','/api/admin','/api/auth','/sitemap.xml'])add(path,[404],'text/html');
 for(const path of ['/assets/approved/unlisted-preview.webp','/brand-review/logo/unlisted-preview.svg','/series-checklist/unlisted-preview.txt','/release-calendar/unlisted-preview.ics'])add(path,[404],'text/plain');
 for(const path of ['/search?q=a&%71=b','/route-checklist.txt?universe=star-wars&universe=dune','/release-calendar.ics?region=US&region=UK'])add(path,[400],'text/plain');
 for(const path of ['/search?q=%ZZ','/search?q=%C0%AF','/route-checklist.txt?universe=%E2%82','/release-calendar.ics?region=%ED%A0%80','/title/%FF'])add(path,[400],'text/plain');
 if(new Set(cases.map(c=>c.path)).size!==cases.length)throw Error('Duplicate security audit route');return cases;
}
export async function auditPreviewSecurity(cases=securityCases(),fetcher=worker.fetch){
 const failures=[],counts={GET:0,HEAD:0,...Object.fromEntries(methods.map(m=>[m,0]))};
 const check=(c,method,reason)=>failures.push({path:c.path,method,reason});
 for(const c of cases){
  let get;
  for(const method of ['GET','HEAD',...methods]){
   counts[method]++;
   try{
    const r=await fetcher(new Request(origin+c.path,{method})),body=await r.arrayBuffer();
    for(const [k,v] of Object.entries(required))if(r.headers.get(k)!==v)check(c,method,'Required header differs: '+k);
    for(const k of blockedHeaders)if(r.headers.has(k))check(c,method,'Unexpected header: '+k);
    if(methods.includes(method)){if(r.status!==405||r.headers.get('allow')!=='GET, HEAD'||!r.headers.get('content-type')?.startsWith('text/plain')||r.headers.has('location')||r.headers.has('content-disposition'))check(c,method,'Unsafe-method response differs');continue;}
    if(!c.statuses.includes(r.status))check(c,method,'Unexpected status: '+r.status);
    const type=r.status===404&&c.statuses.includes(200)?'text/plain':c.type;
    if(!r.headers.get('content-type')?.startsWith(type))check(c,method,'Unexpected content type');
    const expectedLocation=c.path==='/favicon.ico'?'/favicon.svg':null;
    if(r.headers.get('location')!==expectedLocation)check(c,method,'Unexpected redirect');
    const attachment=c.filename&&r.status===200?'attachment; filename="'+c.filename+'"':null;
    if(r.headers.get('content-disposition')!==attachment)check(c,method,'Unexpected download disposition');
    if(method==='GET')get={status:r.status,headers:JSON.stringify([...r.headers])};
    else{if(body.byteLength!==0)check(c,method,'HEAD has a body');if(!get||r.status!==get.status||JSON.stringify([...r.headers])!==get.headers)check(c,method,'GET and HEAD response contract differs');}
   }catch(e){check(c,method,'Request failed: '+String(e.message).slice(0,200));}
  }
 }
 return {status:failures.length?'incomplete':'offline-checks-passed',routes:cases.length,requests:Object.values(counts).reduce((a,b)=>a+b,0),counts,failures,independentApproval:false,productionAuthorized:false,note:'In-process Worker response checks only; not a live penetration test, deployment, browser, authentication, rate-limit or independent security assessment. Calendar eligibility remains date-dependent.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await auditPreviewSecurity();console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
