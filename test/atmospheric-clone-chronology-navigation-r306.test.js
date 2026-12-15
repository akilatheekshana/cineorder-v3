import test from 'node:test';
import assert from 'node:assert/strict';
import {cloneChronology} from '../src/editorial.js';
import {renderRoute} from '../src/site.js';
import worker from '../src/worker.js';
const path=row=>(row.film?'/title/':'/episode/')+row.id;
const nav=html=>/<nav class="episode-nav" aria-label="Clone Wars chronological navigation">[\s\S]*?<\/nav>/.exec(html)?.[0];
const links=html=>[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
test('R306 all 134 chronological entries have exactly the existing sequence neighbours, including the film',()=>{
 assert.equal(cloneChronology.length,134);
 const before=JSON.stringify(cloneChronology);
 for(const [i,row] of cloneChronology.entries()){
  const page=renderRoute(path(row)),markup=nav(page.html),prev=cloneChronology[i-1],next=cloneChronology[i+1];
  assert.equal(page.status,200);assert.ok(markup,row.id);assert.deepEqual(links(markup),[...(prev?[path(prev)]:[]),'/guides/star-wars/clone-wars',...(next?[path(next)]:[])]);
  assert.match(page.html,new RegExp('Entry '+(i+1)+' of 134'));
  if(!prev)assert.match(markup,/Start of chronology/);if(!next)assert.match(markup,/End of chronology/);
  if(!row.film)assert.match(page.html,/aria-label="Episode navigation"/);
  assert.equal(nav(renderRoute(path(row)+'/').html),markup);
 }
 assert.equal(JSON.stringify(cloneChronology),before);
});
test('R306 chronology labels use season and episode numbers rather than episode names, and unrelated routes have no new panel',()=>{
 for(const row of cloneChronology){const markup=nav(renderRoute(path(row)).html);assert.doesNotMatch(markup,/undefined|data-watch|data-episode|<button|<form/);for(const label of [...markup.matchAll(/<strong>([^<]+)<\/strong>/g)].map(m=>m[1]))assert.match(label,/^(Season \d+ · Episode \d+|The Clone Wars theatrical film)$/);}
 for(const p of ['/title/star-wars-1','/title/star-wars-cw1','/episode/star-wars-obi-ep1','/missing-page','/data-vault'])assert.equal(nav(renderRoute(p).html),undefined);
});
test('R306 preview keeps noindex and same-origin protections and does not publish metadata',async()=>{
 const r=await worker.fetch(new Request('https://staging.invalid'+path(cloneChronology.find(x=>x.film))));const html=await r.text();assert.ok(nav(html));assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(r.headers.get('Cross-Origin-Resource-Policy'),'same-origin');assert.doesNotMatch(html,/rel="canonical"|application\/ld\+json/);
});
