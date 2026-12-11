import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../src/catalogue.js";
import {orderRows,orderGuides} from "../src/watch-orders.js";
import {renderRoute} from "../src/site.js";
test("D1 structural audit preserves all 39 guide sequences and existing branch routes",()=>{
 const baseline=JSON.parse(readFileSync(new URL("../docs/PHASE03-ORDER-BASELINE-D1.json",import.meta.url),"utf8"));
 assert.equal(orderGuides.length,39);assert.equal(baseline.guides.length,39);
 assert.equal(orderGuides.flatMap(g=>g.entries).length,328);
 for(const g of orderGuides){
  const before=baseline.guides.find(x=>x.id===g.id);assert.ok(before,g.id);
  const ids=g.entries.map(e=>e.id);
  assert.equal(new Set(ids).size,ids.length);
  assert.deepEqual(orderRows(g,"release").map(r=>r.id),before.release);
  assert.deepEqual(orderRows(g,"chronological").map(r=>r.id),before.chronological);
  assert.equal(g.chron.length,ids.length);assert.equal(new Set(g.chron).size,ids.length);
  assert.ok(g.chron.every(i=>Number.isInteger(i)&&i>=0&&i<ids.length));
  assert.ok(g.entries.every((e,i)=>i===0||e.year>=g.entries[i-1].year));
  for(const r of before.routes)assert.deepEqual(orderRows(g,r.mode).map(x=>x.id),r.ids);
  assert.equal(new Set((g.routes||[]).map(r=>r.mode)).size,(g.routes||[]).length);
  for(const r of g.routes||[]){assert.equal(new Set(r.ids).size,r.ids.length);assert.ok(r.ids.every(id=>ids.includes(id)));}
 }
});
test("Middle-earth routes keep the screen adaptations separate and show limited evidence",()=>{
 const g=catalogue.find(g=>g.id==="middle-earth");
 const film=orderRows(g,"route-films-story"),tv=orderRows(g,"route-rings-of-power");
 assert.deepEqual(film.map(r=>r.id),["middle-earth-rohirrim","middle-earth-4","middle-earth-5","middle-earth-6","middle-earth-1","middle-earth-2","middle-earth-3"]);
 assert.deepEqual(tv.map(r=>r.id),["middle-earth-rings1","middle-earth-rings2","middle-earth-rings3"]);
 assert.equal(new Set([...film,...tv].map(r=>r.id)).size,g.entries.length);
 for(const mode of ["chronological","route-films-story","route-rings-of-power"]){
  const page=renderRoute("/watch-orders/middle-earth",{mode});assert.equal(page.status,200);assert.match(page.html,/Story-era comparison/);assert.match(page.html,/Chronology evidence/);assert.match(page.html,/not a full canon certification/);assert.match(page.html,/lotrthewaroftherohirrim\.com/);
 }
 const guide=renderRoute("/guides/middle-earth.html",{order:"chronological"});assert.equal(guide.status,200);assert.match(guide.html,/Story-era comparison/);assert.match(guide.html,/route-rings-of-power/);
});
