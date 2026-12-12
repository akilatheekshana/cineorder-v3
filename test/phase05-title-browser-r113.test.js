import test from "node:test";
import assert from "node:assert/strict";
import {titleBrowseView,titleBrowseOrder,titleBrowseEntries,titleBrowseHref} from "../src/title-browse.js";
import {local,titles,renderRoute} from "../src/site.js";
import worker from "../src/worker.js";
import css from "../src/foundation-css.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
const watchIds=h=>[...h.matchAll(/data-watch="([^"]+)"/g)].map(m=>m[1]);
test("R113 all 39 guides preserve exact catalogue sequence and one tracking control per title in both layouts",()=>{
 let cases=0;
 for(const g of local)for(const order of ["release","chronological"]){
  const expected=titleBrowseEntries(g,order).map(e=>e.id);
  for(const view of ["list","grid"]){
   const r=renderRoute("/guides/"+g.id+".html",{order,view});
   assert.equal(r.status,200);
   assert.deepEqual(watchIds(r.html),expected);
   assert.equal(new Set(watchIds(r.html)).size,expected.length);
   assert.match(r.html,new RegExp('class="entries title-browser title-'+view+'"'));
   assert.ok(r.html.includes('aria-labelledby="title-browser-heading"'));
   assert.ok(r.html.includes('aria-label="Title display layout"'));
   assert.ok(r.html.includes('href="'+titleBrowseHref(g.id,order,view).replaceAll("&","&amp;")+'#title-browser" aria-current="page"'));
   assert.ok(r.html.includes('href="'+titleBrowseHref(g.id,order==="release"?"chronological":"release",view).replaceAll("&","&amp;")+'"'));
   assert.equal((r.html.match(/class="entry title-card"/g)||[]).length,expected.length);
   cases++;
  }
 }
 assert.equal(cases,156);assert.equal(titles.length,328);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
 console.log("R113 guide view/order cases",cases);
});
test("R113 Worker query, safe defaults, no-JS layout links and responsive grid safeguards",async()=>{
 assert.equal(titleBrowseView(null),"list");assert.equal(titleBrowseView("bad"),"list");assert.equal(titleBrowseOrder("bad"),"release");
 const g=local[0];const path="/guides/"+g.id+".html";
 const r=await worker.fetch(new Request("https://staging.invalid"+path+"?order=chronological&view=grid"));
 assert.equal(r.status,200);assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");
 const h=await r.text();assert.match(h,/class="entries title-browser title-grid"/);assert.deepEqual(watchIds(h),g.chron.map(i=>g.entries[i].id));
 const invalid=renderRoute(path,{order:"<script>",view:"<script>"}).html;assert.match(invalid,/class="entries title-browser title-list"/);assert.deepEqual(watchIds(invalid),g.entries.map(e=>e.id));assert.doesNotMatch(invalid,/<script>/);
 assert.match(css,/\.title-browser\.title-grid/);assert.match(css,/repeat\(2,minmax\(0,1fr\)\)/);assert.match(css,/@media\(max-width:340px\)/);assert.match(css,/min-height:44px/);
 assert.doesNotMatch(css,/@import\b|@font-face\b|url\s*\(/i);
});
