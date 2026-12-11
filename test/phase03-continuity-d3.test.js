import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {orderRows,orderGuides} from "../src/watch-orders.js";
import {renderRoute} from "../src/site.js";
test("D3 separates classic Apes viewing groups without changing inherited sequences",()=>{
 const g=catalogue.find(g=>g.id==="planet-classic"),ids=Array.from({length:7},(_,i)=>"planet-classic-"+(i+1));
 assert.deepEqual(orderRows(g,"release").map(r=>r.id),ids);
 assert.deepEqual(orderRows(g,"chronological").map(r=>r.id),ids);
 const modes=["route-classic-films","route-classic-live-tv","route-classic-animation"];
 assert.deepEqual(modes.flatMap(mode=>orderRows(g,mode).map(r=>r.id)),ids);
 for(const mode of ["chronological",...modes]){
  const page=renderRoute("/watch-orders/planet-classic",{mode});assert.equal(page.status,200);assert.match(page.html,/Release-order comparison/);assert.match(page.html,/Chronology evidence/);assert.match(page.html,/academic\.oup\.com/);
  if(mode.startsWith("route-"))assert.match(page.html,/not a claim of definitive canon/);
 }
 const guide=renderRoute("/guides/planet-classic.html",{order:"chronological"});assert.equal(guide.status,200);assert.match(guide.html,/Release-order comparison/);assert.match(guide.html,/route-classic-animation/);
});
test("D3 modern Apes keeps Caesar and Kingdom in order with explicit scope",()=>{
 const g=catalogue.find(g=>g.id==="planet-of-the-apes"),ids=[1,2,3,4].map(i=>"planet-of-the-apes-"+i);
 assert.deepEqual(orderRows(g,"release").map(r=>r.id),ids);assert.deepEqual(orderRows(g,"chronological").map(r=>r.id),ids);
 for(const page of [renderRoute("/watch-orders/planet-of-the-apes",{mode:"chronological"}),renderRoute("/guides/planet-of-the-apes.html",{order:"chronological"})]){
  assert.equal(page.status,200);assert.match(page.html,/generations later/);assert.match(page.html,/2001 remake/);assert.match(page.html,/20thcenturystudios\.com/);
 }
 assert.equal(orderGuides.length,39);assert.equal(orderGuides.flatMap(g=>g.entries).length,328);
 assert.equal(orderGuides.reduce((n,g)=>n+(g.id==="dc-extended-universe"?0:(g.routes||[]).length),0),22);
});
