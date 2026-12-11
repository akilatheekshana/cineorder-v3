import {cloneWarsB1} from "../src/editorial-12-15-b1.js";
import test from "node:test";
import assert from "node:assert/strict";
import {episodes,episodesFor,episodeFacts} from "../src/editorial.js";
import {cloneWarsB2} from "../src/editorial-12-15-b2.js";
import {renderRoute,catalogueCoverage} from "../src/site.js";
test("B2 preserves all Clone Wars episode IDs and populates supported missing fields",()=>{
 const expected=[22,22,22,22,20,13,12];
 for(let s=1;s<=7;s++){
  const eps=episodesFor("star-wars-cw"+s);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:expected[s-1]},(_,i)=>"star-wars-cw"+s+"-ep"+(i+1)));
  for(const e of eps){assert.ok(episodeFacts[e.id].summary,e.id);assert.ok(episodeFacts[e.id].runtime>0,e.id);}
 }
 assert.equal(Object.keys(cloneWarsB2).length,67);
 assert.equal(Object.values(cloneWarsB2).filter(f=>f.date).length,65);
 assert.equal(episodes.length,910);
 assert.equal(catalogueCoverage().episodes.total,910);
 assert.equal(catalogueCoverage().episodes.source,910);
});
test("B2 withholds conflicting dates and preserves distinct episode runtimes",()=>{
 for(const id of ["star-wars-cw5-ep9","star-wars-cw5-ep10","star-wars-cw2-ep4","star-wars-cw2-ep15","star-wars-cw3-ep18"])assert.equal((cloneWarsB1[id]||cloneWarsB2[id])?.date,undefined);
 assert.equal(episodeFacts["star-wars-cw7-ep3"].runtime,19);
 assert.equal(episodeFacts["star-wars-cw7-ep9"].runtime,27);
 assert.equal(episodeFacts["star-wars-cw7-ep12"].date,"2020-05-04");
 assert.match(renderRoute("/episode/star-wars-cw7-ep12").html,/2020-05-04/);
});
