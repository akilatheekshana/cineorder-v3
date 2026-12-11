import {mixedB13} from "../src/editorial-12-15-b13.js";
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFactsThroughB13 as episodeFacts,episodesFor} from "../src/editorial.js";
import {mixedB12} from "../src/editorial-12-15-b12.js";
test("B12 fills supported facts without renumbering historical episode records",()=>{
 assert.equal(Object.keys(mixedB12).length,36);
 for(const [field,n] of [["summary",18],["runtime",10],["date",10]])assert.equal(Object.values(mixedB12).filter(f=>f[field]).length,n);
 for(const [id,f] of Object.entries(mixedB12)){assert.ok(episodes.some(e=>e.id===id));for(const k of ["summary","runtime","date"])if(f[k])assert.equal(episodeFacts[id][k],f[k],id);assert.ok(f.sources.every(s=>episodeFacts[id].sources.includes(s)));}
 const eps=episodesFor("planet-classic-7");
 assert.equal(eps.length,13);assert.equal(eps[2].name,"The Unearthly Prophecy");assert.equal(eps.at(-1).name,"Battle of the Titans");
 assert.equal(episodeFacts["planet-classic-7-ep4"].date,"1975-09-27");
 assert.match(episodeFacts["planet-classic-7-ep3"].runtimeLabel,/title-matched/);
 for(const n of [1,9,11])assert.equal(episodeFacts["planet-classic-7-ep"+n].runtime,undefined);
 assert.equal(episodeFacts["planet-classic-6-ep13"].date,undefined);
 assert.equal(episodeFacts["fast-and-furious-spy5-ep3"].runtime,undefined);
 assert.equal(episodeFacts["fast-and-furious-spy6-ep10"].runtime,undefined);
});
test("B12 exact inventory reconciles 74 remaining metadata gaps",()=>{
 const snapshot=JSON.parse(readFileSync(new URL("../docs/PHASE03-EPISODE-GAPS-B12.json",import.meta.url),"utf8"));
 const missing={summary:0,runtime:0,date:0},groups={};
 for(const e of episodes)for(const k of Object.keys(missing))if(!episodeFacts[e.id]?.[k]||mixedB13[e.id]?.[k]){missing[k]++;const g=groups[e.parentId]??={summary:[],runtime:[],date:[]};g[k].push(e.id);}
 for(const g of Object.values(groups))for(const k of Object.keys(g))g[k].sort();
 assert.equal(episodes.length,910);assert.deepEqual(missing,{summary:12,runtime:44,date:18});
 assert.deepEqual(missing,snapshot.missing);assert.deepEqual(groups,snapshot.groups);
 assert.equal(Object.keys(groups).length,17);assert.equal(snapshot.totalMissing,74);
});
