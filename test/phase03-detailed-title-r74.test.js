import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR74 as details,titleDetailsThroughR73,seasonSelectedR74} from "../src/editorial.js";
import {seasonFactsR74} from "../src/editorial-r74-season.js";
import {titleFactsR74} from "../src/editorial-r74.js";
import {detailedCoverage,officialTrailerUrl} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R74 fills remaining language slots, adds official external trailer pages and only season-specific selected credits",()=>{
 assert.equal(Object.values(titleFactsR74).filter(x=>x.language).length,8);
 assert.equal(Object.values(titleFactsR74).filter(x=>x.trailerUrl).length,16);
 assert.equal(Object.keys(seasonFactsR74).length,13);
 for(const {e} of titles){const old=titleDetailsThroughR73[e.id],now=details[e.id],season=seasonSelectedR74[e.id],added=titleFactsR74[e.id];
 if(!season&&!added){assert.equal(now,old,e.id);continue;}
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));
 const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes('data-watch="'+e.id+'"'));
 if(season){assert.match(e.kind,/season/i);assert.equal(old.imdbSeason,seasonFactsR74[e.id].seasonOrdinal);for(const k of season.seasonWikidataFields){assert.equal(old[k],undefined);assert.deepEqual(now[k],season[k]);}assert.ok(page.html.includes("Wikidata season "+season.seasonWikidataId));}
 if(added?.language){assert.equal(old.language,undefined);assert.equal(now.language,added.language);}
 if(added?.trailerUrl){assert.equal(old.trailerUrl,undefined);assert.equal(officialTrailerUrl(now),added.trailerUrl);assert.ok(page.html.includes(added.trailerUrl));}
 }
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.language,328);assert.equal(c.trailerUrl,24);assert.equal(c.imdbId,328);
 assert.equal(officialTrailerUrl({trailerHost:"studio",trailerUrl:"https://example.com/trailer",trailerSource:"https://example.com/trailer",trailerEvidence:"test"}),null);
 assert.equal(officialTrailerUrl({trailerHost:"studio",trailerUrl:"https://www.starwars.com/video/official-trailer-ahsoka?x=1",trailerSource:"https://www.starwars.com/video/official-trailer-ahsoka?x=1",trailerEvidence:"test"}),null);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6587);console.log("R74 season selections",JSON.stringify(Object.fromEntries(["director","cast","genres","rating"].map(k=>[k,Object.values(seasonSelectedR74).filter(x=>x[k]).length]))));console.log("R74 detailed coverage",JSON.stringify(c));console.log("R74 metadata progress",JSON.stringify(a.counts.trackedMetadata));
});
