import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR67 as details,titleDetailsThroughR63} from "../src/editorial.js";
import {titleFactsR67} from "../src/editorial-r67.js";
import {detailFields,detailFlags,detailedCoverage,imdbUrl,officialTrailerUrl} from "../src/detail-coverage.js";
import {titles,renderRoute} from "../src/site.js";
test("R67 direct identifiers preserve title identity and prior facts; detailed coverage independent of primary completeness",()=>{
 assert.equal(Object.keys(titleFactsR67).length,92);
 for(const {e} of titles){const old=titleDetailsThroughR63[e.id],now=details[e.id],added=titleFactsR67[e.id];
 if(!added){assert.equal(now,old,e.id);continue;}
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(old.sources.includes(added.imdbSource));
 assert.equal(now.imdbId,added.imdbId);assert.ok(added.imdbSource.includes("/title/"+now.imdbId+"/"));
 const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes(imdbUrl(now)));assert.ok(p.html.includes('data-watch="'+e.id+'"'));}
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.total,328);assert.equal(c.imdbId,92);
 assert.equal(new Set(Object.values(details).map(f=>f.imdbId).filter(Boolean)).size,92);
 for(let i=1;i<=5;i++){const f=details["monsterverse-"+i];assert.ok(f.director&&f.cast.length&&f.genres.length);}
 assert.equal(imdbUrl({imdbId:"javascript:alert(1)"}),null);
 assert.equal(officialTrailerUrl({trailerUrl:"https://example.com/watch?v=abcdefghijk",trailerSource:"test"}),null);
 assert.match(renderRoute("/catalogue-coverage").html,/Detailed title metadata/);
 assert.match(renderRoute("/catalogue-coverage/monsterverse/monsterverse-1").html,/IMDb title identifier/);
 console.log("R67 detailed coverage",JSON.stringify(c));
});
