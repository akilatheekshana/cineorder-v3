// Offline completion of the sharing proposal inventory. No Worker route or publication.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {seoReviewScope} from './seo-release-review.js';
import {auditSocialRelease,sharingReviewRecord} from './social-release-review.js';
import {seriesSharingRecords,renderSeriesSharingProposal} from './series-sharing-proposals.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
const gates={ownerApproved:false,commercialClearance:false,publicationAuthorized:false,socialMetadataAuthorized:false};
export function remainingSharingPaths(){
 const seriesPaths=new Set(seriesSharingRecords().map(r=>r.path));
 return seoReviewScope().filter(p=>sharingReviewRecord(p).reviewState==='artwork-not-prepared'&&!seriesPaths.has(p));
}
export async function contentSharingPack(){
 const paths=remainingSharingPaths(),review=await auditSocialRelease({paths});
 if(review.failures.length||review.rows.length!==paths.length)throw Error('Content review incomplete');
 const seen=new Set(),rows=review.rows.map(r=>{
  if(r.reviewState!=='artwork-not-prepared')throw Error('Unexpected artwork state');
  const label=r.title.replace(/ \| Cineorder\.Top$/,'');
  const root=r.path.split('/')[1],guide=root==='movies'&&r.path.split('/')[2]||root==='guides'&&r.path.split('/')[2]||'default';
  const id=hash(r.path),record={kind:'content',id,path:r.path,guide,label,context:'Cineorder.Top catalogue and editorial',eyebrow:'CONTENT GUIDE',...gates};
  const svg=renderSeriesSharingProposal(record),sha256=hash(svg);
  if(seen.has(sha256))throw Error('Duplicate artwork');seen.add(sha256);
  return {...record,file:'content/'+id+'.svg',width:1200,height:630,sha256,svg};
 });
 const coverage=seoReviewScope().map(path=>({path,state:sharingReviewRecord(path).reviewState}));
 const seriesPaths=new Set(seriesSharingRecords().map(r=>r.path)),newPaths=new Set(rows.map(r=>r.path));
 const counts={existing:0,seriesAndEpisodes:0,newContent:0,held:0};
 for(const r of coverage){if(r.state==='held-route')counts.held++;else if(r.state==='artwork-proposal')counts.existing++;else if(seriesPaths.has(r.path))counts.seriesAndEpisodes++;else if(newPaths.has(r.path))counts.newContent++;else throw Error('Uncovered content path');}
 return {status:'offline-proposals-only',...gates,counts,rows,note:'Exact rendered titles, geometric SVG proposals only. Visual review, raster export, rights and publication decisions remain pending.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(await contentSharingPack()));
