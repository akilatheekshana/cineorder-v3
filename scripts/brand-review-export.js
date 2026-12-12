// Emits only locally generated review assets. No remote fetching or active publishing.
import {brandReviewRecords,logoProposal,faviconSizeProposal,sharingArtwork} from "../src/brand-review.js";
const rows=[];
for(const r of brandReviewRecords()){
 if(r.kind==="favicon"){for(const size of [16,32,64])rows.push({id:r.id+":"+size,width:size,height:size,svg:faviconSizeProposal(r.concept,size)});}
 else if(r.kind==="logo")rows.push({id:r.id,width:720,height:192,svg:logoProposal(r.concept)});
 else rows.push({id:r.id,width:1200,height:630,svg:sharingArtwork(r.recordKind,r.recordId)});
}
if(rows.some(r=>!r.svg))throw Error("Missing review SVG");
process.stdout.write(JSON.stringify(rows));
