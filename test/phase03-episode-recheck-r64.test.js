import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFacts,episodeFactsThroughE5} from "../src/editorial.js";
import {episodeFactsR64} from "../src/editorial-r64.js";
import {collectSources} from "../scripts/episode-source-check.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import {renderRoute} from "../src/site.js";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
test("R64 rechecks all 27 historical unresolved sources, preserves IDs and reconciles current source mappings",()=>{
 const r=read("PHASE03-EPISODE-RECHECK-R64.json"),l=read("EPISODE-SOURCE-REVIEW.json");
 const prior=l.rows.filter(x=>x.scope==="active"&&x.status!=="retrieved");
 assert.equal(r.rechecks.length,27);assert.equal(r.counts.returned,26);
 assert.deepEqual(r.rechecks.map(x=>x.url),prior.map(x=>x.url));
 for(const x of r.rechecks){assert.deepEqual(x.episodeIds,prior.find(y=>y.url===x.url).currentEpisodeIds);assert.equal(x.httpStatus,null);}
 const expected=new Map(l.rows.filter(x=>x.scope==="active").map(x=>[x.url,new Set(x.currentEpisodeIds)]));
 for(const [id,f] of Object.entries(episodeFactsR64))for(const url of f.sources){if(!expected.has(url))expected.set(url,new Set());expected.get(url).add(id);}
 const current=collectSources(episodes,episodeFacts);assert.equal(current.length,expected.size);
 for(const x of current)assert.deepEqual(x.episodeIds.slice().sort(),[...expected.get(x.url)].sort());
 assert.equal(Object.keys(episodeFactsR64).length,6);
 for(const e of episodes){const old=episodeFactsThroughE5[e.id],now=episodeFacts[e.id],added=episodeFactsR64[e.id];if(!added){assert.equal(now,old,e.id);continue;}
 assert.equal(old.runtime,undefined);assert.equal(now.runtime,added.runtime);assert.match(now.runtimeLabel,/TVmaze lists 24 min/);
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 const page=renderRoute("/episode/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes(now.runtime+" min"));assert.ok(page.html.includes('data-episode-watch="'+e.id+'"'));assert.doesNotMatch(page.html,/<h2>Pending metadata<\/h2>/);}
 const audit=phase03Audit();assert.equal(audit.counts.episodes.runtime,893);assert.equal(audit.episodeGaps.length,31);
 assert.deepEqual(audit.episodeGaps.map(x=>x.episodeId+":"+x.field).sort(),r.remainingFields.map(x=>x.episodeId+":"+x.field).sort());
 console.log("R64 coverage",JSON.stringify(audit.counts));console.log("R64 source recheck",JSON.stringify(r.counts));
});
