import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFactsThroughE4 as episodeFacts,episodeFactsThroughE3} from "../src/editorial.js";
import {apesE4} from "../src/editorial-12-15-e4.js";
import {renderRoute} from "../src/site.js";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
test("E4 restores two title-matched historical runtimes with edition qualifications",()=>{
 assert.equal(Object.keys(apesE4).length,2);
 for(const [id,f] of Object.entries(apesE4)){
  const old=episodeFactsThroughE3[id]||{};
  assert.equal(old.runtime,undefined);assert.equal(episodeFacts[id].runtime,f.runtime);
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(episodeFacts[id][k],v);
  assert.ok(f.sources.every(u=>episodeFacts[id].sources.includes(u)));
  const p=renderRoute("/episode/"+id);assert.equal(p.status,200);assert.ok(p.html.includes(f.runtime+" min"));assert.ok(p.html.includes('data-episode-watch="'+id+'"'));
 }
 for(const e of episodes)if(!apesE4[e.id])assert.deepEqual(episodeFacts[e.id],episodeFactsThroughE3[e.id]);
 assert.equal(episodeFacts["planet-classic-6-ep13"].date,undefined);
 assert.equal(episodeFacts["planet-classic-7-ep9"].runtime,undefined);
 assert.equal(episodeFacts["planet-classic-7-ep11"].runtime,undefined);
});
test("E4 reconciles all remaining 39 field exceptions",()=>{
 const gaps=read("PHASE03-EPISODE-GAPS-E4.json"),reg=read("PHASE03-EPISODE-EXCEPTIONS-E4.json");
 const missing={summary:0,runtime:0,date:0},groups={},keys=[];
 for(const e of episodes)for(const k of Object.keys(missing))if(!episodeFacts[e.id]?.[k]){missing[k]++;keys.push(e.id+":"+k);(groups[e.parentId]??={summary:[],runtime:[],date:[]})[k].push(e.id);}
 for(const g of Object.values(groups))for(const k of Object.keys(g))g[k].sort();
 assert.deepEqual(missing,{summary:3,runtime:23,date:13});assert.deepEqual(gaps.missing,missing);assert.deepEqual(gaps.groups,groups);
 assert.equal(keys.length,39);assert.equal(Object.keys(groups).length,9);assert.equal(reg.total,39);assert.deepEqual(keys.sort(),reg.exceptions.map(e=>e.episodeId+":"+e.field).sort());
});
