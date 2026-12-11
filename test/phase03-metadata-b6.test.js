import test from "node:test";
import assert from "node:assert/strict";
import {episodesFor,episodeFacts,episodeFactsThroughE3} from "../src/editorial.js";
import {starWarsB6} from "../src/editorial-12-15-b6.js";
import {renderRoute} from "../src/site.js";
test("B6 adds missing Star Wars facts while preserving all numbered episode IDs",()=>{
 const groups=[["mando1",8],["mando2",8],["mando3",8],["andor1",12],["andor2",12],["bad1",16],["bad2",16],["bad3",15]];
 assert.equal(Object.keys(starWarsB6).length,77);
 for(const [key,n] of groups){const p="star-wars-"+key;assert.deepEqual(episodesFor(p).map(e=>e.id),Array.from({length:n},(_,i)=>p+"-ep"+(i+1)));}
 assert.equal(Object.values(starWarsB6).filter(f=>f.summary).length,28);
 assert.equal(Object.values(starWarsB6).filter(f=>f.runtime).length,69);
 assert.equal(Object.values(starWarsB6).filter(f=>f.date).length,36);
 for(const [id,f] of Object.entries(starWarsB6)){for(const k of ["summary","runtime","date"])if(f[k])assert.equal(episodeFacts[id][k],f[k],id);assert.ok(f.sources.every(s=>episodeFacts[id].sources.includes(s)));}
});
test("B6 preserves previously selected durations and withholds repeated uncertain listings",()=>{
 for(const [id,r] of [["mando1-ep1",41],["mando1-ep2",34],["andor1-ep1",41],["andor2-ep1",50],["bad1-ep1",76],["bad1-ep2",31]])assert.equal(episodeFacts["star-wars-"+id].runtime,r);
 for(const n of [1,2,3,4,5,6,12,14])assert.equal(starWarsB6["star-wars-bad2-ep"+n]?.runtime,undefined);assert.equal(episodeFactsThroughE3["planet-classic-7-ep1"].runtime,undefined);assert.equal(episodeFacts["planet-classic-7-ep1"].runtime,24);
 assert.equal(episodeFacts["star-wars-mando3-ep2"].runtime,42);
 assert.equal(episodeFacts["star-wars-andor2-ep9"].runtime,60);
 assert.match(episodeFacts["star-wars-andor2-ep9"].runtimeLabel,/TVmaze individual episode listing/);
 assert.equal(episodeFacts["star-wars-bad3-ep15"].date,"2024-05-01");
 assert.match(renderRoute("/episode/star-wars-mando3-ep2").html,/42 min/);
});
