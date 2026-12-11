import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import {catalogueCoverage,local,titles,renderRoute} from "../src/site.js";
const root="/catalogue-coverage";
test("catalogue coverage counts populated facts without inventing missing metadata",()=>{
 const total=catalogueCoverage();
 assert.equal(total.titles.total,328);
 assert.deepEqual(total.episodes,{total:910,summary:870,runtime:820,date:830,source:910});
 assert.equal(local.length,39);
 for(const type of ["titles","episodes"]){
  for(const key of Object.keys(total[type])){
   assert.equal(local.reduce((sum,g)=>sum+catalogueCoverage(g)[type][key],0),total[type][key]);
   assert.ok(total[type][key]>=0&&total[type][key]<=total[type].total);
  }
 }
});
test("coverage dashboard links each local universe, title and episode drilldown",()=>{
 const home=renderRoute(root);
 assert.equal(home.status,200);
 assert.match(home.html,/Field presence only, not factual verification/);
 assert.match(home.html,/External Marvel destination excluded/);
 assert.match(home.html,/870 \/ 910 populated/);
 assert.match(renderRoute("/universes").html,/href="\/catalogue-coverage"/);
 for(const g of local){
  assert.ok(home.html.includes('href="'+root+'/'+g.id+'"'));
  const guide=renderRoute(root+"/"+g.id);
  assert.equal(guide.status,200);
  for(const e of g.entries){
   assert.ok(guide.html.includes('href="'+root+'/'+g.id+'/'+e.id+'"'));
   const detail=renderRoute(root+"/"+g.id+"/"+e.id);
   assert.equal(detail.status,200);
   assert.ok(detail.html.includes('href="/title/'+e.id+'"'));
  }
 }
 const ep=renderRoute(root+"/dc-extended-universe/dc-extended-universe-peace1");
 assert.equal(ep.status,200);
 assert.match(ep.html,/href="\/episode\/dc-extended-universe-peace1-ep8"/);
 assert.equal(titles.length,328);
});
test("coverage routes reject mismatched parents, external guides and writes; staging headers remain",()=>{
 for(const path of [root+"/marvel",root+"/not-a-guide",root+"/star-wars/avatar-2"])assert.equal(renderRoute(path).status,404);
 const noEpisodes=renderRoute(root+"/star-wars/star-wars-1");
 assert.match(noEpisodes.html,/Not applicable to this selection/);
 assert.doesNotMatch(noEpisodes.html,/NaN|Infinity/);
 const origin="https://cineorder-v3-staging.cineorder-top.workers.dev";
 const r=worker.fetch(new Request(origin+root));
 assert.equal(r.status,200);
 assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");
 assert.equal(worker.fetch(new Request(origin+root,{method:"POST"})).status,405);
});
