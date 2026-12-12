import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR57 as details,titleDetailsThroughR56} from "../src/editorial.js";
import {filmFactsR57} from "../src/editorial-r57.js";
import {titles,catalogueCoverage,renderRoute} from "../src/site.js";
test("R57 Back to the Future, Pirates and Hunger Games facts preserve prior selected fields and stable routes",()=>{
 assert.equal(Object.keys(filmFactsR57).length,13);
 const snapshotCoverage={date:Object.values(details).filter(f=>f.date).length,runtime:Object.values(details).filter(f=>f.runtime>0).length};
 let dates=0,runtimes=0;
 for(const {e} of titles){
  const old=titleDetailsThroughR56[e.id],now=details[e.id],added=filmFactsR57[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  assert.ok(old,e.id);
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(added.sources.every(u=>now.sources.includes(u)));
  assert.ok(old.sources.every(u=>now.sources.includes(u)));
  if(!old.date&&now.date)dates++;
  if(!old.runtime&&now.runtime)runtimes++;
  const r=renderRoute("/title/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes(now.date));assert.ok(r.html.includes('data-watch="'+e.id+'"'));
 }
 assert.equal(dates,10);assert.equal(runtimes,4);
 assert.equal(snapshotCoverage.date,181);
 assert.equal(snapshotCoverage.runtime,124);
 assert.equal(details['pirates-2'].runtime,151);assert.equal(details['hunger-games-6'].date,'2026-11-20');
 console.log("R57 title coverage",JSON.stringify(snapshotCoverage));
});
