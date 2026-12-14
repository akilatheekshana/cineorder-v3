// Draft metadata and artwork coverage only. No publishing, live requests, or rights approval.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {seoReviewScope,seoReviewRecord} from './seo-release-review.js';
import {brandReviewRecords,socialRecord,sharingTextLayout} from '../src/brand-review.js';
import worker from '../src/worker.js';
const origin='https://social-review.invalid';
const held={publicationAuthorized:false,commercialClearance:false,socialMetadataAuthorized:false,indexingAuthorized:false};
const digest=s=>createHash('sha256').update(s).digest('hex');
const proposals=new Map(brandReviewRecords().filter(r=>r.kind==='social').map(r=>[r.recordKind+':'+r.recordId,r]));
const decode=s=>s.replace(/&(?:amp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"})[x]);
export function sharingReviewRecord(path){
 const route=seoReviewRecord(path);let key=null;
 if(path==='/')key='home:cineorder';
 else if(/^\/guides\/[a-z0-9-]+\.html$/.test(path))key='universe:'+path.slice(8,-5);
 else if(/^\/title\/[a-z0-9-]+$/.test(path))key='title:'+path.slice(7);
 const proposal=route.disposition==='content-review'?proposals.get(key):null;
 const artwork=proposal?'/brand-review/social/'+proposal.recordKind+'/'+proposal.recordId+'.svg':null;
 return {path,disposition:route.disposition,artwork,reviewState:route.disposition!=='content-review'?'held-route':artwork?'artwork-proposal':'artwork-not-prepared',...held};
}
export async function auditSocialRelease({paths=seoReviewScope(),fetcher=worker.fetch}={}){
 if(new Set(paths).size!==paths.length)throw Error('Duplicate review path');
 const rows=[],failures=[],seenArtwork=new Map();const fail=(path,reason)=>failures.push({path,reason});
 for(const path of paths){const row=sharingReviewRecord(path),response=await fetcher(new Request(origin+path)),body=await response.text(),head=body.split('</head>')[0];
  if(response.status!==200||!response.headers.get('content-type')?.startsWith('text/html')||response.headers.get('x-robots-tag')!=='noindex, nofollow'||response.headers.get('cache-control')!=='no-store'||!response.headers.get('content-security-policy')||!head.includes('<meta name="robots" content="noindex,nofollow">'))fail(path,'Preview response contract differs');
  if(/<meta\b[^>]*(?:property|name)\s*=\s*["'](?:og:|twitter:)/i.test(head)||/rel=["']canonical["']|application\/ld\+json/i.test(head))fail(path,'Unapproved release metadata present');
  const title=decode(/<title>([^<]*)<\/title>/.exec(head)?.[1]??''),description=decode(/<meta name="description" content="([^"]*)">/.exec(head)?.[1]??'');if(!title.trim()||!description.trim())fail(path,'Missing page metadata');
  let artworkReview=null;
  if(row.artwork){const [,kind,id]=/^\/brand-review\/social\/([^/]+)\/([^/]+)\.svg$/.exec(row.artwork),record=socialRecord(kind,id),proposal=proposals.get(kind+':'+id),r=await fetcher(new Request(origin+row.artwork)),svg=await r.text(),sha=digest(svg);
   if(!record||proposal?.ownerApproved!==false||proposal?.commercialClearance!==false||r.status!==200||!r.headers.get('content-type')?.startsWith('image/svg+xml')||r.headers.get('x-robots-tag')!=='noindex, nofollow'||r.headers.get('cache-control')!=='no-store'||!r.headers.get('content-security-policy')||!/^<svg\b[^>]*width="1200" height="630"/.test(svg)||!svg.includes('DESIGN PROPOSAL · NOT OFFICIAL ARTWORK'))fail(row.artwork,'Artwork proposal contract differs');
   if(seenArtwork.has(sha))fail(row.artwork,'Duplicate artwork bytes: '+seenArtwork.get(sha));seenArtwork.set(sha,row.artwork);
   artworkReview={label:record?.label??null,context:record?.context??null,layout:record?sharingTextLayout(record.label,record.context):null,sha256:sha,format:'SVG proposal; platform-compatible raster export not approved',ownerApproved:false,commercialClearance:false};
  }
  rows.push({...row,title,description,titleCharacters:Array.from(title).length,descriptionCharacters:Array.from(description).length,artworkReview});
 }
 const counts={paths:rows.length,byState:{},missingByRoot:{}};for(const row of rows){counts.byState[row.reviewState]=(counts.byState[row.reviewState]??0)+1;if(row.reviewState==='artwork-not-prepared'){const root=row.path.split('/')[1]||'home';counts.missingByRoot[root]=(counts.missingByRoot[root]??0)+1;}}
 return {status:failures.length?'incomplete':'draft-social-review-ready',...held,counts,rows,failures,note:'Offline default page metadata and existing unapproved SVG artwork review. No public Open Graph or social tags, no raster compatibility testing, no crawler preview, no image clearance. Missing proposals are explicit; do not substitute unrelated artwork. Lengths are descriptive, not ranking or display guarantees.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await auditSocialRelease();console.log(JSON.stringify(r,null,2));if(r.failures.length)process.exitCode=1;}
