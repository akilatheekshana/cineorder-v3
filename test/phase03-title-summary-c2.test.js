import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {details,titleDetailsThroughC2,fillMissingTitleSummaries,episodes} from "../src/editorial.js";
import {secondRemainingDetails} from "../src/editorial-12-12-b.js";
import {titleSummaryC2} from "../src/editorial-12-15-c2.js";
import {renderRoute} from "../src/site.js";
import {readFileSync} from "node:fs";
test("C2 adds six distinct source-supported season summaries and reconciles exact remaining gaps",()=>{
 const titles=catalogue.flatMap(g=>g.entries);
 assert.equal(titles.length,328);assert.equal(episodes.length,910);
 assert.equal(Object.keys(titleSummaryC2).length,6);
 for(const [id,f] of Object.entries(titleSummaryC2)){
  const previous=secondRemainingDetails[id];assert.ok(previous);assert.equal(previous.summary,undefined);
  assert.equal(details[id].summary,f.summary);assert.ok(f.sources.every(s=>details[id].sources.includes(s)));
  assert.ok(previous.sources.every(s=>details[id].sources.includes(s)));
  for(const [k,v] of Object.entries(previous))if(k!=="sources")assert.deepEqual(details[id][k],v);
  const page=renderRoute("/title/"+id);assert.equal(page.status,200);assert.match(page.html,/Story overview/);assert.ok(page.html.includes('data-watch="'+id+'"'));
 }
 const gaps=JSON.parse(readFileSync(new URL("../docs/PHASE03-TITLE-SUMMARY-GAPS-C2.json",import.meta.url),"utf8"));
 assert.deepEqual(titles.filter(e=>!titleDetailsThroughC2[e.id]?.summary?.trim()).map(e=>e.id).sort(),gaps.missingIds.slice().sort());
 assert.equal(gaps.missingIds.length,32);assert.equal(gaps.present,296);
 const present=titles.filter(e=>titleDetailsThroughC2[e.id]?.summary?.trim());assert.equal(present.length,296);assert.equal(new Set(present.map(e=>titleDetailsThroughC2[e.id].summary)).size,296);
});
test("Additive title summary helper preserves established facts and does not create phantom titles",()=>{
 const base={a:{summary:"Existing",sources:["old"],runtime:20},b:{sources:["old"],date:"2020-01-01"}};
 const merged=fillMissingTitleSummaries(base,[{a:{summary:"Replacement",source:"new"},b:{summary:"Added",sources:["old","new"]},c:{summary:"Phantom",source:"new"}},{b:{summary:"Replacement",source:"later"}}]);
 assert.deepEqual(merged,{a:base.a,b:{summary:"Added",sources:["old","new"],date:"2020-01-01"}});
 assert.equal(base.b.summary,undefined);
});
