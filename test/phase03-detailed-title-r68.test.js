import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR68 as details,titleDetailsThroughR67} from "../src/editorial.js";
import {titleFactsR68} from "../src/editorial-r68.js";
import {detailedCoverage,imdbUrl,officialTrailerUrl} from "../src/detail-coverage.js";
import {titles,renderRoute} from "../src/site.js";
test("R68 individually matched film identifiers and source-attributed trailer links preserve all prior metadata",()=>{
 assert.equal(Object.keys(titleFactsR68).length,32);
 for(const {e} of titles){const old=titleDetailsThroughR67[e.id],now=details[e.id],added=titleFactsR68[e.id];
 if(!added){assert.equal(now,old,e.id);continue;}
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
 assert.equal(now.imdbId,added.imdbId);assert.ok(now.imdbSource.includes("/title/"+now.imdbId+"/"));
 const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes(imdbUrl(now)));assert.ok(p.html.includes('data-watch="'+e.id+'"'));
 if(added.trailerUrl){assert.equal(officialTrailerUrl(now),added.trailerUrl);assert.ok(p.html.includes(added.trailerUrl));assert.match(p.html,/Trailer reference/);}}
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.total,328);assert.equal(c.imdbId,124);assert.equal(c.trailerUrl,3);
 assert.equal(new Set(Object.values(details).map(f=>f.imdbId).filter(Boolean)).size,124);
 assert.match(renderRoute("/catalogue-coverage").html,/Detailed title metadata/);
 console.log("R68 detailed coverage",JSON.stringify(c));
});
