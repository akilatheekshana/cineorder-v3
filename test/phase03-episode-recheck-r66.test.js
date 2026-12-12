import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFacts,episodeFactsThroughR65} from "../src/editorial.js";
import {episodeFactsR66} from "../src/editorial-r66.js";
import {collectSources} from "../scripts/episode-source-check.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import {renderRoute} from "../src/site.js";
test("R66 completes selected episode fields with explicit historical qualifications and source mapping",()=>{
 const report=JSON.parse(readFileSync(new URL("../docs/PHASE03-EPISODE-RECHECK-R66.json",import.meta.url),"utf8"));
 assert.equal(report.resolved.length,26);
 const expected=new Map(collectSources(episodes,episodeFactsThroughR65).map(x=>[x.url,new Set(x.episodeIds)]));
 for(const [id,v] of Object.entries(episodeFactsR66))for(const url of v.sources){if(!expected.has(url))expected.set(url,new Set());expected.get(url).add(id);}
 const current=collectSources(episodes,episodeFacts);assert.equal(current.length,expected.size);
 for(const x of current)assert.deepEqual(x.episodeIds.slice().sort(),[...expected.get(x.url)].sort());
 for(const e of episodes){const old=episodeFactsThroughR65[e.id],now=episodeFacts[e.id],added=episodeFactsR66[e.id];if(!added){assert.equal(now,old,e.id);continue;}
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
 const p=renderRoute("/episode/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes('data-episode-watch="'+e.id+'"'));assert.doesNotMatch(p.html,/<h2>Pending metadata<\/h2>/);}
 for(const x of report.resolved){assert.equal(episodeFactsThroughR65[x.episodeId][x.field],undefined);assert.equal(episodeFacts[x.episodeId][x.field],x.value);assert.equal(episodeFacts[x.episodeId][x.field+"Label"],x.label);}
 const a=phase03Audit();assert.deepEqual(a.counts.episodes,{total:910,summary:910,runtime:910,date:910,source:910});assert.equal(a.episodeGaps.length,0);
 assert.equal(a.counts.titles.date,328);assert.equal(a.counts.runtimeApplicablePresent,245);
 console.log("R66 coverage",JSON.stringify(a.counts));
});
