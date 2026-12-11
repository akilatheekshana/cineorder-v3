import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {orderGuides,orderRows} from "../src/watch-orders.js";
import {renderRoute} from "../src/site.js";
const audit=JSON.parse(readFileSync(new URL("../docs/PHASE03-CONTINUITY-D7.json",import.meta.url),"utf8"));
test("D7 covers all 39 local guides with limited source-linked reviews",()=>{
 assert.equal(orderGuides.length,39);assert.equal(orderGuides.flatMap(g=>g.entries).length,328);
 assert.equal(audit.reviews.length,24);assert.equal(new Set(audit.reviews.map(r=>r.id)).size,24);
 assert.equal(orderGuides.filter(g=>g.chronologyReview).length,39);
 for(const g of orderGuides){assert.ok(g.chronologyReview.note,g.id);assert.ok(g.chronologyReview.sources.length,g.id);assert.ok(g.chronologyReview.sources.every(u=>new URL(u).protocol==="https:"),g.id);}
 assert.equal(orderGuides.reduce((n,g)=>n+(g.routes||[]).length,0),24);
});
for(const record of audit.reviews)test("D7 "+record.id+" renders its evidence and honest order label",()=>{
 const g=orderGuides.find(g=>g.id===record.id);assert.ok(g);
 assert.equal(g.chronLabel,record.label);assert.equal(g.chronologyReview.evidenceLevel,record.evidenceLevel);assert.deepEqual(g.chronologyReview.sources,record.sources);
 assert.deepEqual(orderRows(g,"release").map(r=>r.id),g.entries.map(e=>e.id));
 for(const p of [renderRoute("/watch-orders/"+g.id,{mode:"chronological"}),renderRoute("/guides/"+g.id+".html",{order:"chronological"})]){
  assert.equal(p.status,200);assert.ok(p.html.includes(record.label));assert.match(p.html,/Chronology evidence/);assert.match(p.html,/not a full canon certification/);
  if(record.evidenceLevel==="indexed")assert.match(p.html,/direct page verification incomplete/);
 }
});
