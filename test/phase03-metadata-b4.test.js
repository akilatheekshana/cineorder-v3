import test from "node:test";
import assert from "node:assert/strict";
import {episodesFor,episodeFacts} from "../src/editorial.js";
import {defendersB4} from "../src/editorial-12-15-b4.js";
test("B4 fills missing release dates across ten existing Netflix seasons, preserving summaries and stable IDs",()=>{
 const groups=[[2,13,"2015-11-20"],[4,13,"2016-09-30"],[5,13,"2017-03-17"],[6,8,"2017-08-18"],[7,13,"2017-11-17"],[8,13,"2018-03-08"],[9,13,"2018-06-22"],[10,10,"2018-09-07"],[12,13,"2019-01-18"],[13,13,"2019-06-14"]];
 assert.equal(Object.keys(defendersB4).length,122);
 let missing=0;
 for(const [p,n,date] of groups){
  const eps=episodesFor("defenders-"+p);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:n},(_,i)=>"defenders-"+p+"-ep"+(i+1)));
  for(const e of eps){const f=episodeFacts[e.id];assert.ok(f.summary,e.id);assert.equal(f.date,date,e.id);assert.ok(f.dateLabel);if(!f.runtime)missing++;}
 }
 assert.equal(missing,27);
 assert.equal(Object.values(defendersB4).filter(f=>f.date).length,113);
 assert.equal(Object.values(defendersB4).filter(f=>f.runtime).length,81);
});
test("B4 preserves earlier selected durations and withholds suspect placeholders",()=>{
 for(const [id,r] of [["defenders-2-ep1",49],["defenders-4-ep1",52],["defenders-5-ep1",54],["defenders-6-ep1",48],["defenders-7-ep1",48],["defenders-8-ep1",51],["defenders-10-ep1",54],["defenders-12-ep1",52],["defenders-13-ep1",50]])assert.equal(episodeFacts[id].runtime,r);
 for(const id of ["defenders-2-ep2","defenders-4-ep2","defenders-7-ep2","defenders-9-ep3"])assert.equal(episodeFacts[id].runtime,undefined);
 assert.equal(episodeFacts["defenders-9-ep13"].runtime,69);
 assert.match(episodeFacts["defenders-9-ep13"].runtimeLabel,/TVmaze episode listing/);
 assert.match(episodeFacts["defenders-9-ep13"].dateLabel,/TVmaze episode listing/);
 assert.ok(Object.values(defendersB4).every(f=>f.runtime!==60));
});
