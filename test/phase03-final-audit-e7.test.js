import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import worker from "../src/worker.js";
import catalogue from "../src/catalogue.js";
import {episodes,details,episodeFactsThroughE5 as episodeFacts} from "../src/editorial.js";
import {orderGuides,orderRows} from "../src/watch-orders.js";
import {catalogueCoverage} from "../src/site.js";
const read=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
const report=read("PHASE03-ACCEPTANCE-E7.json");
const origin="https://cineorder-v3-staging.cineorder-top.workers.dev";
test("E7 pinned acceptance inventory reconciles all current catalogue and source counts",()=>{
 const c=report.counts,all=orderGuides.flatMap(g=>g.entries),coverage={episodes:Object.fromEntries(["summary","runtime","date"].map(k=>[k,episodes.filter(e=>episodeFacts[e.id]?.[k]).length]))};
 assert.equal(orderGuides.length,c.localGuides);assert.equal(catalogue.filter(g=>g.url).length,c.externalGuides);
 assert.equal(all.length,c.titles);assert.equal(new Set(all.map(e=>e.id)).size,c.titles);
 assert.equal(all.filter(e=>details[e.id]?.summary?.trim()).length,c.titleSummaries);
 assert.equal(orderGuides.filter(g=>g.chronologyReview).length,c.continuityReviews);
 assert.equal(orderGuides.reduce((n,g)=>n+(g.routes||[]).length,0),c.branches);
 assert.equal(episodes.length,c.episodes);assert.equal(episodes.filter(e=>e.name?.trim()).length,c.episodeNames);
 for(const field of ["summary","runtime","date"])assert.equal(coverage.episodes[field],c.episodeFacts[field]);
 assert.equal(c.episodeFacts.total,c.episodeFacts.summary+c.episodeFacts.runtime+c.episodeFacts.date);
 assert.equal(c.episodeFacts.possible,3*episodes.length);assert.equal(c.episodeFacts.withheld,c.episodeFacts.possible-c.episodeFacts.total);
 const reg=read("PHASE03-EPISODE-EXCEPTIONS-E5.json"),missing=[];
 for(const e of episodes)for(const field of ["summary","runtime","date"])if(!episodeFacts[e.id]?.[field])missing.push(e.id+":"+field);
 assert.deepEqual(missing.sort(),reg.exceptions.map(x=>x.episodeId+":"+x.field).sort());
 assert.equal(missing.length,c.episodeFacts.withheld);assert.equal(new Set(reg.exceptions.map(x=>x.episodeId)).size,c.affectedEpisodes);assert.equal(new Set(reg.exceptions.map(x=>x.parentId)).size,c.affectedParents);
 const ledger=read("EPISODE-SOURCE-REVIEW.json"),active=ledger.rows.filter(r=>r.scope==="active"),unresolved=active.filter(r=>r.status!=="retrieved");
 assert.equal(active.length,c.episodeSources.active);assert.equal(active.length-unresolved.length,c.episodeSources.retrieved);assert.equal(unresolved.length,c.episodeSources.unresolved);assert.equal(new Set(unresolved.flatMap(r=>r.currentEpisodeIds)).size,c.episodeSources.affectedEpisodes);
 assert.equal(report.status,"implementation_final_checkpoint; acceptance_with_explicit_exceptions_not_yet_signed_off");
});
test("E7 all 1707 catalogue routes pass in-process Worker GET acceptance with staging headers",async()=>{
 const paths=[];
 for(const g of orderGuides){
  paths.push(["/guides/"+g.id+".html"],["/watch-orders/"+g.id],["/catalogue-coverage/"+g.id]);
  for(const r of g.routes||[]){
   assert.deepEqual(orderRows(g,r.mode).map(x=>x.id),r.ids);
   paths.push(["/watch-orders/"+g.id+"?mode="+r.mode]);
  }
  for(const e of g.entries)paths.push(["/title/"+e.id,'data-watch="'+e.id+'"'],["/catalogue-coverage/"+g.id+"/"+e.id]);
 }
 for(const ep of episodes)paths.push(["/episode/"+ep.id,'data-episode-watch="'+ep.id+'"']);
 assert.equal(paths.length,1707);assert.equal(new Set(paths.map(x=>x[0])).size,1707);
 for(const [path,marker] of paths){
  const response=worker.fetch(new Request(origin+path));assert.equal(response.status,200,path);
  assert.equal(response.headers.get("X-Robots-Tag"),"noindex, nofollow",path);assert.match(response.headers.get("Content-Type"),/^text\/html/,path);
  const html=await response.text();assert.ok(html.includes("Cineorder.Top"),path);if(marker)assert.ok(html.includes(marker),path);
 }
 const h=worker.fetch(new Request(origin+"/health"));assert.deepEqual(await h.json(),{status:"ok",environment:"staging"});
 const head=worker.fetch(new Request(origin+"/catalogue-coverage",{method:"HEAD"}));assert.equal(head.status,200);assert.equal(await head.text(),"");
 assert.equal(worker.fetch(new Request(origin+"/catalogue-coverage",{method:"POST"})).status,405);
 assert.equal(worker.fetch(new Request(origin+"/episode/nonexistent-episode")).status,404);
});
