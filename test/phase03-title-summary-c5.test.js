import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {titleDetailsThroughC5,titleDetailsThroughC4,episodes} from "../src/editorial.js";
import {titleSummaryC5} from "../src/editorial-12-15-c5.js";
import {renderRoute} from "../src/site.js";
import {readFileSync} from "node:fs";
test("C5 adds nine Defenders season overviews while preserving all prior metadata",()=>{
 const titles=catalogue.flatMap(g=>g.entries);assert.equal(titles.length,328);assert.equal(episodes.length,910);
 assert.equal(Object.keys(titleSummaryC5).length,9);
 for(const [id,f] of Object.entries(titleSummaryC5)){
  const prior=titleDetailsThroughC4[id];assert.ok(prior);assert.equal(prior.summary,undefined);
  assert.equal(titleDetailsThroughC5[id].summary,f.summary);assert.deepEqual(titleDetailsThroughC5[id].sources,[...new Set([...prior.sources,...f.sources])]);
  for(const [k,v] of Object.entries(prior))if(k!=="sources")assert.deepEqual(titleDetailsThroughC5[id][k],v);
  const page=renderRoute("/title/"+id);assert.equal(page.status,200);assert.match(page.html,/Story overview/);assert.ok(page.html.includes('data-watch="'+id+'"'));
 }
 for(const {id} of titles)if(!titleSummaryC5[id])assert.deepEqual(titleDetailsThroughC5[id],titleDetailsThroughC4[id]);
 const gaps=JSON.parse(readFileSync(new URL("../docs/PHASE03-TITLE-SUMMARY-GAPS-C5.json",import.meta.url),"utf8"));
 const present=titles.filter(e=>titleDetailsThroughC5[e.id]?.summary?.trim());assert.equal(present.length,322);assert.equal(new Set(present.map(e=>titleDetailsThroughC5[e.id].summary)).size,322);
 assert.equal(gaps.present,322);assert.equal(gaps.missing,6);
 assert.deepEqual(titles.filter(e=>!titleDetailsThroughC5[e.id]?.summary?.trim()).map(e=>e.id).sort(),gaps.missingIds.slice().sort());
});
