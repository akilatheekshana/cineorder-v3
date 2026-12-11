import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {orderRows,orderGuides} from "../src/watch-orders.js";
import {renderRoute} from "../src/site.js";
const guide=id=>catalogue.find(g=>g.id===id);
test("D4 Batman trilogies and crime saga preserve distinct sequences and evidence",()=>{
 for(const [id,n] of [["dark-knight",3],["the-batman",2]]){
  const g=guide(id),ids=Array.from({length:n},(_,i)=>id+"-"+(i+1));
  assert.deepEqual(orderRows(g,"release").map(r=>r.id),ids);assert.deepEqual(orderRows(g,"chronological").map(r=>r.id),ids);
  for(const p of [renderRoute("/watch-orders/"+id,{mode:"chronological"}),renderRoute("/guides/"+id+".html",{order:"chronological"})]){assert.equal(p.status,200);assert.match(p.html,/Chronology evidence/);assert.match(p.html,/dc\.com/);assert.match(p.html,/separate/);}
 }
});
test("D4 Justice League single-edition routes retain all other entries and avoid duplicate chapters",()=>{
 const g=guide("dc-extended-universe"),base=orderRows(g,"chronological").map(r=>r.id);
 assert.equal(base.length,17);assert.ok(base.includes("dc-extended-universe-snyder")&&base.includes("dc-extended-universe-5"));
 for(const [mode,omit] of [["route-theatrical-cut","dc-extended-universe-snyder"],["route-snyder-cut","dc-extended-universe-5"]]){
  assert.deepEqual(orderRows(g,mode).map(r=>r.id),base.filter(id=>id!==omit));
  const p=renderRoute("/watch-orders/"+g.id,{mode});assert.equal(p.status,200);assert.match(p.html,/Choose a Justice League edition/);assert.match(p.html,/Chronology evidence/);assert.ok(!p.html.includes('data-route-item="'+omit+'"'));
  assert.equal((p.html.match(/data-route-item=/g)||[]).length,16);
 }
 assert.match(renderRoute("/guides/"+g.id+".html").html,/route-snyder-cut/);
});
test("D4 DCU comparison is not a unified canon timeline",()=>{
 const g=guide("dcu");assert.deepEqual(orderRows(g,"chronological").map(r=>r.id),orderRows(g,"release").map(r=>r.id));
 for(const p of [renderRoute("/watch-orders/dcu",{mode:"chronological"}),renderRoute("/guides/dcu.html",{order:"chronological"})]){
  assert.equal(p.status,200);assert.match(p.html,/Release-order comparison/);assert.match(p.html,/limited continuity bridge/);assert.match(p.html,/not confirmation that the whole DCEU is canon/);
 }
 assert.equal(orderGuides.length,39);assert.equal(orderGuides.flatMap(g=>g.entries).length,328);assert.equal(orderGuides.reduce((n,g)=>n+(g.routes||[]).length,0),24);
});
