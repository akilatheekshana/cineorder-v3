import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {motifReviews,backgroundCandidates,directDependencyReviews} from "../src/asset-review.js";
import {worldArtIds} from "../src/cinematic-art.js";
import {isCommercialAssetApproved,assetInventory} from "../src/asset-rights.js";
import {renderRoute} from "../src/site.js";
test("R103 reviews every motif and mark, and matches direct package versions without clearance",()=>{
 assert.deepEqual(motifReviews.map(r=>r.id).sort(),[...worldArtIds.map(id=>"illustration:"+id),"favicon","brand-mark"].sort());
 assert.ok(motifReviews.every(r=>r.status==="pending"));
 const pkg=JSON.parse(readFileSync(new URL("../package.json",import.meta.url),"utf8"));assert.deepEqual(Object.fromEntries(directDependencyReviews.map(r=>[r.name,r.version])),pkg.devDependencies);
 assert.equal(backgroundCandidates.length,3);assert.ok(backgroundCandidates.every(c=>!isCommercialAssetApproved(c)));assert.equal(assetInventory().commerciallyCleared,0);
 const about=renderRoute("/about.html").html;for(const c of backgroundCandidates)assert.ok(about.includes(c.source));assert.ok(about.includes("Candidate background images (not imported)"));
});
test("R103 asset approval rejects incomplete evidence, noncommercial permission, unsafe paths and missing review",()=>{
 const ok={id:"example",kind:"photo",status:"approved",commercialClearance:true,commercialUseAllowed:true,modificationsAllowed:true,thirdPartyRightsReviewed:true,license:"CC0",creator:"Example creator",evidence:"File-level evidence",attribution:"Example credit",changes:"Cropped",reviewer:"Owner",reviewDate:"2026-12-12",source:"https://example.org/file",licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",sha256:"a".repeat(64),localPath:"assets/approved/example.webp"};
 assert.equal(isCommercialAssetApproved(ok),true);
 for(const [k,v] of Object.entries({commercialUseAllowed:false,modificationsAllowed:false,thirdPartyRightsReviewed:false,reviewDate:"2026-02-30",reviewer:"",licenseUrl:"javascript:alert(1)",source:"https://a@b.example/",sha256:"bad",localPath:"assets/approved/../x.png",attribution:"",kind:"legacy-reference",status:"candidate"}))assert.equal(isCommercialAssetApproved({...ok,[k]:v}),false,k);
});
