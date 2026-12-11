import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {details} from "../src/editorial.js";
import {titleSummaryC1} from "../src/editorial-12-15-c1.js";
test("C1 title overviews preserve existing identities and link evidence",()=>{
 const titles=catalogue.flatMap(g=>g.entries),ids=new Set(titles.map(e=>e.id));
 assert.equal(titles.length,328);assert.equal(ids.size,328);
 assert.equal(Object.keys(titleSummaryC1).length,8);
 for(const [id,f] of Object.entries(titleSummaryC1)){assert.ok(ids.has(id));assert.equal(details[id].summary,f.summary);assert.ok(details[id].sources.includes(f.source));}
 const present=titles.filter(e=>details[e.id]?.summary?.trim());
 assert.ok(present.length>=290,"title overview coverage must not regress");
 assert.equal(new Set(present.map(e=>details[e.id].summary)).size,present.length);
});
