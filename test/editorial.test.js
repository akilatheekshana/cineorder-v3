import test from "node:test";
import assert from "node:assert/strict";
import {cloneChronology,episodes,episodesFor,episodeById,details,checked} from "../src/editorial.js";
import {local,titles,renderRoute} from "../src/site.js";
import worker from "../src/worker.js";
test("episode IDs are stable unique children and never replace legacy titles",()=>{
 assert.equal(episodes.length,139);assert.equal(new Set(episodes.map(e=>e.id)).size,139);
 const parents=new Set(titles.map(t=>t.e.id));for(const e of episodes){assert.ok(parents.has(e.parentId));assert.ok(!parents.has(e.id));assert.equal(episodeById(e.id),e);}
 assert.equal(titles.length,250);assert.equal(local.length,27);
});
test("Clone Wars official sequence covers all 133 episodes and film exactly once",()=>{
 assert.equal(cloneChronology.length,134);assert.equal(new Set(cloneChronology.map(e=>e.id)).size,134);
 assert.deepEqual(cloneChronology.slice(0,5).map(e=>e.id),["star-wars-cw2-ep16","star-wars-cw1-ep16","star-wars-cw-film","star-wars-cw3-ep1","star-wars-cw3-ep3"]);
 assert.deepEqual(cloneChronology.slice(-4).map(e=>e.id),[9,10,11,12].map(n=>"star-wars-cw7-ep"+n));
 assert.ok(cloneChronology.findIndex(e=>e.id==="star-wars-cw7-ep5")<cloneChronology.findIndex(e=>e.id==="star-wars-cw7-ep1"));
 for(const [i,n] of [22,22,22,22,20,13,12].entries())assert.deepEqual(episodesFor("star-wars-cw"+(i+1)).map(e=>e.number),Array.from({length:n},(_,i)=>i+1));
});
test("pilot metadata is source-labelled and missing fields remain explicit",()=>{
 assert.equal(details["star-wars-4"].runtime,136);assert.equal(checked,"2026-12-11");assert.equal(episodesFor("star-wars-obi").length,6);
 const h=renderRoute("/title/star-wars-4").html;assert.match(h,/1999-05-19/);assert.match(h,/136 min/);assert.match(h,/Selected fields source-checked/);assert.match(h,/data-watch="star-wars-4"/);
 assert.match(renderRoute("/title/star-wars-2").html,/Pending editorial review/);
 assert.match(renderRoute("/title/star-wars-obi").html,/\/episode\/star-wars-obi-ep6/);
});
test("chronology and episode routes link correctly without creating watched IDs",()=>{
 const h=renderRoute("/guides/star-wars/clone-wars").html;assert.equal((h.match(/class="entry"/g)||[]).length,134);
 assert.match(h,/\/title\/star-wars-cw-film/);assert.match(h,/\/episode\/star-wars-cw2-ep16/);assert.doesNotMatch(h,/data-watch=/);
 assert.match(renderRoute("/guides/star-wars.html",{order:"chronological"}).html,/\/guides\/star-wars\/clone-wars/);
 for(const e of episodes){const r=renderRoute("/episode/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes('/title/'+e.parentId));assert.doesNotMatch(r.html,/data-watch=/);}
 assert.equal(renderRoute("/episode/star-wars-cw1-ep999").status,404);
});
test("new dynamic routes retain staging security and read-only methods",()=>{
 const origin="https://cineorder-v3-staging.cineorder-top.workers.dev";
 for(const path of ["/episode/star-wars-obi-ep1","/guides/star-wars/clone-wars"]){const r=worker.fetch(new Request(origin+path));assert.equal(r.status,200);assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");assert.equal(r.headers.get("Cache-Control"),"no-store");assert.equal(worker.fetch(new Request(origin+path,{method:"POST"})).status,405);}
});
