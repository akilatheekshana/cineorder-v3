import test from "node:test";
import assert from "node:assert/strict";
import {episodesFor,episodeFactsThroughE2 as episodeFacts} from "../src/editorial.js";
import {rebelsResistanceB5} from "../src/editorial-12-15-b5.js";
import {renderRoute} from "../src/site.js";
test("B5 retains the six stable Rebels and Resistance season sequences and adds exactly 106 reported dates",()=>{
 assert.equal(Object.keys(rebelsResistanceB5).length,106);
 for(const [key,n,dated] of [["reb1",15,13],["reb2",22,22],["reb3",22,22],["reb4",15,9],["res1",21,21],["res2",19,19]]){
  const p="star-wars-"+key, eps=episodesFor(p);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:n},(_,i)=>p+"-ep"+(i+1)));
  assert.equal(eps.filter(e=>rebelsResistanceB5[e.id]?.date).length,dated);
 }
 assert.ok(Object.values(rebelsResistanceB5).every(f=>f.date&&f.dateLabel&&!f.runtime&&!f.summary));
});
test("B5 title alignment handles combined listings and unresolved date differences without inventing durations",()=>{
 for(const [a,b,d] of [["reb2-ep1","reb2-ep2","2015-06-20"],["reb2-ep21","reb2-ep22","2016-03-30"],["reb3-ep1","reb3-ep2","2016-09-24"],["res1-ep1","res1-ep2","2018-10-07"],["res2-ep18","res2-ep19","2020-01-26"]])for(const suffix of [a,b]){
  const f=episodeFacts["star-wars-"+suffix];assert.equal(f.date,d);assert.match(f.dateLabel,/combined-story/);assert.equal(rebelsResistanceB5["star-wars-"+suffix].runtime,undefined);if(suffix.startsWith("res1-"))assert.equal(f.runtime,undefined);
 }
 assert.equal(episodeFacts["star-wars-reb1-ep3"].date,"2014-10-13");
 assert.equal(episodeFacts["star-wars-reb3-ep3"].date,"2016-10-01");
 for(const suffix of ["reb1-ep1","reb1-ep2",...Array.from({length:6},(_,i)=>"reb4-ep"+(i+1))]){assert.equal(rebelsResistanceB5["star-wars-"+suffix]?.date,undefined);if(suffix.startsWith("reb1-"))assert.equal(episodeFacts["star-wars-"+suffix]?.date,undefined);}
 assert.match(renderRoute("/episode/star-wars-res2-ep19").html,/2020-01-26/);
});
