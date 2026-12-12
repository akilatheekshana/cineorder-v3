import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR85 as details,titleDetailsThroughR84} from "../src/editorial.js";
import {titleFactsR85} from "../src/editorial-r85.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R85 closes all age-classification fields and adds three publisher-specific trailers",()=>{
 const before=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR84),after=detailedCoverage(titles.map(t=>t.e),details),adds={rating:0,trailerUrl:0};
 for(const {e} of titles){const old=titleDetailsThroughR84[e.id],now=details[e.id],f=titleFactsR85[e.id];if(!f){assert.equal(now,old,e.id);continue;}for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);for(const url of [...old.sources,...f.sources])assert.ok(now.sources.includes(url));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);
 for(const k of Object.keys(adds))if(f[k]!==undefined){assert.equal(old[k],undefined,e.id+" "+k);assert.equal(now[k],f[k]);adds[k]++;if(k==="trailerUrl"){assert.equal(officialTrailerUrl(now),f[k]);assert.ok(page.html.includes(f[k]));}}}
 assert.deepEqual(adds,{rating:4,trailerUrl:3});for(const [k,n] of Object.entries(adds))assert.equal(after[k],before[k]+n,k);for(const [k] of detailFields)if(k!=="trailerUrl")assert.equal(after[k],328,k);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6984);for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-after[k],k);
 console.log("R85 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R85 detailed coverage",JSON.stringify(after));console.log("R85 remaining trailer IDs",JSON.stringify(a.rows.filter(r=>r.missing.includes("trailerUrl")).map(r=>r.id)));
});