import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR78 as details,titleDetailsThroughR77,seasonSelectedR78,selectSeasonListingsR78} from "../src/editorial.js";
import {seasonFactsR78,trailerFactsR78} from "../src/editorial-r78.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R78 additive season-specific credits, classifications, and six sourced trailers",()=>{
 const oldCoverage=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR77);
 const nowCoverage=detailedCoverage(titles.map(t=>t.e),details);
 assert.equal(Object.keys(seasonFactsR78).length,34);
 assert.equal(Object.keys(trailerFactsR78).length,6);
 const adds={director:0,cast:0,genres:0,rating:0,trailerUrl:0};
 for(const {e} of titles){const old=titleDetailsThroughR77[e.id],now=details[e.id],selected=seasonSelectedR78[e.id],trailer=trailerFactsR78[e.id];if(!selected&&!trailer){assert.equal(now,old,e.id);continue;}assert.ok(old);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);if(selected){assert.equal(old.imdbSeason,seasonFactsR78[e.id].ordinal);assert.ok(page.html.includes(selected.seasonListingEvidenceR78.url));for(const k of selected.seasonListingEvidenceR78.fields){assert.equal(old[k],undefined);assert.deepEqual(now[k],selected[k]);adds[k]++;}}if(trailer){assert.equal(old.trailerUrl,undefined,e.id);assert.equal(officialTrailerUrl(now),trailer.trailerUrl);assert.ok(page.html.includes(trailer.trailerUrl));adds.trailerUrl++;}}
 assert.equal(adds.trailerUrl,6);assert.ok(adds.rating>=12);assert.ok(adds.cast>=12);for(const [k,n] of Object.entries(adds))assert.equal(nowCoverage[k],oldCoverage[k]+n,k);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});const audit=phase03Audit();assert.equal(audit.counts.trackedMetadata.total,7165);assert.ok(audit.counts.trackedMetadata.populated>=6659+Object.values(adds).reduce((a,b)=>a+b,0));
 for(const [k] of detailFields)assert.ok(audit.rows.filter(r=>r.missing.includes(k)).length<=328-nowCoverage[k],k);
 assert.deepEqual(selectSeasonListingsR78({x:{imdbSeason:2}},{x:{...seasonFactsR78["sonic-prime-1"]}}),{});
 console.log("R78 verified additions",JSON.stringify(adds));console.log("R78 detailed coverage",JSON.stringify(nowCoverage));console.log("R78 metadata progress",JSON.stringify(audit.counts.trackedMetadata));
});
