import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {titleDetailsThroughR91 as details,titleDetailsThroughR90} from "../src/editorial.js";
import {titleFactsR91} from "../src/editorial-r91.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R91 eight exact distributor trailer clips and reconciled open exception register",()=>{
 const before=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR90),after=detailedCoverage(titles.map(t=>t.e),details);let added=0;
 for(const {e} of titles){const old=titleDetailsThroughR90[e.id],now=details[e.id],f=titleFactsR91[e.id];if(!f){assert.equal(now,old,e.id);continue;}assert.equal(old.trailerUrl,undefined,e.id);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.equal(officialTrailerUrl(now),f.trailerUrl);assert.ok(now.sources.includes(f.trailerSource));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(f.trailerUrl));const u=f.trailerUrl+"?unverified=1";assert.equal(officialTrailerUrl({...f,trailerUrl:u,trailerSource:u}),null);added++;}
 const u="https://tv.apple.com/us/clip/unverified/umc.cmc.unknown";assert.equal(officialTrailerUrl({trailerUrl:u,trailerSource:u,trailerHost:"studio",trailerEvidence:"unverified"}),null);
 assert.equal(added,8);assert.equal(after.trailerUrl,before.trailerUrl+8);assert.equal(after.trailerUrl,321);for(const [k] of detailFields)if(k!=="trailerUrl")assert.equal(after[k],328,k);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit(),reg=JSON.parse(readFileSync(new URL("../docs/phase03-trailer-exceptions-r91.json",import.meta.url),"utf8"));assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=7158);assert.ok(a.counts.trackedMetadata.remaining<=7);
 assert.ok(a.rows.filter(r=>r.missing.includes("trailerUrl")).every(r=>Object.hasOwn(reg.exceptions,r.id)));for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-after[k],k);
 console.log("R91 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R91 detailed coverage",JSON.stringify(after));console.log("R91 remaining trailers",JSON.stringify(Object.keys(reg.exceptions)));
});