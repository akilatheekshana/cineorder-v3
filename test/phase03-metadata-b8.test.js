import test from "node:test";
import assert from "node:assert/strict";
import {episodesFor,episodeFactsThroughE2 as episodeFacts} from "../src/editorial.js";
import {resistanceB8} from "../src/editorial-12-15-b8.js";
import {renderRoute} from "../src/site.js";
test("B8 preserves Resistance split episode IDs and adds source-specific fields",()=>{
 assert.equal(Object.keys(resistanceB8).length,39);
 assert.equal(Object.values(resistanceB8).filter(f=>f.summary).length,34);
 assert.equal(Object.values(resistanceB8).filter(f=>f.runtime).length,38);
 for(const [s,n] of [[1,21],[2,19]]){
  const p="star-wars-res"+s,eps=episodesFor(p);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:n},(_,i)=>p+"-ep"+(i+1)));
  for(const e of eps){const f=episodeFacts[e.id];assert.ok(f.summary,e.id);assert.ok(f.date,e.id);if(s===2||e.number>=3)assert.ok(f.runtime>0,e.id);}
 }
 assert.equal(episodeFacts["star-wars-res1-ep1"].runtime,undefined);
 assert.equal(episodeFacts["star-wars-res1-ep2"].runtime,undefined);
 assert.equal(episodeFacts["star-wars-res1-ep3"].runtime,22);
 assert.equal(episodeFacts["star-wars-res1-ep3"].date,"2018-10-14");
 assert.equal(episodeFacts["star-wars-res1-ep4"].date,"2018-10-21");
});
test("B8 keeps individual finale durations and source discrepancies explicit",()=>{
 const a=episodeFacts["star-wars-res2-ep18"],b=episodeFacts["star-wars-res2-ep19"];
 assert.equal(a.runtime,26);assert.equal(b.runtime,27);
 assert.equal(a.date,"2020-01-26");assert.equal(b.date,"2020-01-26");
 assert.match(a.runtimeLabel,/TV Guide combines both parts/);
 assert.match(episodeFacts["star-wars-res2-ep1"].runtimeLabel,/TV Guide lists 22 min/);
 assert.match(renderRoute("/episode/star-wars-res2-ep19").html,/27 min/);
 assert.ok(b.sources.includes("https://www.tvmaze.com/shows/36483/star-wars-resistance/episodeguide"));
 assert.ok(b.sources.includes("https://www.starwars.com/series/star-wars-resistance/the-escape-part-2-episode-guide"));
});
