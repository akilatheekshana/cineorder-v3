import test from "node:test";
import assert from "node:assert/strict";
import {details,titleDetailsThroughR60} from "../src/editorial.js";
import {filmFactsR61} from "../src/editorial-r61.js";
import {titles,renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R61 fills source-labelled facts without replacing any prior selection or title identity",()=>{
 assert.equal(Object.keys(filmFactsR61).length,43);
 let dates=0,runtimes=0;
 for(const {e} of titles){
  const old=titleDetailsThroughR60[e.id],now=details[e.id],added=filmFactsR61[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  assert.ok(old,e.id);
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(added.sources.every(u=>now.sources.includes(u)));assert.ok(old.sources.every(u=>now.sources.includes(u)));
  if(!old.date&&now.date)dates++;if(!old.runtime&&now.runtime)runtimes++;
  const r=renderRoute("/title/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes('data-watch="'+e.id+'"'));
  if(added.date)assert.ok(r.html.includes(now.date));if(added.runtime)assert.ok(r.html.includes(now.runtime+" min"));
 }
 assert.equal(dates,31);assert.equal(runtimes,33);
 const a=phase03Audit();assert.equal(a.counts.titles.date,274);assert.equal(a.counts.runtimeApplicablePresent,225);assert.equal(a.counts.runtimeApplicable,245);assert.equal(a.episodeGaps.length,37);
 console.log("R61 coverage",JSON.stringify(a.counts));
});
