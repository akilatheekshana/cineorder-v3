import {mixedB13} from "../src/editorial-12-15-b13.js";
import {mixedB12} from "../src/editorial-12-15-b12.js";
import {mixedB11} from "../src/editorial-12-15-b11.js";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodesFor,episodeFactsThroughB13 as episodeFacts} from "../src/editorial.js";
import {jurassicB10} from "../src/editorial-12-15-b10.js";
test("B10 completes existing Jurassic episode fields and preserves BBFC measurements",()=>{
 assert.equal(Object.keys(jurassicB10).length,73);
 for(const [key,n,date] of [["camp1",8,"2020-09-18"],["camp2",8,"2021-01-22"],["camp3",10,"2021-05-21"],["camp4",11,"2021-12-03"],["camp5",12,"2022-07-21"],["chaos1",10,"2024-05-24"],["chaos2",10,"2024-10-17"],["chaos3",10,"2025-04-03"],["chaos4",9,"2025-11-20"]]){
  const p="jurassic-"+key,eps=episodesFor(p);
  assert.deepEqual(eps.map(e=>e.id),Array.from({length:n},(_,i)=>p+"-ep"+(i+1)));
  for(const e of eps){const f=episodeFacts[e.id];assert.ok(f.summary,e.id);assert.ok(f.runtime>0,e.id);assert.equal(f.date,date,e.id);}
 }
 const f=episodeFacts["jurassic-chaos2-ep1"];assert.equal(f.runtime,25);assert.match(f.runtimeLabel,/24m 56s/);
 assert.equal(episodeFacts["jurassic-camp2-ep8"].runtime,23);
 assert.match(episodeFacts["jurassic-camp2-ep8"].runtimeLabel,/TheTVDB aired-order/);
 assert.equal(Object.values(jurassicB10).filter(f=>f.summary).length,29);
 assert.equal(Object.values(jurassicB10).filter(f=>f.runtime).length,27);
 assert.equal(Object.values(jurassicB10).filter(f=>f.date).length,70);
});
test("B10 exact gap inventory reconciles every remaining field by stable episode ID",()=>{
 const snapshot=JSON.parse(readFileSync(new URL("../docs/PHASE03-EPISODE-GAPS-B10.json",import.meta.url),"utf8"));
 assert.equal(snapshot.episodes,episodes.length);
 const missing={summary:0,runtime:0,date:0},groups={};
 for(const e of episodes)for(const k of Object.keys(missing))if(!episodeFacts[e.id]?.[k]||mixedB11[e.id]?.[k]||mixedB12[e.id]?.[k]||mixedB13[e.id]?.[k]){
  missing[k]++;const g=groups[e.parentId]??={summary:[],runtime:[],date:[]};g[k].push(e.id);
 }
 for(const g of Object.values(groups))for(const k of Object.keys(g))g[k].sort();
 assert.deepEqual(missing,snapshot.missing);
 assert.deepEqual(groups,snapshot.groups);
 assert.equal(Object.keys(groups).length,32);
 assert.equal(Object.values(missing).reduce((a,b)=>a+b,0),210);
});
