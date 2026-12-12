import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR79 as details,titleDetailsThroughR78,seasonSelectedR79} from "../src/editorial.js";
import {seasonFactsR79,trailerFactsR79} from "../src/editorial-r79.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {officialTrailerUrl,detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R79 larger season-specific factual references, exact studio trailer IDs and unresolved field inventory",()=>{
 const oldCoverage=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR78),nowCoverage=detailedCoverage(titles.map(t=>t.e),details);
 const adds={director:0,cast:0,genres:0,rating:0,trailerUrl:0};
 assert.equal(Object.keys(seasonFactsR79).length,32);assert.equal(Object.keys(trailerFactsR79).length,9);
 for(const {e} of titles){const old=titleDetailsThroughR78[e.id],now=details[e.id],selected=seasonSelectedR79[e.id],trailer=trailerFactsR79[e.id];if(!selected&&!trailer){assert.equal(now,old,e.id);continue;}assert.ok(old);for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);if(selected){assert.equal(old.imdbSeason,seasonFactsR79[e.id].ordinal);assert.ok(page.html.includes(selected.seasonListingEvidenceR78.url));for(const k of selected.seasonListingEvidenceR78.fields){assert.equal(old[k],undefined);assert.deepEqual(now[k],selected[k]);adds[k]++;}}if(trailer){assert.equal(old.trailerUrl,undefined,e.id);assert.equal(officialTrailerUrl(now),trailer.trailerUrl);assert.ok(page.html.includes(trailer.trailerUrl));adds.trailerUrl++;}}
 assert.equal(adds.trailerUrl,9);assert.ok(adds.cast+adds.rating+adds.genres+adds.director>0);for(const [k,n] of Object.entries(adds))assert.equal(nowCoverage[k],oldCoverage[k]+n,k);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const audit=phase03Audit();assert.equal(audit.counts.trackedMetadata.total,7165);assert.ok(audit.counts.trackedMetadata.populated>=6716+Object.values(adds).reduce((a,b)=>a+b,0));
 const gaps=Object.fromEntries(detailFields.map(([k])=>[k,audit.rows.filter(r=>r.missing.includes(k)).map(r=>r.id)]));for(const [k] of detailFields)assert.ok(gaps[k].length<=328-nowCoverage[k],k);assert.equal(Object.values(gaps).flat().length,audit.counts.trackedMetadata.remaining);
 console.log("R79 verified additions",JSON.stringify(adds));console.log("R79 detailed coverage",JSON.stringify(nowCoverage));console.log("R79 metadata progress",JSON.stringify(audit.counts.trackedMetadata));for(const [k,ids] of Object.entries(gaps))console.log("R79 exact gaps "+k+" "+JSON.stringify(ids));
});
