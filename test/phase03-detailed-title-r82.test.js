import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR82 as details,titleDetailsThroughR81} from "../src/editorial.js";
import {titleFactsR82} from "../src/editorial-r82.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R82 verifies all cast slots now populated and adds 28 exact studio-published trailer references",()=>{
 assert.equal(Object.keys(titleFactsR82).length,29);const oldC=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR81);assert.equal(oldC.cast,327);assert.equal(oldC.trailerUrl,96);
 for(const {e} of titles){const old=titleDetailsThroughR81[e.id],now=details[e.id],add=titleFactsR82[e.id];if(!add){assert.equal(now,old,e.id);continue;}for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);if(add.trailerUrl){assert.equal(old.trailerUrl,undefined,e.id);assert.equal(officialTrailerUrl(now),add.trailerUrl);assert.ok(now.sources.includes(add.trailerSource));assert.ok(page.html.includes(add.trailerUrl));}if(add.cast){assert.equal(old.cast,undefined);assert.deepEqual(now.cast,add.cast);}}
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.cast,328);assert.equal(c.trailerUrl,124);assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6892);for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-c[k],k);
 console.log("R82 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R82 detailed coverage",JSON.stringify(c));
});