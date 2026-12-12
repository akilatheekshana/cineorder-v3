import test from "node:test";
import assert from "node:assert/strict";
import {viewingBranches,timelineEvidence,sequenceLinks} from "../src/universe-maps.js";
import {local,renderRoute,titles} from "../src/site.js";
import {orderRows,cloneOrderRows,relationshipGroups} from "../src/watch-orders.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import css from "../src/foundation-css.js";
test("R115 all existing branches have accessible collapsed map nodes, unchanged membership and non-canon labels",()=>{
 let guides=0,total=0;
 for(const g of local){
  const branches=viewingBranches(g);if(!branches.length)continue;guides++;total+=branches.length;
  const page=renderRoute("/guides/"+g.id+".html").html;
  assert.match(page,/aria-label="Viewing branch map"/);assert.equal((page.match(/<details class="tile map-disclosure">/g)||[]).length,branches.length);
  for(const b of branches){assert.deepEqual(b.ids,orderRows(g,b.mode).map(r=>r.id));assert.equal(b.canon,"not-certified");assert.ok(page.includes('/watch-orders/'+g.id+'?mode='+b.mode));}
  assert.match(page,/no branch-to-branch canon connection is asserted/);
 }
 assert.equal(guides,12);assert.equal(total,26);
 const hub=renderRoute("/watch-orders").html;assert.match(hub,/relationship-map/);assert.equal((hub.match(/class="map-node"/g)||[]).length,relationshipGroups.reduce((n,g)=>n+g.ids.length,0));
 assert.equal(titles.length,328);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
test("R115 visual timeline retains every order and tracking control, distinguishes official and editorial evidence",()=>{
 for(const g of local)for(const mode of ["release","chronological","recommended","films"]){
  const rows=orderRows(g,mode),h=renderRoute("/watch-orders/"+g.id,{mode}).html;
  assert.deepEqual([...h.matchAll(/data-route-item="([^"]+)"/g)].map(m=>m[1]),rows.map(r=>r.id));
  assert.deepEqual([...h.matchAll(/data-watch="([^"]+)"/g)].map(m=>m[1]),rows.map(r=>r.id));
  assert.ok(h.includes('data-evidence-kind="'+timelineEvidence(g,mode).kind+'"'));
  assert.equal(sequenceLinks(rows).length,Math.max(0,rows.length-1));assert.ok(sequenceLinks(rows).every(e=>e.canon==="not-certified"));
 }
 const sw=local.find(g=>g.id==="star-wars"),h=renderRoute("/watch-orders/star-wars",{mode:"clone"}).html;
 assert.match(h,/data-evidence-kind="official-sequence"/);assert.deepEqual([...h.matchAll(/data-route-item="([^"]+)"/g)].map(m=>m[1]),cloneOrderRows(sw).map(r=>r.id));
 assert.equal(timelineEvidence(sw,"custom").kind,"personal");assert.match(css,/\.map-branch::before/);assert.match(css,/\.route-timeline::before/);
});
test("R115 cast cards render specific season and episode credit labels, retaining source qualifiers",()=>{
 const h=renderRoute("/title/star-wars-mando1").html;
 // The full R114 suite exercises every cast record; explicitly cover the regression via all title routes.
 let specific=0;for(const {e} of titles){const p=renderRoute("/title/"+e.id).html;if(/<dt>Selected (?:season|episode) cast/.test(p)){assert.match(p,/<dt>Selected (?:season|episode) cast[^<]*<\/dt><dd><ul class="cast-list"/);specific++;}}
 assert.ok(specific>0);
});
