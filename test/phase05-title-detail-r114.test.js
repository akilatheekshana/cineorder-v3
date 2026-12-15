import test from "node:test";
import assert from "node:assert/strict";
import {sequenceNeighbours,nearbyTitles,castNames} from "../src/title-detail-ux.js";
import {creditLabelHref} from "../src/credit-directory.js";
import {local,titles,renderRoute} from "../src/site.js";
import {details,episodes,episodesFor,episodeFacts} from "../src/editorial.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import css from "../src/foundation-css.js";
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const closedOverview=(html,summary)=>{
 if(!summary)return;
 const m=html.match(/<details class="spoiler-panel" id="story-overview">([\s\S]*?)<\/details>/);
 assert.ok(m,"default closed native disclosure");assert.match(m[1],/<summary>Story overview — reveal possible spoilers<\/summary>/);
 assert.ok(m[1].includes(esc(summary)));
};
test("R114 every title preserves metadata, has selected cast and spoiler disclosure, and navigates only catalogue neighbours",()=>{
 let count=0;
 for(const {g,e} of titles){
  const r=renderRoute("/title/"+e.id),d=details[e.id],h=r.html;
  assert.equal(r.status,200);assert.match(h,/aria-label="On this page"/);
  assert.ok(h.includes('data-watch="'+e.id+'"'));assert.equal((h.match(/data-watch=/g)||[]).length,1);
  closedOverview(h,d?.summary);
  if(castNames(d?.cast).length){assert.match(h,/class="cast-list"/);for(const name of castNames(d.cast))assert.ok(h.includes('<li><a href="'+esc(creditLabelHref('cast',name))+'">'+esc(name)+'</a></li>'));}
  assert.ok(h.includes('id="related-navigation"'));assert.ok(h.includes("not a verified story chronology"));
  const related=h.slice(h.indexOf('<section class="detail-section" id="related-navigation"'));
  for(const t of nearbyTitles(g,e.id))assert.ok(related.includes('/title/'+t.id+'"'));
  const eps=episodesFor(e.id);assert.equal((h.match(/data-episode-watch=/g)||[]).length,eps.length);
  if(eps.length)assert.ok(h.includes('id="episode-browser"'));
  count++;
 }
 assert.equal(count,328);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
test("R114 all episodes have closed spoiler disclosure and bounded previous/next navigation without whole-title tracking",()=>{
 for(const ep of episodes){
  const r=renderRoute("/episode/"+ep.id),h=r.html,n=sequenceNeighbours(episodesFor(ep.parentId),ep.id);
  assert.equal(r.status,200);closedOverview(h,episodeFacts[ep.id]?.summary);
  assert.equal((h.match(/data-episode-watch=/g)||[]).length,1);assert.ok(h.includes('data-episode-watch="'+ep.id+'"'));assert.doesNotMatch(h,/data-watch=/);
  assert.ok(h.includes('/title/'+ep.parentId+'#episode-browser"'));
  const nav=h.match(/<nav class="episode-nav" aria-label="Episode navigation">([\s\S]*?)<\/nav>/)[1];
  if(n.previous)assert.ok(nav.includes('/episode/'+n.previous.id+'"'));else assert.match(nav,/Start of season/);
  if(n.next)assert.ok(nav.includes('/episode/'+n.next.id+'"'));else assert.match(nav,/End of listed season/);
  const targets=[...nav.matchAll(/href="\/episode\/([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(targets,[n.previous?.id,n.next?.id].filter(Boolean));
 }
 assert.equal(episodes.length,910);
 assert.match(css,/\.spoiler-panel>summary/);assert.match(css,/min-height:44px/);assert.match(css,/forced-colors:active/);
});
test("R114 sequence navigation is bounded and cast helpers do not mutate source data",()=>{
 const rows=[{id:"a"},{id:"b"},{id:"c"}];assert.deepEqual(sequenceNeighbours(rows,"a"),{previous:null,next:rows[1],index:0,total:3});assert.deepEqual(sequenceNeighbours(rows,"c"),{previous:rows[1],next:null,index:2,total:3});assert.deepEqual(nearbyTitles({entries:rows},"missing"),[]);assert.deepEqual(nearbyTitles({entries:rows},"b"),[rows[0],rows[2]]);assert.deepEqual(castNames(["A","",null,"B"]),["A","B"]);
 assert.equal(rows.length,3);
});
