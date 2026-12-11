import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {titleDetailsThroughC4,titleDetailsThroughC3,episodes} from "../src/editorial.js";
import {titleSummaryC4} from "../src/editorial-12-15-c4.js";
import {renderRoute} from "../src/site.js";
import {readFileSync} from "node:fs";
test("C4 fills nine title summaries without overwriting prior fields and reconciles gaps",()=>{
 const titles=catalogue.flatMap(g=>g.entries);assert.equal(titles.length,328);assert.equal(episodes.length,910);
 assert.equal(Object.keys(titleSummaryC4).length,9);
 for(const [id,f] of Object.entries(titleSummaryC4)){
  const prior=titleDetailsThroughC3[id];assert.ok(prior);assert.equal(prior.summary,undefined);
  assert.equal(titleDetailsThroughC4[id].summary,f.summary);assert.deepEqual(titleDetailsThroughC4[id].sources,[...new Set([...prior.sources,...f.sources])]);
  for(const [k,v] of Object.entries(prior))if(k!=="sources")assert.deepEqual(titleDetailsThroughC4[id][k],v);
  const page=renderRoute("/title/"+id);assert.equal(page.status,200);assert.match(page.html,/Story overview/);assert.ok(page.html.includes('data-watch="'+id+'"'));
 }
 for(const {id} of titles)if(!titleSummaryC4[id])assert.deepEqual(titleDetailsThroughC4[id],titleDetailsThroughC3[id]);
 const gaps=JSON.parse(readFileSync(new URL("../docs/PHASE03-TITLE-SUMMARY-GAPS-C4.json",import.meta.url),"utf8"));
 const present=titles.filter(e=>titleDetailsThroughC4[e.id]?.summary?.trim());assert.equal(present.length,313);assert.equal(new Set(present.map(e=>titleDetailsThroughC4[e.id].summary)).size,313);
 assert.equal(gaps.present,313);assert.equal(gaps.missing,15);
 assert.deepEqual(titles.filter(e=>!titleDetailsThroughC4[e.id]?.summary?.trim()).map(e=>e.id).sort(),gaps.missingIds.slice().sort());
});
