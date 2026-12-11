import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {orderRows,orderGuides} from "../src/watch-orders.js";
import {renderRoute} from "../src/site.js";
const guide=id=>catalogue.find(g=>g.id===id);
const ids=(g,mode)=>orderRows(g,mode).map(r=>r.id);
const cases=[
 ["terminator","Release-order comparison",{"route-salvation":[1,2,3,4],"route-dark-fate":[1,2,6],"route-genisys":[5]}],
 ["ghostbusters","Release-order comparison",{"route-original":[1,2,4,5],"route-reboot":[3]}],
 ["back-to-the-future","Narrative sequence",{}]
];
for(const [id,label,branches] of cases)test("D5 "+id+" retains sequence and exposes evidence and appropriate route labels",()=>{
 const g=guide(id),original=g.entries.map(e=>e.id);
 assert.deepEqual(ids(g,"release"),original);assert.deepEqual(ids(g,"chronological"),original);
 assert.equal(g.chronLabel,label);assert.ok(g.chronologyReview.sources.length>=2);
 for(const [mode,nums] of Object.entries(branches)){
  assert.deepEqual(ids(g,mode),nums.map(n=>id+"-"+n));
  const p=renderRoute("/watch-orders/"+id,{mode});assert.equal(p.status,200);
  assert.match(p.html,/Chronology evidence/);assert.equal((p.html.match(/data-route-item=/g)||[]).length,nums.length);
  assert.ok(g.routes.find(r=>r.mode===mode).note);
 }
 for(const p of [renderRoute("/watch-orders/"+id,{mode:"chronological"}),renderRoute("/guides/"+id+".html",{order:"chronological"})]){
  assert.equal(p.status,200);assert.ok(p.html.includes(label));assert.match(p.html,/Chronology evidence/);assert.match(p.html,/not a full canon certification/);
 }
 assert.equal(orderGuides.length,39);assert.equal(orderGuides.flatMap(g=>g.entries).length,328);
 assert.equal(orderGuides.reduce((n,g)=>n+(g.routes||[]).length,0),24);
});
