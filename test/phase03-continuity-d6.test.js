import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {orderRows,orderGuides} from "../src/watch-orders.js";
import {renderRoute} from "../src/site.js";
const cases=[
 ["avatar","more than a decade","avatar.com"],
 ["the-mummy","future projects","universalpicturesathome.com"],
 ["narnia","1,300 years","d23.com"]
];
for(const [id,evidence,domain] of cases)test("D6 "+id+" preserves three-film narrative and exposes official evidence",()=>{
 const g=catalogue.find(g=>g.id===id),expected=[1,2,3].map(n=>id+"-"+n);
 assert.deepEqual(g.entries.map(e=>e.id),expected);
 for(const mode of ["release","chronological","recommended","films"])assert.deepEqual(orderRows(g,mode).map(r=>r.id),expected);
 assert.equal(g.chronologyReview.sources.length,4);
 assert.ok(g.chronologyReview.sources.every(u=>new URL(u).protocol==="https:"));
 for(const p of [renderRoute("/watch-orders/"+id,{mode:"chronological"}),renderRoute("/guides/"+id+".html",{order:"chronological"})]){
  assert.equal(p.status,200);assert.match(p.html,/Chronology evidence/);assert.ok(p.html.includes(domain));assert.ok(p.html.includes(evidence));assert.match(p.html,/not a full canon certification/);
 }
 assert.equal(orderGuides.length,39);assert.equal(orderGuides.flatMap(g=>g.entries).length,328);
});
