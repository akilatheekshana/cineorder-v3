// Bounded offline exercise of rendered GET forms and their ID references. No browser, network or storage.
import {pathToFileURL} from 'node:url';
import {currentPreviewSeeds} from './preview-current-audit.js';
import {headingIssues} from './preview-editorial-audit.js';
import worker from '../src/worker.js';
const origin='https://form-audit.invalid';
const decode=s=>s.replace(/&(?:amp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"})[x]);
const attr=(s,k)=>{const m=new RegExp('(?:^|\\s)'+k+'="([^"]*)"','i').exec(s);return m?decode(m[1]):null;};
const flag=(s,k)=>new RegExp('(?:^|\\s)'+k+'(?:\\s|=|$)','i').test(s);
export function formCases(html,path){
 const cases=[],issues=[];let forms=0;
 for(const [,a,body] of html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)){
  forms++;const method=(attr(a,'method')||'get').toLowerCase(),action=new URL(attr(a,'action')||path,origin+path);
  if(method!=='get'||action.origin!==origin){issues.push('Unsupported form destination or method');continue;}
  const fields=[];
  for(const m of body.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>|<input\b([^>]*)>/gi)){
   const at=m[1]??m[3],name=attr(at,'name');if(!name||flag(at,'disabled'))continue;
   if(m[1]!==undefined){if(flag(at,'multiple')){issues.push('Unsupported multiple select: '+name);continue;}
    const options=[...m[2].matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/gi)].filter(o=>!flag(o[1],'disabled')).map(o=>({value:attr(o[1],'value')??decode(o[2].trim()),selected:flag(o[1],'selected')}));
    if(!options.length)continue;const value=options.findLast(o=>o.selected)?.value??options[0].value;
    fields.push({name,value,variants:[...new Set([options[0].value,options.at(-1).value,options.find(o=>o.value&&o.value!==value)?.value].filter(v=>v!==undefined&&v!==value))]});
   }else{const type=(attr(at,'type')||'text').toLowerCase();if(['submit','button','reset','image'].includes(type))continue;if(!['text','search','number','hidden','checkbox','radio'].includes(type)){issues.push('Unsupported input type: '+type);continue;}
    if(['checkbox','radio'].includes(type)&&!flag(at,'checked'))continue;const value=attr(at,'value')??(['checkbox','radio'].includes(type)?'on':'');fields.push({name,value,variants:type==='text'||type==='search'?(value==='Star'?[]:['Star']):type==='number'?(value==='1'?[]:['1']):[]});}
  }
  const add=(changed=-1,value='')=>{const params=new URLSearchParams(fields.map((f,i)=>[f.name,i===changed?value:f.value]));cases.push({path:action.pathname+(params.size?'?'+params.toString():''),fragment:decodeURIComponent(action.hash.slice(1)),form:forms,variant:changed<0?'default':fields[changed].name});};add();fields.forEach((f,i)=>f.variants.forEach(v=>add(i,v)));
 }
 return {forms,cases,issues};
}
export function staticReferences(html){
 const ids=new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m=>decode(m[1]))),issues=[];
 for(const [,kind,values] of html.matchAll(/\s(aria-labelledby|aria-describedby|aria-controls|for)="([^"]+)"/g))for(const id of decode(values).split(/\s+/))if(!ids.has(id))issues.push('Missing '+kind+' target: '+id);
 return {ids,issues:[...headingIssues(html),...issues]};
}
export function formAuditSeeds(){return [...currentPreviewSeeds(),'/film-connections?a=avatar-1','/search?q=Star','/watch-orders/star-wars?mode=custom','/episode-explorer?universe=star-wars','/route-planner?universe=avatar','/release-radar/records?year=2027'];}
export async function previewFormAudit(seeds=formAuditSeeds(),fetcher=worker.fetch){
 const requests=new Map(),failures=[],targets=new Map();let forms=0,generated=0;
 const fail=(route,reason)=>failures.push({route,reason});
 const inspect=async path=>{if(requests.has(path))return requests.get(path);const res=await fetcher(new Request(origin+path)),body=await res.text(),info=staticReferences(body);if(res.status!==200||!res.headers.get('Content-Type')?.startsWith('text/html')||res.headers.get('X-Robots-Tag')!=='noindex, nofollow'||res.headers.get('Cache-Control')!=='no-store'||!res.headers.get('Content-Security-Policy'))fail(path,'Unexpected response or preview protection');for(const issue of info.issues)fail(path,issue);requests.set(path,info);return {body,...info};};
 for(const seed of new Set(seeds)){const page=await inspect(seed),r=formCases(page.body,seed);forms+=r.forms;generated+=r.cases.length;for(const issue of r.issues)fail(seed,issue);for(const c of r.cases)targets.set(c.path+'#'+c.fragment,c);}
 for(const c of targets.values()){const page=await inspect(c.path);if(c.fragment&&!page.ids.has(c.fragment))fail(c.path,'Missing submitted form fragment: '+c.fragment);}
 return {status:'offline-rendered-get-form-sampling',seedRoutes:new Set(seeds).size,forms,generatedCases:generated,uniqueSubmissions:targets.size,distinctRequests:requests.size,failures,note:'Controlled SSR markup only; selected defaults and bounded independent select/text/number variants. Tests response status, preview headers, static heading hierarchy, ID references and action fragments. Not browser form semantics, all combinations, user storage or filter correctness certification.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await previewFormAudit();console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
