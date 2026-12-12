import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {episodes,episodeFacts} from "../src/editorial.js";
import {pendingEpisodeFields,episodeExceptionReasons,episodeFieldNames} from "../src/episode-quality.js";
import {renderRoute,catalogueCoverage} from "../src/site.js";
const reg=JSON.parse(readFileSync(new URL("../docs/PHASE03-EPISODE-EXCEPTIONS-E5.json",import.meta.url),"utf8"));
test("E6 public exception entries exactly reconcile current missing episode facts",()=>{
 const keys=xs=>xs.map(x=>x.episodeId+":"+x.field).sort();
 assert.equal(pendingEpisodeFields.length,37);assert.deepEqual(keys(pendingEpisodeFields),keys(reg.exceptions));
 const missing=[];for(const e of episodes)for(const field of ["summary","runtime","date"])if(!episodeFacts[e.id]?.[field])missing.push({episodeId:e.id,field});
 const current=pendingEpisodeFields.filter(x=>!episodeFacts[x.episodeId]?.[x.field]);assert.deepEqual(keys(current),keys(missing));
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:907,runtime:893,date:899,source:910});
 for(const x of current){
  assert.ok(episodeExceptionReasons[x.category]);const page=renderRoute("/episode/"+x.episodeId);
  assert.equal(page.status,200);assert.match(page.html,/<h2>Pending metadata<\/h2>/);assert.ok(page.html.includes(episodeFieldNames[x.field]+":"));assert.ok(page.html.includes(episodeExceptionReasons[x.category]));
 }
 const clean=renderRoute("/episode/star-wars-maul1-ep7");assert.equal(clean.status,200);assert.doesNotMatch(clean.html,/<h2>Pending metadata<\/h2>/);
});
test("E6 root and guide coverage expose scoped exception counts and correct links",()=>{
 const root=renderRoute("/catalogue-coverage");assert.equal(root.status,200);assert.match(root.html,/31 unresolved fields across \d+ episodes in 4 season entries/);
 const g=renderRoute("/catalogue-coverage/planet-classic");assert.equal(g.status,200);assert.match(g.html,/26 unresolved fields across \d+ episodes in 2 season entries/);
 const title=renderRoute("/catalogue-coverage/planet-classic/planet-classic-6");assert.equal(title.status,200);assert.match(title.html,/<h2>Pending metadata<\/h2>/);
 const clean=renderRoute("/catalogue-coverage/avatar");assert.doesNotMatch(clean.html,/Documented episode metadata exceptions/);
});
