// Controlled first-party HTML templates, not a general HTML security parser.
// Distinguish resources loaded by pages from links a visitor may choose to follow.
import {createHash} from 'node:crypto';
import {canonicalRightsLedger} from '../src/commercial-rights-ledger.js';
import {classifySource} from '../src/source-policy.js';
import {details,episodes,episodeFacts} from '../src/editorial.js';
import {approvedPreviewHead} from './preview-seo-inventory.js';
const assets=[
 ['/favicon.svg','image/svg+xml'],
 ['/assets/foundation.css','text/css'],
 ['/assets/foundation.js','text/javascript']
];
const digest=(data,algo='sha256',encoding='hex')=>createHash(algo).update(data).digest(encoding);
export async function verifyAssets(runtime){
 const result=[];
 for(const [path,type] of assets){
  const response=await runtime.fetch(new Request('https://cineorder.top'+path));
  if(!response.ok||response.headers.get('content-type')?.split(';')[0]!==type||
    response.headers.get('x-content-type-options')!=='nosniff')throw Error('Unexpected resource '+path);
  const bytes=new Uint8Array(await response.arrayBuffer());
  const source=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  if(!bytes.length||type==='text/css'&&/@import|url\s*\(/i.test(source)||
    type==='image/svg+xml'&&/<(?:image|script|use|foreignObject)\b|href\s*=|url\s*\(/i.test(source)||
    type==='text/javascript'&&/\b(?:fetch\s*\(|WebSocket\b|XMLHttpRequest\b|sendBeacon\b|import\s*\()/.test(source))
   throw Error('Unexpected guest resource dependency '+path);
  result.push({path,type,bytes:bytes.length,sha256:digest(bytes),integrity:'sha384-'+digest(bytes,'sha384','base64')});
 }
 return result;
}
export function guestReferences(){
 const sources=new Map(canonicalRightsLedger({details,episodes,episodeFacts}).map(s=>[s.url,s]));
 const links=new Map();
 let pages=0;
 return {
  inspect(path,html){
   if(!approvedPreviewHead(html))throw Error('Unexpected resource head '+path);
   const body=html.slice(html.indexOf('</head>')+7);
   if(/<(?:base|script|link|iframe|img|audio|video|track|source|embed|object|use|image|style)\b|\s(?:src|srcset|poster|background|formaction)\s*=/i.test(body))
    throw Error('Unexpected embedded resource '+path);
   for(const [tag] of body.matchAll(/<a\b[^>]*>/gi)){
    if(!/\shref\s*=/i.test(tag))continue;
    const match=tag.match(/\shref="([^"]+)"/);
    if(!match||tag.match(/\shref\s*=/gi).length!==1)throw Error('Unexpected link syntax '+path);
    const target=match[1].replaceAll('&amp;','&').replaceAll('&#39;',"'");
    if(/^(?:\/(?!\/)|#|\?)/.test(target)&&!target.includes('\\'))continue;
    const {host,id,status}=classifySource(target);
    if(id==='invalid')throw Error('Unclassified link on '+path);
    const key=Buffer.from(target).toString();
    if(!links.has(key))links.set(key,{host,id,status,inLedger:sources.has(target),example:path,count:0,routes:new Set()});
    links.get(key).count++;links.get(key).routes.add(path);
   }
   pages++;
  },
  ledger(){
   const supplemental=[...links.keys()].filter(url=>!sources.has(url));
   const extras=canonicalRightsLedger({details:{rendered:{sources:supplemental}}});
   return [...sources.values(),...extras.map(r=>({...r,records:[],kinds:[]}))].map(row=>{
    const ref=links.get(row.url);
    return {...row,renderedPaths:[...(ref?.routes??[])].sort(),occurrences:ref?.count??0,
     kinds:ref?[...row.kinds,'guest-outbound-link']:row.kinds};
   }).sort((a,b)=>a.url<b.url?-1:a.url>b.url?1:0);
  },
  summary(){
   const counts={},unknown=new Map();
   let outsideLedger=0;
   for(const r of links.values()){
    counts[r.status]=(counts[r.status]??0)+1;
    if(!r.inLedger)outsideLedger++;
    if(r.status==='unreviewed'){
     if(!unknown.has(r.host))unknown.set(r.host,{host:r.host,unique:0,example:r.example});
     unknown.get(r.host).unique++;
    }
   }
   return {pages,catalogue:sources.size,combined:sources.size+outsideLedger,distinctLinks:links.size,outsideLedger,counts,unreviewed:[...unknown.values()].sort((a,b)=>b.unique-a.unique),
    commercialClearance:false};
  }
 };
}
