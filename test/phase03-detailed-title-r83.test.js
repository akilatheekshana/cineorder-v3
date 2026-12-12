import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR83 as details,titleDetailsThroughR82,episodeDirectorsSelectedR83,seasonGenresSelectedR83,episodesFor} from "../src/editorial.js";
import {episodeDirectorCandidatesR83,seasonGenreFactsR83,trailerFactsR83,filmRatingFactsR83} from "../src/editorial-r83.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R83 exact episode-title matched selected directors and season genres; preserves previous facts",()=>{
 const before=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR82),after=detailedCoverage(titles.map(t=>t.e),details);
 const adds={director:0,genres:0,trailerUrl:0,rating:0};
 for(const {e} of titles){const old=titleDetailsThroughR82[e.id],now=details[e.id],d=episodeDirectorsSelectedR83[e.id],g=seasonGenresSelectedR83[e.id],tr=trailerFactsR83[e.id],r=filmRatingFactsR83[e.id];if(!d&&!g&&!tr&&!r){assert.equal(now,old,e.id);continue;}for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);if(d){assert.equal(old.director,undefined);assert.equal(now.director,d.director);assert.ok(page.html.includes("Selected episode directors (partial source listing)"));for(const x of d.episodeDirectorListingR83.episodes)assert.ok(episodesFor(e.id).some(ep=>ep.id===x.episodeId&&ep.name===x.title));adds.director++;}if(g){assert.equal(old.genres,undefined);assert.deepEqual(now.genres,g.genres);adds.genres++;}if(tr){assert.equal(old.trailerUrl,undefined);assert.equal(officialTrailerUrl(now),tr.trailerUrl);adds.trailerUrl++;}if(r){assert.equal(old.rating,undefined,e.id);assert.equal(now.rating,r.rating);assert.ok(now.sources.includes(r.sources[0]));adds.rating++;}}
 for(const [k,n] of Object.entries(adds))assert.equal(after[k],before[k]+n,k);assert.ok(adds.director>=20);assert.equal(adds.trailerUrl,4);assert.equal(adds.rating,3);
 assert.equal(after.cast,328);assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6892+Object.values(adds).reduce((a,b)=>a+b,0));for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-after[k],k);
 console.log("R83 additions",JSON.stringify(adds));console.log("R83 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R83 detailed coverage",JSON.stringify(after));for(const [k] of detailFields)if(k!=="trailerUrl")console.log("R83 remaining "+k+" "+JSON.stringify(a.rows.filter(r=>r.missing.includes(k)).map(r=>r.id)));
});