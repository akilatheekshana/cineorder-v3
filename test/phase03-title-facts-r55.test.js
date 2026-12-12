import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR55 as details,titleDetailsThroughR53} from "../src/editorial.js";
import {bondFactsR55} from "../src/editorial-r55.js";
import {titles,catalogueCoverage,renderRoute} from "../src/site.js";
test("R55 official Bond archive facts preserve all selected prior fields and title identities",()=>{
 assert.equal(Object.keys(bondFactsR55).length,25);
 const snapshotCoverage={date:Object.values(details).filter(f=>f.date).length,runtime:Object.values(details).filter(f=>f.runtime>0).length};
 const oldCount=Object.values(titleDetailsThroughR53).filter(f=>f.date).length;
 for(const {e} of titles){
  const old=titleDetailsThroughR53[e.id],now=details[e.id],added=bondFactsR55[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  assert.equal(now.date,added.date);assert.equal(now.director,added.director);
  assert.equal(now.runtime,old.runtime);
  assert.ok(added.sources.every(u=>now.sources.includes(u)));
  assert.ok(old.sources.every(u=>now.sources.includes(u)));
  assert.equal(now.factsReviewed,"2026-12-12");
  const r=renderRoute("/title/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes(now.date));assert.ok(r.html.includes(now.director));assert.ok(r.html.includes('data-watch="'+e.id+'"'));
 }
 assert.equal(snapshotCoverage.date,oldCount+24);
 assert.equal(snapshotCoverage.date,158);
 assert.equal(snapshotCoverage.runtime,114);
 console.log("R55 title coverage",JSON.stringify(snapshotCoverage));
});
