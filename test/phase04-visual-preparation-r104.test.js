import test from "node:test";
import assert from "node:assert/strict";
import {backgroundCandidatesR104,typographyCandidates,saferMotifDirections,imageProfiles,validatePreparedImage,attributionRecord} from "../src/visual-preparation.js";
import {backgroundCandidates,motifReviews} from "../src/asset-review.js";
import {assetInventory,isCommercialAssetApproved} from "../src/asset-rights.js";
import {renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R104 additional visual candidates are unique, attributed and never publication approvals",()=>{
 const all=[...backgroundCandidates,...backgroundCandidatesR104];assert.equal(all.length,6);assert.equal(new Set(all.map(x=>x.id)).size,6);
 for(const c of all){assert.equal(isCommercialAssetApproved(c),false);assert.equal(attributionRecord(c,"No change").commercialClearance,false);}
 assert.equal(typographyCandidates.length,4);assert.ok(typographyCandidates.every(c=>!isCommercialAssetApproved(c)));
 assert.deepEqual(Object.keys(saferMotifDirections).sort(),motifReviews.filter(r=>r.priority==="elevated"&&r.id.startsWith("illustration:")).map(r=>r.id.slice(13)).sort());
 assert.equal(attributionRecord({...all[0],source:"javascript:alert(1)"},"No change"),null);
 const about=renderRoute("/about.html");assert.equal(about.status,200);for(const c of backgroundCandidatesR104)assert.ok(about.html.includes(c.source));for(const c of typographyCandidates)assert.ok(about.html.includes(c.terms));
 assert.equal(assetInventory().commerciallyCleared,0);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
test("R104 review-only image manifests enforce responsive byte budgets, integrity format and safe paths",()=>{
 for(const [profile,p] of Object.entries(imageProfiles)){
 const v={profile,format:"webp",width:p.width,height:p.maxHeight,bytes:p.maxBytes,sha256:"a".repeat(64),originalSha256:"b".repeat(64),path:"media-review/example-"+profile+".webp",status:"prepared-not-approved"};
 assert.equal(validatePreparedImage(v),true);
 for(const patch of [{bytes:p.maxBytes+1},{width:p.width+1},{height:0},{sha256:"bad"},{originalSha256:"bad"},{path:"../example.webp"},{format:"jpeg"},{status:"approved"},{profile:"unknown"}])assert.equal(validatePreparedImage({...v,...patch}),false);
 assert.equal(isCommercialAssetApproved(v),false);
 }
});
