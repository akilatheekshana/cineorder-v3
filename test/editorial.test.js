import test from "node:test";
import assert from "node:assert/strict";
import {cloneChronology,episodes,episodesFor,episodeById,details,checked,cloneSource} from "../src/editorial.js";
import {local,titles,renderRoute} from "../src/site.js";
import worker from "../src/worker.js";
test("episode IDs are stable unique children and never replace legacy titles",()=>{
 assert.equal(episodes.length,910);assert.equal(new Set(episodes.map(e=>e.id)).size,910);
 const parents=new Set(titles.map(t=>t.e.id));for(const e of episodes){assert.ok(parents.has(e.parentId));assert.ok(!parents.has(e.id));assert.equal(episodeById(e.id),e);}
 assert.equal(titles.length,328);assert.equal(local.length,39);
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
 assert.match(renderRoute("/title/planet-classic-7").html,/Selected fields source-checked/);
 assert.match(renderRoute("/title/planet-classic-7").html,/Unlisted facts/);
 assert.ok(details["star-wars-cw1"].sources.includes(cloneSource));
 assert.ok(details["star-wars-cw1"].sources.length>1);
 assert.match(renderRoute("/title/star-wars-cw1").html,/Unlisted facts/);
 assert.match(renderRoute("/title/star-wars-obi").html,/\/episode\/star-wars-obi-ep6/);
});
test("chronology and episode routes preserve parent IDs and expose separate episode controls",()=>{
 const h=renderRoute("/guides/star-wars/clone-wars").html;assert.equal((h.match(/class="entry"/g)||[]).length,134);
 assert.match(h,/\/title\/star-wars-cw-film/);assert.match(h,/\/episode\/star-wars-cw2-ep16/);assert.match(h,/data-watch="star-wars-cw-film"/);assert.equal((h.match(/data-episode-watch=/g)||[]).length,133);
 assert.match(renderRoute("/guides/star-wars.html",{order:"chronological"}).html,/\/guides\/star-wars\/clone-wars/);
 for(const e of episodes){const r=renderRoute("/episode/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes('/title/'+e.parentId));assert.doesNotMatch(r.html,/data-watch=/);assert.ok(r.html.includes('data-episode-watch="'+e.id+'"'));}
 assert.equal(renderRoute("/episode/star-wars-cw1-ep999").status,404);
});
test("new dynamic routes retain staging security and read-only methods",()=>{
 const origin="https://cineorder-v3-staging.cineorder-top.workers.dev";
 for(const path of ["/episode/star-wars-obi-ep1","/guides/star-wars/clone-wars"]){const r=worker.fetch(new Request(origin+path));assert.equal(r.status,200);assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");assert.equal(r.headers.get("Cache-Control"),"no-store");assert.equal(worker.fetch(new Request(origin+path,{method:"POST"})).status,405);}
});

test("expanded metadata reaches all existing local universes without changing catalogue IDs",()=>{
 for(const g of local){assert.ok(g.entries.some(e=>{const d=details[e.id];return d?.sources?.length&&(d.summary||d.runtime||d.director||d.cast||d.rating||d.date||d.genres)}),g.id)}
 for(const [id,d] of Object.entries(details)){assert.ok(titles.some(t=>t.e.id===id),id);assert.ok(d.sources.length);for(const s of d.sources)assert.equal(new URL(s).protocol,"https:")}
 assert.match(renderRoute("/universes").html,/Editorial coverage: 328 of 328/);
 assert.match(renderRoute("/title/avatar-2").html,/192 min/);assert.match(renderRoute("/title/avatar-2").html,/James Cameron/);
 assert.match(renderRoute("/title/wizarding-world-1").html,/britishcouncil\.org/);
});
test("all Clone Wars broadcast entries now have names and preserve original IDs and chronology",()=>{
 const eps=cloneChronology.filter(e=>!e.film);
 assert.equal(eps.length,133);assert.ok(eps.every(e=>typeof e.name==="string"&&e.name.length>0));
 assert.equal(episodeById("star-wars-cw2-ep16").name,"Cat and Mouse");
 assert.equal(episodeById("star-wars-cw1-ep16").name,"The Hidden Enemy");
 assert.equal(episodeById("star-wars-cw7-ep12").name,"Victory and Death");
 const h=renderRoute("/guides/star-wars/clone-wars").html;
 assert.match(h,/Cat and Mouse/);assert.match(h,/Victory and Death/);assert.match(h,/data-universe="star-wars"/);
});
test("Daredevil season one has 13 separately trackable episode references and named broadcast links",()=>{
 const eps=episodesFor("defenders-1");assert.equal(eps.length,13);assert.equal(eps[0].name,"Into the Ring");assert.equal(eps[12].name,"Daredevil");
 const season=renderRoute("/title/defenders-1").html;assert.match(season,/data-watch="defenders-1"/);assert.match(season,/\/episode\/defenders-1-ep13/);
 for(const e of eps){const r=renderRoute("/episode/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes("/title/defenders-1"));assert.doesNotMatch(r.html,/data-watch=/);assert.ok(r.html.includes('data-episode-watch="'+e.id+'"'));}
});
test("selected episode facts render with attribution and explicit missing fields",()=>{
 const clone=renderRoute("/episode/star-wars-cw2-ep16").html;assert.match(clone,/Cat and Mouse/);assert.match(clone,/cat-and-mouse-episode-guide/);
 const obi=renderRoute("/episode/star-wars-obi-ep1").html;assert.match(obi,/55 min/);assert.match(obi,/Apple TV US listing/);assert.match(obi,/Unlisted episode facts remain pending/);
 const dd=renderRoute("/episode/defenders-1-ep1").html;assert.match(dd,/53 min/);assert.match(dd,/watch\.plex\.tv/);
 assert.match(renderRoute("/episode/star-wars-cw7-ep12").html,/<dt>Runtime \(TV Guide individual episode listing; edition not established\)<\/dt><dd>23 min/);
 assert.match(renderRoute("/episode/planet-classic-7-ep1").html,/<dt>Runtime \(TV Guide title-matched individual listing; 30-minute slot\/edition differs\)<\/dt><dd>24 min<\/dd>/);assert.doesNotMatch(renderRoute("/episode/planet-classic-7-ep9").html,/<dt>Runtime/);
 assert.match(renderRoute("/episode/planet-classic-7-ep1").html,/Unlisted episode facts remain pending/);
});
