import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR59 as details,titleDetailsThroughR58} from "../src/editorial.js";
import {filmFactsR59} from "../src/editorial-r59.js";
import {titles,catalogueCoverage,renderRoute} from "../src/site.js";
test("R59 source-specific film enrichment retains selected facts, IDs and source labels",()=>{
 assert.equal(Object.keys(filmFactsR59).length,28);
 const snapshotCoverage={date:Object.values(details).filter(f=>f.date).length,runtime:Object.values(details).filter(f=>f.runtime>0).length};
 let dates=0,runtimes=0;
 for(const {e} of titles){
  const old=titleDetailsThroughR58[e.id],now=details[e.id],added=filmFactsR59[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  assert.ok(old,e.id);
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(added.sources.every(u=>now.sources.includes(u)));assert.ok(old.sources.every(u=>now.sources.includes(u)));
  if(!old.date&&now.date)dates++;if(!old.runtime&&now.runtime)runtimes++;
  const r=renderRoute("/title/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes('data-watch="'+e.id+'"'));
  if(added.date)assert.ok(r.html.includes(now.date));assert.ok(r.html.includes(now.runtime+" min"));
 }
 assert.equal(dates,21);assert.equal(runtimes,28);
 assert.equal(snapshotCoverage.date,216);assert.equal(snapshotCoverage.runtime,174);
 console.log("R59 snapshot coverage",JSON.stringify(snapshotCoverage));
});
