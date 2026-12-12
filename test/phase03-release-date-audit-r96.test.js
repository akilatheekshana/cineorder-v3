import test from "node:test";
import assert from "node:assert/strict";
import {releaseDateAudit} from "../src/release-date-audit.js";
import {orderGuides,orderRows,customRows} from "../src/watch-orders.js";
import {details} from "../src/editorial.js";
import {renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R96 audits date inversions, ties, and unknowns without reordering titles",()=>{
 const entries=["a","b","c","d","e"].map(id=>({id,title:id}));
 const dates={a:{date:"2001-01-01"},b:{date:"2000-01-01"},c:{date:"2000-01-01"},d:{date:"2020-02-31"}};
 const a=releaseDateAudit(entries,dates);assert.equal(a.dated,3);assert.deepEqual(a.missing.map(x=>x.id),["d","e"]);assert.deepEqual(a.inversions.map(x=>[x.earlierInGuide.id,x.laterInGuide.id]),[["a","b"],["a","c"]]);
 let n=0,flags=0;
 for(const g of orderGuides){const ids=g.entries.map(e=>e.id),a=releaseDateAudit(g.entries);n+=a.dated;flags+=a.inversions.length;assert.deepEqual(orderRows(g,"release").map(x=>x.id),ids);const p=renderRoute("/catalogue-coverage/"+g.id);assert.equal(p.status,200);assert.ok(p.html.includes(a.inversions.length+" date-order comparison flags"));assert.ok(p.html.includes("Flags identify review candidates"));}
 assert.equal(n,328);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);console.log("R96 date audit comparison flags",flags);
});
test("R96 counts selected short and alternate-cut runtimes without counting season rows",()=>{
 let count=0;
 for(const g of orderGuides)for(const e of g.entries){const r=customRows(g).find(x=>x.id===e.id);if(/season/i.test(e.kind))assert.equal(r.runtime,0);else{assert.equal(r.runtime,details[e.id].runtime);if(e.kind==="Short"||e.kind==="Alternate cut"){assert.ok(r.runtime>0);count++;}}}
 assert.ok(count>0);console.log("R96 newly runtime-applicable short or alternate titles",count);
});
