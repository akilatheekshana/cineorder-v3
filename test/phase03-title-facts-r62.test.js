import test from "node:test";
import assert from "node:assert/strict";
import {details,titleDetailsThroughR61,titleDetailsThroughR62Films,seasonDateFactsR62,episodesFor,episodeFacts} from "../src/editorial.js";
import {filmFactsR62} from "../src/editorial-r62.js";
import {titles,renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R62 preserves every prior field and links first-numbered episode evidence without asserting premiere",()=>{
 assert.equal(Object.keys(filmFactsR62).length,14);
 let dates=0,runtimes=0,seasonDates=0;
 for(const {e} of titles){
  const old=titleDetailsThroughR61[e.id],now=details[e.id],added=filmFactsR62[e.id],season=seasonDateFactsR62[e.id];
  if(!added&&!season){assert.equal(now,old,e.id);continue;}
  for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
  assert.ok(old.sources.every(u=>now.sources.includes(u)));
  if(added)for(const [k,v] of Object.entries(added))if(k!=="sources"&&old[k]===undefined)assert.deepEqual(now[k],v,e.id+" "+k);
  if(season){
   seasonDates++;assert.match(e.kind,/season/i);assert.equal(titleDetailsThroughR62Films[e.id].date,undefined);
   const first=episodesFor(e.id).find(x=>x.number===1);assert.equal(now.date,episodeFacts[first.id].date);
   assert.match(now.dateLabel,/not necessarily original season premiere/);assert.equal(now.runtime,undefined);
   assert.ok(season.sources.every(u=>now.sources.includes(u)));
  }
  if(!old.date&&now.date)dates++;if(!old.runtime&&now.runtime)runtimes++;
  const r=renderRoute("/title/"+e.id);assert.equal(r.status,200);assert.ok(r.html.includes('data-watch="'+e.id+'"'));if(now.date)assert.ok(r.html.includes(now.date));
 }
 assert.equal(seasonDates,42);assert.equal(dates,50);assert.equal(runtimes,11);
 const a=phase03Audit();assert.equal(a.counts.titles.date,324);assert.equal(a.counts.runtimeApplicablePresent,236);assert.equal(a.counts.runtimeApplicable,245);assert.equal(a.episodeGaps.length,37);
 console.log("R62 coverage",JSON.stringify(a.counts));console.log("R62 remaining date/runtime gaps",JSON.stringify(a.rows.filter(r=>r.missing.includes("date")||r.missing.includes("runtime")).map(r=>({id:r.id,missing:r.missing.filter(k=>["date","runtime"].includes(k))}))));
});
