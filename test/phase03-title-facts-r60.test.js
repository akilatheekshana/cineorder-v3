import test from "node:test";
import assert from "node:assert/strict";
import {details,titleDetailsThroughR59} from "../src/editorial.js";
import {filmFactsR60} from "../src/editorial-r60.js";
import {titles,catalogueCoverage,renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R60 domestic releases and source-specific durations preserve prior fields and identities",()=>{
 assert.equal(Object.keys(filmFactsR60).length,29);
 let dates=0,runtimes=0;
 for(const {e} of titles){
  const old=titleDetailsThroughR59[e.id],now=details[e.id],added=filmFactsR60[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  assert.ok(old,e.id);
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(added.sources.every(u=>now.sources.includes(u)));assert.ok(old.sources.every(u=>now.sources.includes(u)));
  if(!old.date&&now.date)dates++;if(!old.runtime&&now.runtime)runtimes++;
  const r=renderRoute("/title/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes('data-watch="'+e.id+'"'));
  if(added.date)assert.ok(r.html.includes(now.date));if(added.runtime)assert.ok(r.html.includes(now.runtime+" min"));
 }
 assert.equal(dates,27);assert.equal(runtimes,18);
 const a=phase03Audit();assert.equal(a.counts.titles.date,243);assert.equal(a.counts.runtimeApplicablePresent,192);assert.equal(a.counts.runtimeApplicable,245);assert.equal(a.episodeGaps.length,37);
 assert.equal(details["dc-extended-universe-snyder"].runtime,243);
 assert.equal(details["dc-extended-universe-5"].runtime,120);
 assert.ok(details["middle-earth-4"].sources.includes("https://www.boxofficemojo.com/title/tt0903624/"));
 console.log("R60 coverage",JSON.stringify(a.counts));
});
