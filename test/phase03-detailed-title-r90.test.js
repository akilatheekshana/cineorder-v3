import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR90 as details,titleDetailsThroughR89} from "../src/editorial.js";
import {titleFactsR90} from "../src/editorial-r90.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R90 adds eight exact publisher trailer pages and rejects arbitrary new studio URLs",()=>{
 const before=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR89),after=detailedCoverage(titles.map(t=>t.e),details);let added=0;
 assert.equal(Object.keys(titleFactsR90).length,8);
 for(const {e} of titles){const old=titleDetailsThroughR89[e.id],now=details[e.id],f=titleFactsR90[e.id];if(!f){assert.equal(now,old,e.id);continue;}assert.equal(old.trailerUrl,undefined,e.id);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.equal(officialTrailerUrl(now),f.trailerUrl);assert.ok(now.sources.includes(f.trailerSource));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(f.trailerUrl));added++;}
 for(const u of ["https://video.disney.com/watch/unverified-trailer","https://www.marvel.com/watch/trailers-and-extras/unverified-trailer"]){assert.equal(officialTrailerUrl({trailerUrl:u,trailerSource:u,trailerHost:"studio",trailerEvidence:"unverified"}),null);}
 assert.equal(added,8);assert.equal(after.trailerUrl,before.trailerUrl+added);for(const [k] of detailFields)if(k!=="trailerUrl")assert.equal(after[k],328,k);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=7150);for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-after[k],k);
 console.log("R90 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R90 detailed coverage",JSON.stringify(after));console.log("R90 remaining trailers",JSON.stringify(a.rows.filter(r=>r.missing.includes("trailerUrl")).map(r=>r.id)));
});