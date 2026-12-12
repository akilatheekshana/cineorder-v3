import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR72 as details,titleDetailsThroughR71} from "../src/editorial.js";
import {titleFactsR72} from "../src/editorial-r72.js";
import {detailedCoverage,imdbUrl,officialTrailerUrl} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
test("R72 all 328 reference URLs are unique, with qualified seasons, language and trailer evidence",()=>{
 assert.equal(Object.keys(titleFactsR72).length,73);
 let addedIds=0,addedAudio=0,addedTrailers=0;
 for(const {e} of titles){const old=titleDetailsThroughR71[e.id],now=details[e.id],added=titleFactsR72[e.id];
 if(!added){assert.equal(now,old,e.id);continue;}
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
 if(added.imdbId){addedIds++;assert.equal(old.imdbId,undefined);assert.match(e.kind,/season/i);assert.equal(now.imdbSeason,added.imdbSeason);assert.equal(imdbUrl(now),"https://www.imdb.com/title/"+added.imdbId+"/episodes/?season="+added.imdbSeason);}
 if(added.language){addedAudio++;assert.equal(now.language,added.language);assert.match(now.language,/series-level Original Audio/);}
 if(added.trailerUrl){addedTrailers++;assert.equal(officialTrailerUrl(now),added.trailerUrl);}
 const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(imdbUrl(now)));assert.ok(page.html.includes('data-watch="'+e.id+'"'));assert.match(page.html,/Detailed field status/);
 }
 assert.equal(addedIds,72);assert.equal(addedAudio,12);assert.equal(addedTrailers,2);
 const urls=titles.map(({e})=>imdbUrl(details[e.id]));assert.ok(urls.every(Boolean));assert.equal(new Set(urls).size,328);
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.imdbId,328);assert.equal(c.language,13);assert.equal(c.trailerUrl,8);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 assert.equal(catalogueCoverage().titles.date,328);assert.equal(catalogueCoverage().titles.runtime,245);
 console.log("R72 detailed coverage",JSON.stringify(c));
});
