import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {details,titleDetailsThroughC5,titleDetailsThroughC6,episodes} from "../src/editorial.js";
import {titleSummaryC6} from "../src/editorial-12-15-c6.js";
import {renderRoute} from "../src/site.js";
import {readFileSync} from "node:fs";
test("C6 fills all six remaining title overview gaps without replacing existing data",()=>{
 const titles=catalogue.flatMap(g=>g.entries);assert.equal(titles.length,328);assert.equal(episodes.length,910);
 assert.equal(Object.keys(titleSummaryC6).length,6);
 const priorMissing=titles.filter(e=>!titleDetailsThroughC5[e.id]?.summary?.trim()).map(e=>e.id).sort();
 assert.deepEqual(Object.keys(titleSummaryC6).sort(),priorMissing);
 for(const [id,f] of Object.entries(titleSummaryC6)){
  const prior=titleDetailsThroughC5[id];assert.ok(prior);assert.equal(prior.summary,undefined);
  assert.equal(titleDetailsThroughC6[id].summary,f.summary);assert.deepEqual(titleDetailsThroughC6[id].sources,[...new Set([...prior.sources,...f.sources])]);
  for(const [k,v] of Object.entries(prior))if(k!=="sources")assert.deepEqual(titleDetailsThroughC6[id][k],v);
 }
 for(const {id} of titles)if(!titleSummaryC6[id])assert.deepEqual(titleDetailsThroughC6[id],titleDetailsThroughC5[id]);
 const gaps=JSON.parse(readFileSync(new URL("../docs/PHASE03-TITLE-SUMMARY-GAPS-C6.json",import.meta.url),"utf8"));
 assert.deepEqual(titles.filter(e=>!titleDetailsThroughC6[e.id]?.summary?.trim()).map(e=>e.id),gaps.missingIds);
 assert.equal(gaps.total,328);assert.equal(gaps.present,328);assert.equal(gaps.missing,0);
 assert.equal(new Set(titles.map(e=>titleDetailsThroughC6[e.id].summary)).size,328);
});
test("All 328 catalogue title routes render a sourced story overview and preserve watch control",()=>{
 for(const {id} of catalogue.flatMap(g=>g.entries)){
  assert.ok(details[id]?.summary?.trim(),id);
  assert.ok(details[id].sources.length&&details[id].sources.every(s=>new URL(s).protocol==="https:"),id);
  const page=renderRoute("/title/"+id);assert.equal(page.status,200,id);assert.match(page.html,/Story overview/,id);assert.ok(page.html.includes('data-watch="'+id+'"'),id);
 }
});
