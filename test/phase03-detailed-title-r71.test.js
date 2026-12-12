import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR71 as details,titleDetailsThroughR70} from "../src/editorial.js";
import {titleFactsR71} from "../src/editorial-r71.js";
import {detailedCoverage,imdbUrl} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
test("R71 completes non-season identifier matching and adds distinct season reference URLs",()=>{
 assert.equal(Object.keys(titleFactsR71).length,31);
 let applied=0,season=0;
 for(const {e} of titles){const old=titleDetailsThroughR70[e.id],now=details[e.id],added=titleFactsR71[e.id];
 if(!added){assert.equal(now,old,e.id);continue;}applied++;
 assert.equal(old.imdbId,undefined);
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
 assert.equal(now.imdbId,added.imdbId);assert.equal(now.imdbEvidence,added.imdbEvidence);
 const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes(imdbUrl(now)));assert.ok(p.html.includes('data-watch="'+e.id+'"'));
 if(added.imdbSeason){season++;assert.match(e.kind,/season/i);assert.equal(imdbUrl(now),"https://www.imdb.com/title/"+added.imdbId+"/episodes/?season="+added.imdbSeason);assert.ok(p.html.includes("IMDb season "+added.imdbSeason+" episode list"));}
 }
 assert.equal(applied,31);assert.equal(season,11);
 const non=titles.filter(({e})=>!/season/i.test(e.kind));assert.equal(non.length,245);assert.ok(non.every(({e})=>imdbUrl(details[e.id])));assert.equal(new Set(non.map(({e})=>details[e.id].imdbId)).size,245);
 const urls=titles.map(({e})=>imdbUrl(details[e.id])).filter(Boolean);assert.equal(urls.length,256);assert.equal(new Set(urls).size,256);
 assert.equal(imdbUrl({imdbId:"tt0458290",imdbSeason:-1}),null);assert.equal(imdbUrl({imdbId:"tt0458290",imdbSeason:"1"}),null);
 const c=detailedCoverage(titles.map(t=>t.e),details);assert.equal(c.imdbId,256);assert.equal(c.language,1);assert.equal(c.trailerUrl,6);
 assert.match(renderRoute("/title/matrix-3").html,/English, Japanese/);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 console.log("R71 detailed coverage",JSON.stringify(c));
});
