import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {titleDetailsThroughR75 as details,titleDetailsThroughR74,episodeCreditsSelectedR75} from "../src/editorial.js";
import {episodeCreditFactsR75} from "../src/editorial-r75-credits.js";
import {titleFactsR75} from "../src/editorial-r75.js";
import {officialTrailerUrl,detailedCoverage} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R75 episode-linked credits, seven additional trailers and external smoke evidence preserve prior facts",()=>{
 const report=JSON.parse(readFileSync(new URL("../docs/PHASE03-EPISODE-CREDITS-R75.json",import.meta.url),"utf8"));
 assert.equal(report.matched,26);assert.equal(Object.keys(episodeCreditFactsR75).length,26);
 assert.equal(Object.keys(titleFactsR75).length,7);
 const add={director:0,cast:0,trailerUrl:0};
 for(const {e} of titles){const old=titleDetailsThroughR74[e.id],now=details[e.id],credit=episodeCreditsSelectedR75[e.id],trailer=titleFactsR75[e.id];if(!credit&&!trailer){assert.equal(old,now,e.id);continue;}
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));
 const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes('data-watch="'+e.id+'"'));
 if(credit){assert.match(e.kind,/season/i);assert.equal(old.imdbSeason,episodeCreditFactsR75[e.id].episodeCreditOrdinal);assert.match(page.html,/Episode-linked credit evidence/);
 for(const [k,v] of Object.entries(credit.episodeCreditEvidence)){assert.equal(old[k],undefined);assert.deepEqual(now[k],credit[k]);assert.ok(v.episodeIds.every(q=>now.sources.includes("https://www.wikidata.org/wiki/"+q)));add[k]++;}}
 if(trailer){assert.equal(old.trailerUrl,undefined);assert.equal(officialTrailerUrl(now),trailer.trailerUrl);assert.ok(page.html.includes(trailer.trailerUrl));add.trailerUrl++;}
 }
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(add.trailerUrl,7);assert.equal(c.trailerUrl,31);assert.equal(c.director,248+add.director);assert.equal(c.cast,248+add.cast);assert.equal(c.language,328);assert.equal(c.imdbId,328);
 assert.equal(officialTrailerUrl({trailerHost:"studio",trailerUrl:"https://www.lionsgate.com/movies/test",trailerSource:"https://www.lionsgate.com/movies/test",trailerEvidence:"test"}),null);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const smoke=JSON.parse(readFileSync(new URL("../docs/PHASE03-STAGING-SMOKE-R75.json",import.meta.url),"utf8"));assert.equal(smoke.routes.length,7);assert.ok(smoke.routes.every(r=>r.status==="content_retrieved"));
 const a=phase03Audit();assert.ok(a.counts.trackedMetadata.populated>=6602+add.director+add.cast+7);assert.equal(a.counts.trackedMetadata.total,7165);
 console.log("R75 selected additions",JSON.stringify(add));console.log("R75 detailed coverage",JSON.stringify(c));console.log("R75 metadata progress",JSON.stringify(a.counts.trackedMetadata));
});
