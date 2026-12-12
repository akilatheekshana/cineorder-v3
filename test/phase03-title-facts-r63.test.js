import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR63 as details,titleDetailsThroughR62} from "../src/editorial.js";
import {filmFactsR63} from "../src/editorial-r63.js";
import {titles,renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R63 remaining title date and applicable runtime gaps filled with edition-specific evidence",()=>{
 assert.equal(Object.keys(filmFactsR63).length,12);let dates=0,runtimes=0;
 for(const {e} of titles){
  const old=titleDetailsThroughR62[e.id],now=details[e.id],added=filmFactsR63[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
  for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  if(!old.date&&now.date)dates++;if(!old.runtime&&now.runtime)runtimes++;
  const r=renderRoute("/title/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes('data-watch="'+e.id+'"'));if(added.date)assert.ok(r.html.includes(now.date));if(added.runtime)assert.ok(r.html.includes(now.runtime+" min"));
 }
 assert.equal(dates,4);assert.equal(runtimes,9);
 const a=phase03Audit();assert.equal(a.counts.titles.date,328);assert.equal(a.counts.runtimeApplicablePresent,245);assert.equal(a.counts.runtimeApplicable,245);assert.equal(a.episodeGaps.length,0);
 assert.equal(a.rows.filter(r=>r.missing.includes("date")||r.missing.includes("runtime")).length,0);
 console.log("R63 coverage",JSON.stringify(a.counts));
});
