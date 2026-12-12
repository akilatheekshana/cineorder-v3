import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR77 as details,titleDetailsThroughR76} from "../src/editorial.js";
import {titleFactsR77} from "../src/editorial-r77.js";
import {titles,renderRoute} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R77 adds seven publisher-specific trailers without altering previous facts or IDs",()=>{
 assert.equal(Object.keys(titleFactsR77).length,7);
 for(const {e} of titles){const old=titleDetailsThroughR76[e.id],now=details[e.id],add=titleFactsR77[e.id];if(!add){assert.equal(old,now,e.id);continue;}assert.equal(old.trailerUrl,undefined,e.id);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v);assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.equal(officialTrailerUrl(now),add.trailerUrl);const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(add.trailerUrl));}
 assert.equal(detailedCoverage(titles.map(t=>t.e),details).trailerUrl,46);const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6659);
});
