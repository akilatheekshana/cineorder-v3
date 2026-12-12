import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFacts,episodeFactsThroughR64} from "../src/editorial.js";
import {episodeFactsR65} from "../src/editorial-r65.js";
import {collectSources} from "../scripts/episode-source-check.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import {renderRoute} from "../src/site.js";
test("R65 adds all remaining summaries and two durations, retaining facts and exact source mappings",()=>{
 const report=JSON.parse(readFileSync(new URL("../docs/PHASE03-EPISODE-RECHECK-R65.json",import.meta.url),"utf8"));
 const expected=new Map(collectSources(episodes,episodeFactsThroughR64).map(x=>[x.url,new Set(x.episodeIds)]));
 for(const [id,v] of Object.entries(episodeFactsR65))for(const url of v.sources){if(!expected.has(url))expected.set(url,new Set());expected.get(url).add(id);}
 const current=collectSources(episodes,episodeFacts);assert.equal(current.length,expected.size);
 for(const x of current)assert.deepEqual(x.episodeIds.slice().sort(),[...expected.get(x.url)].sort());
 for(const e of episodes){const old=episodeFactsThroughR64[e.id],now=episodeFacts[e.id],added=episodeFactsR65[e.id];if(!added){assert.equal(old,now,e.id);continue;}
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 for(const [k,v] of Object.entries(added))if(k!=="sources"){assert.equal(old[k],undefined);assert.equal(now[k],v);}
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
 const page=renderRoute("/episode/"+e.id);assert.equal(page.status,200);assert.match(page.html,/Story overview/);assert.ok(page.html.includes('data-episode-watch="'+e.id+'"'));assert.doesNotMatch(page.html,/<h2>Pending metadata<\/h2>/);}
 const a=phase03Audit();assert.deepEqual(a.counts.episodes,{total:910,summary:910,runtime:895,date:899,source:910});
 assert.equal(a.episodeGaps.length,26);assert.deepEqual(a.episodeGaps.map(x=>x.episodeId+":"+x.field).sort(),report.remainingFields.map(x=>x.episodeId+":"+x.field).sort());
 assert.ok(a.episodeGaps.every(x=>x.parentId==="planet-classic-6"||x.parentId==="planet-classic-7"));
 console.log("R65 coverage",JSON.stringify(a.counts));
});
