import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR69 as details,titleDetailsThroughR68} from "../src/editorial.js";
import {titleFactsR69} from "../src/editorial-r69.js";
import {detailedCoverage,imdbUrl,officialTrailerUrl} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
test("R69 matched identifiers, selected cast and attributed trailer links preserve prior facts and stable title IDs",()=>{
 assert.equal(Object.keys(titleFactsR69).length,46);
 for(const {e} of titles){
  const old=titleDetailsThroughR68[e.id],now=details[e.id],added=titleFactsR69[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
  assert.equal(now.imdbId,added.imdbId);assert.ok(now.imdbSource.includes("/title/"+now.imdbId+"/"));
  const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes(imdbUrl(now)));assert.ok(p.html.includes('data-watch="'+e.id+'"'));
  if(added.trailerUrl){assert.equal(officialTrailerUrl(now),added.trailerUrl);assert.ok(p.html.includes(added.trailerUrl));assert.match(p.html,/Trailer reference/);}
  if(added.cast)assert.ok(now.cast.length);
 }
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.total,328);assert.equal(c.imdbId,170);assert.equal(c.trailerUrl,6);
 assert.equal(new Set(Object.values(details).map(f=>f.imdbId).filter(Boolean)).size,170);
 for(let i=1;i<=25;i++)assert.ok(details["james-bond-"+i].cast.length);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 assert.equal(catalogueCoverage().titles.date,328);assert.equal(catalogueCoverage().titles.runtime,245);
 console.log("R69 detailed coverage",JSON.stringify(c));
});
