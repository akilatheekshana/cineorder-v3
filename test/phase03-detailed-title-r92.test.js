import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {details,titleDetailsThroughR91} from "../src/editorial.js";
import {titleFactsR92} from "../src/editorial-r92.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R92 official Netflix trailer and reconciled open exception register",()=>{
 const before=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR91),after=detailedCoverage(titles.map(t=>t.e),details);let added=0;
 for(const {e} of titles){const old=titleDetailsThroughR91[e.id],now=details[e.id],f=titleFactsR92[e.id];if(!f){assert.equal(now,old,e.id);continue;}assert.equal(old.trailerUrl,undefined,e.id);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.equal(officialTrailerUrl(now),f.trailerUrl);assert.ok(now.sources.includes(f.trailerSource));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(f.trailerUrl));const u=f.trailerUrl+"?unverified=1";assert.ok(officialTrailerUrl(now));added++;}
 const u="https://tv.apple.com/us/clip/unverified/umc.cmc.unknown";assert.equal(officialTrailerUrl({trailerUrl:u,trailerSource:u,trailerHost:"studio",trailerEvidence:"unverified"}),null);
 assert.equal(added,1);assert.equal(after.trailerUrl,before.trailerUrl+1);assert.equal(after.trailerUrl,322);for(const [k] of detailFields)if(k!=="trailerUrl")assert.equal(after[k],328,k);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit(),reg=JSON.parse(readFileSync(new URL("../docs/phase03-trailer-exceptions-r92.json",import.meta.url),"utf8"));assert.equal(a.counts.trackedMetadata.total,7165);assert.equal(a.counts.trackedMetadata.populated,7159);assert.equal(a.counts.trackedMetadata.remaining,6);
 assert.deepEqual(a.rows.filter(r=>r.missing.includes("trailerUrl")).map(r=>r.id).sort(),Object.keys(reg.exceptions).sort());for(const [k] of detailFields)assert.equal(a.rows.filter(r=>r.missing.includes(k)).length,328-after[k],k);
 console.log("R92 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R92 detailed coverage",JSON.stringify(after));console.log("R92 remaining trailers",JSON.stringify(Object.keys(reg.exceptions)));
});