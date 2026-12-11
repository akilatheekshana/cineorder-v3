import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFactsThroughE2 as episodeFacts,episodeFactsThroughB13} from "../src/editorial.js";
import {maulE2} from "../src/editorial-12-15-e2.js";
import {renderRoute} from "../src/site.js";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
test("E2 fills only ten supported Maul fields and preserves prior facts and identities",()=>{
 assert.equal(Object.keys(maulE2).length,6);assert.equal(episodes.length,910);
 for(const [id,f] of Object.entries(maulE2)){
  const old=episodeFactsThroughB13[id]||{};assert.ok(episodes.some(e=>e.id===id));
  for(const k of ["summary","runtime"])if(f[k]){assert.equal(old[k],undefined);assert.equal(episodeFacts[id][k],f[k]);}
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(episodeFacts[id][k],v);
  assert.ok(f.sources.every(u=>episodeFacts[id].sources.includes(u)));
  const p=renderRoute("/episode/"+id);assert.equal(p.status,200);assert.match(p.html,/Story overview/);assert.ok(p.html.includes('data-episode-watch="'+id+'"'));
 }
 for(const e of episodes)if(!maulE2[e.id])assert.deepEqual(episodeFacts[e.id],episodeFactsThroughB13[e.id]);
 assert.deepEqual([7,8,9,10].map(n=>episodeFacts["star-wars-maul1-ep"+n].runtime),[23,26,23,24]);
});
test("E2 reconciles all remaining episode exceptions and source references",()=>{
 const gaps=read("PHASE03-EPISODE-GAPS-E2.json"),reg=read("PHASE03-EPISODE-EXCEPTIONS-E2.json");
 const missing={summary:0,runtime:0,date:0},groups={},keys=[];
 for(const e of episodes)for(const k of Object.keys(missing))if(!episodeFacts[e.id]?.[k]){missing[k]++;keys.push(e.id+":"+k);(groups[e.parentId]??={summary:[],runtime:[],date:[]})[k].push(e.id);}
 for(const g of Object.values(groups))for(const k of Object.keys(g))g[k].sort();
 assert.deepEqual(missing,{summary:3,runtime:29,date:13});assert.deepEqual(gaps.missing,missing);assert.deepEqual(gaps.groups,groups);
 assert.equal(keys.length,45);assert.equal(Object.keys(groups).length,10);assert.equal(reg.total,45);assert.deepEqual(keys.sort(),reg.exceptions.map(e=>e.episodeId+":"+e.field).sort());
});
