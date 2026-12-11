import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFactsThroughE3 as episodeFacts,episodeFactsThroughE2} from "../src/editorial.js";
import {splitE3} from "../src/editorial-12-15-e3.js";
import {renderRoute} from "../src/site.js";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
test("E3 fills four individually listed split premiere runtimes without altering previous facts",()=>{
 assert.equal(Object.keys(splitE3).length,4);assert.equal(episodes.length,910);
 for(const [id,f] of Object.entries(splitE3)){
  const old=episodeFactsThroughE2[id]||{};assert.ok(episodes.some(e=>e.id===id));assert.equal(old.runtime,undefined);assert.equal(episodeFacts[id].runtime,f.runtime);
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(episodeFacts[id][k],v);
  assert.ok(f.sources.every(u=>episodeFacts[id].sources.includes(u)));
  const p=renderRoute("/episode/"+id);assert.equal(p.status,200);assert.ok(p.html.includes(f.runtime+" min"));assert.ok(p.html.includes('data-episode-watch="'+id+'"'));
 }
 for(const e of episodes)if(!splitE3[e.id])assert.deepEqual(episodeFacts[e.id],episodeFactsThroughE2[e.id]);
 assert.deepEqual(Object.keys(splitE3).map(id=>episodeFacts[id].runtime),[22,21,21,21]);
 for(const n of [1,2])assert.equal(episodeFacts["star-wars-reb1-ep"+n].date,undefined);
});
test("E3 reconciles all 41 remaining exceptions",()=>{
 const gaps=read("PHASE03-EPISODE-GAPS-E3.json"),reg=read("PHASE03-EPISODE-EXCEPTIONS-E3.json");
 const missing={summary:0,runtime:0,date:0},groups={},keys=[];
 for(const e of episodes)for(const k of Object.keys(missing))if(!episodeFacts[e.id]?.[k]){missing[k]++;keys.push(e.id+":"+k);(groups[e.parentId]??={summary:[],runtime:[],date:[]})[k].push(e.id);}
 for(const g of Object.values(groups))for(const k of Object.keys(g))g[k].sort();
 assert.deepEqual(missing,{summary:3,runtime:25,date:13});assert.deepEqual(gaps.missing,missing);assert.deepEqual(gaps.groups,groups);
 assert.equal(keys.length,41);assert.equal(Object.keys(groups).length,9);assert.equal(reg.total,41);assert.deepEqual(keys.sort(),reg.exceptions.map(e=>e.episodeId+":"+e.field).sort());
});
