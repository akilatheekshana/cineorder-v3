import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR81 as details,titleDetailsThroughR80,seasonSelectedR81} from "../src/editorial.js";
import {filmFactsR81,seasonFactsR81} from "../src/editorial-r81.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {detailedCoverage,detailFields} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R81 fills selected source-linked credits and classifications; exact phase inventory remains reconciled",()=>{
 assert.equal(Object.keys(filmFactsR81).length,15);assert.equal(Object.keys(seasonFactsR81).length,15);
 const before=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR80),after=detailedCoverage(titles.map(t=>t.e),details);
 const additions={director:0,cast:0,genres:0,rating:0};
 for(const {e} of titles){const old=titleDetailsThroughR80[e.id],now=details[e.id],f=filmFactsR81[e.id],s=seasonSelectedR81[e.id];if(!f&&!s){assert.equal(now,old,e.id);continue;}for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);assert.ok(old.sources.every(u=>now.sources.includes(u)));const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);if(f){for(const k of Object.keys(additions))if(f[k]!==undefined&&old[k]===undefined){assert.deepEqual(now[k],f[k]);additions[k]++;}for(const url of f.sources)assert.ok(now.sources.includes(url));}if(s){assert.equal(old.imdbSeason,seasonFactsR81[e.id].ordinal);assert.ok(page.html.includes(s.seasonListingEvidenceR78.url));for(const k of s.seasonListingEvidenceR78.fields){assert.equal(old[k],undefined);assert.deepEqual(now[k],s[k]);additions[k]++;}}}
 for(const [k,n] of Object.entries(additions))assert.equal(after[k],before[k]+n,k);assert.ok(additions.cast>=14);assert.equal(after.trailerUrl,96);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6821+Object.values(additions).reduce((x,y)=>x+y,0));for(const [k] of detailFields)assert.ok(a.rows.filter(r=>r.missing.includes(k)).length<=328-after[k],k);
 console.log("R81 additions",JSON.stringify(additions));console.log("R81 metadata progress",JSON.stringify(a.counts.trackedMetadata));console.log("R81 detailed coverage",JSON.stringify(after));
});