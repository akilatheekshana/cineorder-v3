import test from "node:test";
import assert from "node:assert/strict";
import {episodes,episodesFor,episodeFacts} from "../src/editorial.js";
import {cloneWarsB1} from "../src/editorial-12-15-b1.js";
import {renderRoute} from "../src/site.js";
test("B1 adds precisely scoped missing Clone Wars facts without changing episode identities",()=>{
 assert.equal(Object.keys(cloneWarsB1).length,66);
 for(let s=1;s<=3;s++) {
  const eps=episodesFor("star-wars-cw"+s);
  assert.equal(eps.length,22);
  for(const e of eps){
   assert.ok(cloneWarsB1[e.id]);
   assert.ok(episodeFacts[e.id].summary);
   assert.ok(episodeFacts[e.id].runtime>0);
   assert.ok(episodeFacts[e.id].sources.includes("https://www.tvguide.com/tvshows/star-wars-the-clone-wars/episodes-season-"+s+"/1030226038/"));
  }
 }
 assert.equal(episodes.length,910);
 assert.equal(Object.values(cloneWarsB1).filter(f=>f.summary).length,57);
 assert.equal(Object.values(cloneWarsB1).filter(f=>f.runtime).length,60);
 assert.equal(Object.values(cloneWarsB1).filter(f=>f.date).length,63);
});
test("B1 preserves earlier runtimes and withholds conflicting dates",()=>{
 for(let n=1;n<=6;n++){
  const f=episodeFacts["star-wars-cw1-ep"+n];
  assert.equal(f.runtime,n===6?21:23);
  assert.equal(f.runtimeLabel,"Runtime (Apple TV US listing)");
 }
 for(const id of ["star-wars-cw2-ep4","star-wars-cw2-ep15","star-wars-cw3-ep18"])assert.equal(cloneWarsB1[id]?.date,undefined);
 assert.equal(episodeFacts["star-wars-cw1-ep22"].date,"2009-03-20");
 assert.match(episodeFacts["star-wars-cw1-ep22"].dateLabel,/TV Guide and TVmaze agree/);
 assert.match(renderRoute("/episode/star-wars-cw1-ep22").html,/2009-03-20/);
});
