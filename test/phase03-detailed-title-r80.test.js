import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR80 as details,titleDetailsThroughR79} from "../src/editorial.js";
import {titleFactsR80} from "../src/editorial-r80.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R80 closes all remaining Bond trailer fields and eleven official Star Wars trailer fields without changing previous values",()=>{
 assert.equal(Object.keys(titleFactsR80).length,35);
 for(const {e} of titles){const old=titleDetailsThroughR79[e.id],now=details[e.id],add=titleFactsR80[e.id];if(!add){assert.equal(now,old,e.id);continue;}assert.equal(old.trailerUrl,undefined,e.id);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.equal(officialTrailerUrl(now),add.trailerUrl);assert.ok(now.sources.includes(add.trailerSource));const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes(add.trailerUrl));}
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.trailerUrl,96);assert.equal(titles.filter(t=>t.e.id.startsWith("james-bond-")&&officialTrailerUrl(details[t.e.id])).length,25);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6821);for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-c[k],k);
 console.log("R80 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R80 detailed coverage",JSON.stringify(c));
});
