import test from "node:test";
import assert from "node:assert/strict";
import {episodesFor,episodeFacts,fillMissingEpisodeFacts,episodeFactsThroughE3} from "../src/editorial.js";
import {badBatchB7} from "../src/editorial-12-15-b7.js";
import {renderRoute} from "../src/site.js";
test("B7 completes all existing Bad Batch episodes' summary, runtime and date fields",()=>{
 assert.equal(Object.keys(badBatchB7).length,26);
 assert.equal(Object.values(badBatchB7).filter(f=>f.summary).length,24);
 assert.equal(Object.values(badBatchB7).filter(f=>f.runtime).length,8);
 for(const [s,n] of [[1,16],[2,16],[3,15]]){
  const p="star-wars-bad"+s,eps=episodesFor(p);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:n},(_,i)=>p+"-ep"+(i+1)));
  for(const e of eps){const f=episodeFacts[e.id];assert.ok(f.summary,e.id);assert.ok(f.runtime>0,e.id);assert.ok(f.date,e.id);}
 }
 for(const [n,r] of [[1,23],[2,27],[3,29],[4,23],[5,27],[6,26],[12,29],[14,26]])assert.equal(episodeFacts["star-wars-bad2-ep"+n].runtime,r);
 assert.match(episodeFacts["star-wars-bad2-ep2"].runtimeLabel,/TheTVDB differs/);
 assert.match(episodeFacts["star-wars-bad2-ep12"].runtimeLabel,/listings agree/);
 assert.equal(episodeFacts["star-wars-bad2-ep13"].runtime,29);
 assert.match(renderRoute("/episode/star-wars-bad2-ep12").html,/29 min/);
 assert.equal(episodeFactsThroughE3["planet-classic-7-ep1"].runtime,undefined);assert.equal(episodeFacts["planet-classic-7-ep1"].runtime,24);
});
test("Sequential additive enrichment preserves earlier fields and unions sources on overlapping episodes",()=>{
 const base={a:{runtime:25,runtimeLabel:"original",sources:["https://example.com/a"]}};
 const first={a:{runtime:30,runtimeLabel:"other",date:"2020-01-01",sources:["https://example.com/b"]}};
 const second={a:{date:"2020-02-01",summary:"New summary",sources:["https://example.com/c","https://example.com/b"]}};
 const result=fillMissingEpisodeFacts(base,[first,second]);
 assert.deepEqual(result.a,{runtime:25,runtimeLabel:"original",date:"2020-01-01",summary:"New summary",sources:["https://example.com/a","https://example.com/b","https://example.com/c"]});
 assert.deepEqual(base.a,{runtime:25,runtimeLabel:"original",sources:["https://example.com/a"]});
 assert.equal(episodeFacts["star-wars-bad2-ep7"].runtime,26);
 assert.ok(episodeFacts["star-wars-bad2-ep7"].sources.includes("https://www.tvmaze.com/shows/49190/star-wars-the-bad-batch/episodeguide"));
 assert.ok(episodeFacts["star-wars-bad2-ep7"].sources.includes("https://www.starwars.com/news/star-wars-the-bad-batch-season-2-episode-guides"));
});
