import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR70 as details,titleDetailsThroughR69} from "../src/editorial.js";
import {titleFactsR70} from "../src/editorial-r70.js";
import {detailedCoverage,imdbUrl} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
test("R70 matches 55 remaining film identifiers without replacing prior selections",()=>{
 assert.equal(Object.keys(titleFactsR70).length,55);
 assert.equal(Object.values(titleFactsR70).filter(v=>v.imdbEvidence.startsWith("Indexed")).length,5);
 let applied=0;
 for(const {e} of titles){const old=titleDetailsThroughR69[e.id],now=details[e.id],added=titleFactsR70[e.id];
 if(!added){assert.equal(now,old,e.id);continue;}applied++;
 assert.equal(old.imdbId,undefined);assert.doesNotMatch(e.kind,/season/i);
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
 assert.equal(now.imdbId,added.imdbId);assert.equal(now.imdbEvidence,added.imdbEvidence);
 const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes(imdbUrl(now)));assert.ok(p.html.includes('data-watch="'+e.id+'"'));assert.ok(p.html.includes(now.imdbEvidence));
 }
 assert.equal(applied,55);assert.equal(details["predator-2"].imdbId,"tt0100403");
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.imdbId,225);assert.equal(c.trailerUrl,6);
 assert.equal(new Set(Object.values(details).map(f=>f.imdbId).filter(Boolean)).size,225);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 assert.equal(catalogueCoverage().titles.date,328);assert.equal(catalogueCoverage().titles.runtime,245);
 console.log("R70 detailed coverage",JSON.stringify(c));
});
