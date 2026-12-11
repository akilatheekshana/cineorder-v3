import {mixedB13} from "../src/editorial-12-15-b13.js";
import {mixedB12} from "../src/editorial-12-15-b12.js";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodesFor,episodeFactsThroughB13 as episodeFacts} from "../src/editorial.js";
import {mixedB11} from "../src/editorial-12-15-b11.js";
test("B11 fills only existing gaps with individual source evidence and preserves all 161 Defenders records",()=>{
 assert.equal(Object.keys(mixedB11).length,86);
 for(const [field,n] of [["summary",10],["runtime",36],["date",52]])assert.equal(Object.values(mixedB11).filter(f=>f[field]).length,n);
 for(const [id,f] of Object.entries(mixedB11)){assert.ok(episodes.some(e=>e.id===id));for(const k of ["summary","runtime","date"])if(f[k])assert.equal(episodeFacts[id][k],f[k],id);assert.ok(f.sources.every(s=>episodeFacts[id].sources.includes(s)));}
 const defenders=episodes.filter(e=>e.parentId.startsWith("defenders-"));assert.equal(defenders.length,161);
 for(const e of defenders){const f=episodeFacts[e.id];assert.ok(f.summary,e.id);assert.ok(f.runtime>0,e.id);assert.ok(f.date,e.id);}
 assert.equal(episodeFacts["defenders-9-ep3"].runtime,60);
 assert.equal(episodeFacts["defenders-1-ep1"].runtime,53);
 assert.equal(episodeFacts["star-wars-ahsoka1-ep6"].runtime,49);
 for(const n of [7,8])assert.equal(mixedB11["alien-8-ep"+n]?.runtime,undefined);
});
test("B11 gap inventory matches every current missing field",()=>{
 const snapshot=JSON.parse(readFileSync(new URL("../docs/PHASE03-EPISODE-GAPS-B11.json",import.meta.url),"utf8"));
 const missing={summary:0,runtime:0,date:0},groups={};
 for(const e of episodes)for(const k of Object.keys(missing))if(!episodeFacts[e.id]?.[k]||mixedB12[e.id]?.[k]||mixedB13[e.id]?.[k]){
  missing[k]++;const g=groups[e.parentId]??={summary:[],runtime:[],date:[]};g[k].push(e.id);
 }
 for(const g of Object.values(groups))for(const k of Object.keys(g))g[k].sort();
 assert.equal(episodes.length,910);assert.deepEqual(missing,{summary:30,runtime:54,date:28});
 assert.deepEqual(missing,snapshot.missing);assert.deepEqual(groups,snapshot.groups);
 assert.equal(Object.keys(groups).length,19);assert.equal(snapshot.totalMissing,112);
});
