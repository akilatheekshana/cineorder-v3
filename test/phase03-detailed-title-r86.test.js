import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR86 as details,titleDetailsThroughR85} from "../src/editorial.js";
import {titleFactsR86} from "../src/editorial-r86.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R86 fills 51 distinct title-specific publisher trailer fields without changing prior data",()=>{
 const before=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR85),after=detailedCoverage(titles.map(t=>t.e),details);let added=0;
 assert.equal(Object.keys(titleFactsR86).length,51);assert.equal(new Set(Object.values(titleFactsR86).map(f=>f.trailerUrl)).size,51);
 for(const {e} of titles){const old=titleDetailsThroughR85[e.id],now=details[e.id],f=titleFactsR86[e.id];if(!f){assert.equal(now,old,e.id);continue;}assert.equal(old.trailerUrl,undefined,e.id);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.equal(officialTrailerUrl(now),f.trailerUrl);assert.ok(now.sources.includes(f.trailerSource));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(f.trailerUrl));added++;}
 assert.equal(added,51);assert.equal(after.trailerUrl,before.trailerUrl+added);for(const [k] of detailFields)if(k!=="trailerUrl")assert.equal(after[k],328,k);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6984+added);for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-after[k],k);
 console.log("R86 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R86 detailed coverage",JSON.stringify(after));
 console.log("R86 remaining trailers",JSON.stringify(a.rows.filter(r=>r.missing.includes("trailerUrl")).map(r=>r.id)));
});