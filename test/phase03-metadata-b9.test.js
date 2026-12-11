import test from "node:test";
import assert from "node:assert/strict";
import {episodesFor,episodeFactsThroughE2 as episodeFacts} from "../src/editorial.js";
import {rebelsB9} from "../src/editorial-12-15-b9.js";
import {renderRoute} from "../src/site.js";
test("B9 preserves all Rebels numbering and adds the scoped source-specific fields",()=>{
 assert.equal(Object.keys(rebelsB9).length,72);
 assert.equal(Object.values(rebelsB9).filter(f=>f.summary).length,59);
 assert.equal(Object.values(rebelsB9).filter(f=>f.runtime).length,72);
 assert.equal(Object.values(rebelsB9).filter(f=>f.date).length,6);
 for(const [s,n] of [[1,15],[2,22],[3,22],[4,15]]){
  const p="star-wars-reb"+s,eps=episodesFor(p);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:n},(_,i)=>p+"-ep"+(i+1)));
  for(const e of eps){const f=episodeFacts[e.id];if(s!==1||e.number>2){assert.ok(f.summary,e.id);assert.ok(f.runtime>0,e.id);assert.ok(f.date,e.id);}}
 }
 for(const n of [1,2]){const f=episodeFacts["star-wars-reb1-ep"+n]||{};assert.equal(f.runtime,undefined);assert.equal(f.date,undefined);}
 assert.equal(episodeFacts["star-wars-reb1-ep2"]?.summary,undefined);
});
test("B9 distinguishes split-story and combined-final runtime editions and Disney XD dates",()=>{
 for(const [id,n] of [["reb2-ep1",21],["reb2-ep2",23],["reb3-ep1",22],["reb3-ep2",22]]){const f=episodeFacts["star-wars-"+id];assert.equal(f.runtime,n);assert.match(f.runtimeLabel,/individual split-story/);}
 const f=episodeFacts["star-wars-reb4-ep15"];
 assert.equal(f.runtime,47);assert.match(f.runtimeLabel,/combined finale/);
 assert.match(renderRoute("/episode/star-wars-reb4-ep15").html,/47 min/);
 for(const [n,d] of [[1,16],[2,16],[3,23],[4,23],[5,30],[6,30]]){const f=episodeFacts["star-wars-reb4-ep"+n];assert.equal(f.date,"2017-10-"+d);assert.match(f.dateLabel,/Disney XD broadcast date.*TVmaze differs/);}
 assert.equal(episodeFacts["star-wars-reb1-ep3"].date,"2014-10-13");
 assert.equal(episodeFacts["star-wars-res1-ep2"].runtime,undefined);
});
