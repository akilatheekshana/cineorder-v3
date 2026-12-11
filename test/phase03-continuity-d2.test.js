import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {orderRows,orderGuides} from "../src/watch-orders.js";
import {renderRoute} from "../src/site.js";
test("D2 Wizarding World collections preserve the existing combined chronology",()=>{
 const g=catalogue.find(g=>g.id==="wizarding-world");
 const hp=Array.from({length:8},(_,i)=>"wizarding-world-"+(i+1)),fb=[9,10,11].map(i=>"wizarding-world-"+i);
 assert.deepEqual(orderRows(g,"release").map(r=>r.id),[...hp,...fb]);
 assert.deepEqual(orderRows(g,"chronological").map(r=>r.id),[...fb,...hp]);
 assert.deepEqual(orderRows(g,"route-harry-potter").map(r=>r.id),hp);
 assert.deepEqual(orderRows(g,"route-fantastic-beasts").map(r=>r.id),fb);
 for(const mode of ["chronological","route-harry-potter","route-fantastic-beasts"]){
  const page=renderRoute("/watch-orders/wizarding-world",{mode});assert.equal(page.status,200);assert.match(page.html,/Chronology evidence/);assert.match(page.html,/same wizarding world/);assert.match(page.html,/harrypotter\.com/);
  if(mode.startsWith("route-"))assert.match(page.html,/not a separate canon/);
 }
 assert.match(renderRoute("/guides/wizarding-world.html",{order:"chronological"}).html,/route-fantastic-beasts/);
});
test("D2 Indiana Jones main-adventure order retains all IDs and exposes limited evidence",()=>{
 const g=catalogue.find(g=>g.id==="indiana-jones");
 assert.deepEqual(orderRows(g,"release").map(r=>r.id),[1,2,3,4,5].map(n=>"indiana-jones-"+n));
 assert.deepEqual(orderRows(g,"chronological").map(r=>r.id),[2,1,3,4,5].map(n=>"indiana-jones-"+n));
 for(const page of [renderRoute("/watch-orders/indiana-jones",{mode:"chronological"}),renderRoute("/guides/indiana-jones.html",{order:"chronological"})]){
  assert.equal(page.status,200);assert.match(page.html,/Chronology evidence/);assert.match(page.html,/lucasfilm\.com/);assert.match(page.html,/not independently established/);
 }
 assert.equal(orderGuides.length,39);assert.equal(orderGuides.flatMap(g=>g.entries).length,328);
 assert.equal(orderGuides.reduce((n,g)=>n+(["planet-classic","dc-extended-universe"].includes(g.id)?0:(g.routes||[]).length),0),19); // D2 checkpoint excludes D3 additions.
});
