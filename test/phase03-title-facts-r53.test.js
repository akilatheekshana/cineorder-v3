import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR53 as details,titleDetailsThroughC6,seasonEvidence,episodes,episodeFacts,episodesFor} from "../src/editorial.js";
import {filmFactsR53} from "../src/editorial-r53.js";
import {titles,catalogueCoverage,renderRoute} from "../src/site.js";
test("R53 title facts add dates and edition-labelled durations without overriding any previous selection",()=>{
 assert.equal(Object.keys(filmFactsR53).length,18);
 for(const {e} of titles){
  const old=titleDetailsThroughC6[e.id],now=details[e.id],added=filmFactsR53[e.id];
  if(!added){assert.equal(now,old,e.id);continue;}
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(added.sources.every(u=>now.sources.includes(u)));
  assert.equal(now.date.length,10);assert.ok(now.runtime>0);assert.equal(now.factsReviewed,"2026-12-12");
  assert.ok(renderRoute("/title/"+e.id).html.includes(now.runtime+" min"));
 }
 assert.equal(details["jurassic-6"].runtime,147);assert.match(details["jurassic-6"].runtimeLabel,/original public exhibition/);
 assert.equal(details["wizarding-world-2"].runtime,161);
 assert.equal(details["wizarding-world-1"].runtime,152);
 const c={titles:{runtime:Object.values(details).filter(f=>f.runtime>0).length,date:Object.values(details).filter(f=>f.date).length}};
 const before=Object.values(titleDetailsThroughC6);
 const oldRun=before.filter(f=>f.runtime>0).length,oldDate=before.filter(f=>f.date).length;
 assert.equal(c.titles.runtime,oldRun+17);assert.equal(c.titles.date,oldDate+18);
 console.log("R53 title coverage",JSON.stringify(c.titles));
});
test("R53 all 83 season evidence panels reconcile exactly to episode runtimes without inventing season totals",()=>{
 const parents=[...new Set(episodes.map(e=>e.parentId))];assert.equal(parents.length,83);
 let allMinutes=0,allKnown=0;
 for(const id of parents){
  const a=seasonEvidence(id),eps=episodesFor(id);assert.equal(a.total,eps.length);
  const known=eps.filter(e=>episodeFacts[e.id]?.runtime>0);
  assert.equal(a.known,known.length);assert.equal(a.minutes,known.reduce((n,e)=>n+episodeFacts[e.id].runtime,0));
  assert.equal(details[id].runtime,titleDetailsThroughC6[id].runtime);
  if(a.first)assert.equal(a.first.date,episodeFacts[a.first.id].date);
  allMinutes+=a.minutes;allKnown+=a.known;
  const page=renderRoute("/title/"+id);assert.equal(page.status,200);assert.match(page.html,/Season runtime evidence/);
 }
 assert.equal(allKnown,895);assert.equal(allMinutes,episodes.reduce((n,e)=>n+(episodeFacts[e.id]?.runtime||0),0));
 assert.equal(seasonEvidence("avatar-1"),null);
 assert.match(renderRoute("/catalogue-coverage").html,/Non-season titles \(runtime-applicable\)/);
});
