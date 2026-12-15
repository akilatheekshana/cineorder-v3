import test from 'node:test';
import assert from 'node:assert/strict';
import {series,renderRoute} from '../src/site.js';
import worker from '../src/worker.js';
const nav=html=>/<nav class="episode-nav" aria-label="Listed season navigation">[\s\S]*?<\/nav>/.exec(html)?.[0];
const links=html=>[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
const groupPath=g=>'/series/'+g.id;
const seasonPath=s=>'/title/'+s.id;
const episodePath=e=>'/episode/'+e.id;
test('R312 all multi-season groups link only to adjacent recorded seasons and series directory',()=>{
 let count=0;
 for(const group of series)for(const [i,s] of group.seasons.entries()){
  const page=renderRoute(seasonPath(s)),markup=nav(page.html),prev=group.seasons[i-1],next=group.seasons[i+1];
  assert.equal(page.status,200);
  if(group.seasons.length===1){assert.equal(markup,undefined);continue;}
  count++;assert.ok(markup,s.id);assert.deepEqual(links(markup),[...(prev?[seasonPath(prev)]:[]),groupPath(group),...(next?[seasonPath(next)]:[])]);
  assert.equal(nav(renderRoute(seasonPath(s)+'/').html),markup);
  assert.match(page.html,/Recorded season groups only; gaps may remain/);
 }
 assert.ok(count>40);
});
test('R312 episode boundaries use adjacent season records and numbered-neutral endpoint labels without skipping empty seasons',()=>{
 let count=0;
 for(const group of series)for(const [i,s] of group.seasons.entries())for(const [j,ep] of s.episodes.entries()){
  const page=renderRoute(episodePath(ep)),markup=nav(page.html),prev=group.seasons[i-1],next=group.seasons[i+1],first=j===0,last=j===s.episodes.length-1;
  if(group.seasons.length===1||(!first&&!last)){assert.equal(markup,undefined);continue;}
  count++;assert.ok(markup,ep.id);const expected=[];
  if(first&&prev){expected.push(seasonPath(prev));if(prev.episodes.length)expected.push(episodePath(prev.episodes.at(-1)));else assert.match(markup,/No episode list populated/);}
  expected.push(groupPath(group));
  if(last&&next){expected.push(seasonPath(next));if(next.episodes.length)expected.push(episodePath(next.episodes[0]));else assert.match(markup,/No episode list populated/);}
  assert.deepEqual(links(markup),expected,ep.id);assert.match(page.html,/aria-label="Episode navigation"/);
 }
 assert.ok(count>40);
});
test('R312 unrelated and private pages have no season panel; preview protections remain',async()=>{
 for(const path of ['/title/star-wars-1','/data-vault','/missing-preview'])assert.equal(nav(renderRoute(path).html),undefined);
 const response=await worker.fetch(new Request('https://staging.invalid/title/star-wars-cw1'));assert.equal(response.status,200);assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(response.headers.get('Cache-Control'),'no-store');const html=await response.text();assert.ok(nav(html));assert.doesNotMatch(html,/rel="canonical"|application\/ld\+json/);
});
