import test from "node:test";
import assert from "node:assert/strict";
import {episodesFor,episodeFacts,episodeFactsThroughE3} from "../src/editorial.js";
import {daredevilB3} from "../src/editorial-12-15-b3.js";
import {renderRoute} from "../src/site.js";
test("B3 fills missing Daredevil facts across all three original seasons and retains IDs",()=>{
 assert.equal(Object.keys(daredevilB3).length,39);
 for(const [p,date] of [[1,"2015-04-10"],[3,"2016-03-18"],[11,"2018-10-19"]]){
  const eps=episodesFor("defenders-"+p);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:13},(_,i)=>"defenders-"+p+"-ep"+(i+1)));
  for(const e of eps){const f=episodeFacts[e.id];assert.ok(f.summary,e.id);assert.ok(f.runtime>0,e.id);assert.equal(f.date,date,e.id);assert.ok(f.runtimeLabel);assert.ok(f.dateLabel);}
 }
 assert.equal(Object.values(daredevilB3).filter(f=>f.summary).length,13);
 assert.equal(Object.values(daredevilB3).filter(f=>f.runtime).length,31);
 assert.equal(Object.values(daredevilB3).filter(f=>f.date).length,25);
});
test("B3 retains existing Apple and Disney runtimes, labels differences and renders new fields",()=>{
 for(const [id,runtime] of [["defenders-1-ep1",53],["defenders-1-ep2",52],["defenders-1-ep5",55],["defenders-3-ep1",46],["defenders-11-ep1",50]])assert.equal(episodeFacts[id].runtime,runtime);
 assert.equal(episodeFacts["defenders-3-ep10"].runtime,52);
 assert.match(episodeFacts["defenders-3-ep10"].runtimeLabel,/TVmaze differs/);
 assert.match(episodeFacts["defenders-1-ep9"].runtimeLabel,/TheTVDB differs/);
 assert.match(renderRoute("/episode/defenders-11-ep13").html,/2018-10-19/);
 assert.match(renderRoute("/episode/defenders-11-ep13").html,/54 min/);
 assert.equal(episodeFactsThroughE3["planet-classic-7-ep1"].runtime,undefined);assert.equal(episodeFacts["planet-classic-7-ep1"].runtime,24);
});
