import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR76 as details,titleDetailsThroughR75} from "../src/editorial.js";
import {titleFactsR76} from "../src/editorial-r76.js";
import {officialTrailerUrl,detailedCoverage} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R76 adds eight direct publisher trailers and one selected cast without replacing prior facts",()=>{
 assert.equal(Object.keys(titleFactsR76).length,8);
 for(const {e} of titles){
  const old=titleDetailsThroughR75[e.id],now=details[e.id],add=titleFactsR76[e.id];
  if(!add){assert.equal(now,old,e.id);continue;}
  assert.ok(old);assert.equal(old.trailerUrl,undefined,e.id);
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(old.sources.every(u=>now.sources.includes(u)));
  assert.equal(officialTrailerUrl(now),add.trailerUrl);
  assert.ok(now.sources.includes(add.trailerUrl));
  const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(add.trailerUrl));
  if(add.cast){assert.equal(old.cast,undefined);assert.deepEqual(now.cast,add.cast);}
 }
 const c=detailedCoverage(titles.map(t=>t.e),details);
 assert.equal(c.trailerUrl,39);assert.equal(c.cast,259);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6652);
 console.log("R76 metadata progress",JSON.stringify(a.counts.trackedMetadata));
});
