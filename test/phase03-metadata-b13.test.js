import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFactsThroughB13 as episodeFacts} from "../src/editorial.js";
import {mixedB13} from "../src/editorial-12-15-b13.js";
test("B13 adds supported fields with explicit source distinctions",()=>{
 assert.equal(Object.keys(mixedB13).length,16);
 for(const [field,n] of [["summary",3],["runtime",11],["date",5]])assert.equal(Object.values(mixedB13).filter(f=>f[field]).length,n);
 for(const [id,f] of Object.entries(mixedB13)){assert.ok(episodes.some(e=>e.id===id));for(const k of ["summary","runtime","date"])if(f[k])assert.equal(episodeFacts[id][k],f[k],id);assert.ok(f.sources.every(s=>episodeFacts[id].sources.includes(s)));}
 assert.equal(episodeFacts["alien-8-ep7"].runtime,44);
 assert.equal(episodeFacts["alien-8-ep8"].runtime,47);
 assert.equal(episodeFacts["the-batman-2-ep8"].runtime,68);
 assert.equal(episodeFacts["dcu-3-ep7"].runtime,33);
 assert.match(episodeFacts["dcu-3-ep6"].runtimeLabel,/TheTVDB differs/);
 assert.equal(episodeFacts["star-wars-cw2-ep15"].date,"2010-03-19");
 assert.match(episodeFacts["star-wars-cw2-ep15"].dateLabel,/US broadcast date/);
 assert.equal(episodeFacts["star-wars-cw5-ep10"].date,"2012-12-01");
});
test("Every remaining missing field has a matching documented exception and no placeholder",()=>{
 const read=name=>JSON.parse(readFileSync(new URL("../docs/"+name,import.meta.url),"utf8"));
 const gap=read("PHASE03-EPISODE-GAPS-B13.json"),reg=read("PHASE03-EPISODE-EXCEPTIONS-B13.json");
 const missing={summary:0,runtime:0,date:0},groups={},keys=[];
 for(const e of episodes)for(const k of Object.keys(missing))if(!episodeFacts[e.id]?.[k]){
  missing[k]++;keys.push(e.id+":"+k);const g=groups[e.parentId]??={summary:[],runtime:[],date:[]};g[k].push(e.id);
 }
 for(const g of Object.values(groups))for(const k of Object.keys(g))g[k].sort();
 assert.deepEqual(missing,{summary:9,runtime:33,date:13});assert.deepEqual(gap.missing,missing);assert.deepEqual(groups,gap.groups);
 assert.equal(gap.totalMissing,55);assert.equal(gap.affectedParents,11);assert.equal(reg.total,55);
 assert.deepEqual(reg.exceptions.map(e=>e.episodeId+":"+e.field).sort(),keys.sort());
 assert.ok(reg.exceptions.every(e=>e.reason&&e.category&&e.disposition==="withheld_pending_evidence"));
});
