import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {titleDetailsThroughC3,titleDetailsThroughC2,episodes} from "../src/editorial.js";
import {titleSummaryC3} from "../src/editorial-12-15-c3.js";
import {renderRoute} from "../src/site.js";
import {readFileSync} from "node:fs";
test("C3 fills eight movie summaries without overwriting prior fields and reconciles gaps",()=>{
 const titles=catalogue.flatMap(g=>g.entries);assert.equal(titles.length,328);assert.equal(episodes.length,910);
 assert.equal(Object.keys(titleSummaryC3).length,8);
 for(const [id,f] of Object.entries(titleSummaryC3)){
  const prior=titleDetailsThroughC2[id];assert.ok(prior);assert.equal(prior.summary,undefined);
  assert.equal(titleDetailsThroughC3[id].summary,f.summary);assert.deepEqual(titleDetailsThroughC3[id].sources,[...new Set([...prior.sources,...f.sources])]);
  for(const [k,v] of Object.entries(prior))if(k!=="sources")assert.deepEqual(titleDetailsThroughC3[id][k],v);
  const page=renderRoute("/title/"+id);assert.equal(page.status,200);assert.match(page.html,/Story overview/);assert.ok(page.html.includes('data-watch="'+id+'"'));
 }
 for(const {id} of titles)if(!titleSummaryC3[id])assert.deepEqual(titleDetailsThroughC3[id],titleDetailsThroughC2[id]);
 const gaps=JSON.parse(readFileSync(new URL("../docs/PHASE03-TITLE-SUMMARY-GAPS-C3.json",import.meta.url),"utf8"));
 const present=titles.filter(e=>titleDetailsThroughC3[e.id]?.summary?.trim());assert.equal(present.length,304);assert.equal(new Set(present.map(e=>titleDetailsThroughC3[e.id].summary)).size,304);
 assert.equal(gaps.present,304);assert.equal(gaps.missing,24);
 assert.deepEqual(titles.filter(e=>!titleDetailsThroughC3[e.id]?.summary?.trim()).map(e=>e.id).sort(),gaps.missingIds.slice().sort());
});
