// Exact offline artwork inputs for review-only raster export. No runtime changes.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {seoReviewScope,seoReviewRecord} from './seo-release-review.js';
import {sharingReviewRecord} from './social-release-review.js';
import {sharingArtwork} from '../src/brand-review.js';
import {seriesSharingPack} from './series-sharing-proposals.js';
import {contentSharingPack} from './content-sharing-proposals.js';
const hash=v=>createHash('sha256').update(v).digest('hex');
const gates={ownerApproved:false,commercialClearance:false,publicationAuthorized:false,socialMetadataAuthorized:false};
export async function sharingRasterInventory(){
 const scope=seoReviewScope(),candidates=scope.filter(p=>seoReviewRecord(p).disposition==='content-review'),rows=[];
 for(const path of candidates){const r=sharingReviewRecord(path);if(r.reviewState!=='artwork-proposal')continue;const [,kind,id]=/^\/brand-review\/social\/([^/]+)\/([^/]+)\.svg$/.exec(r.artwork);const svg=sharingArtwork(kind,id);if(!svg)throw Error('Missing existing proposal');rows.push({path,svg,source:'existing',sha256:hash(svg)});}
 for(const [source,pack] of [['series-episode',seriesSharingPack()],['content',(await contentSharingPack())]])for(const r of pack.rows){if(Object.keys(gates).some(k=>r[k]!==false)||r.sha256!==hash(r.svg))throw Error('Proposal evidence differs');rows.push({path:r.path,svg:r.svg,sha256:r.sha256,source});}
 const paths=new Set(rows.map(r=>r.path)),digests=new Set(rows.map(r=>r.sha256));if(paths.size!==rows.length||digests.size!==rows.length||paths.size!==candidates.length||candidates.some(p=>!paths.has(p)))throw Error('Incomplete or duplicate artwork inventory');
 return {status:'offline-raster-inputs',...gates,held:scope.length-candidates.length,rows:rows.sort((a,b)=>a.path.localeCompare(b.path,'en')).map(r=>({...r,...gates,file:hash(r.path)+'.png',width:1200,height:630}))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(await sharingRasterInventory()));
