import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRoute,local} from '../src/site.js';
import {orderRows} from '../src/watch-orders.js';
import worker from '../src/worker.js';
const navs=html=>[...html.matchAll(/<nav class="episode-nav" aria-label="Viewing route: ([^"]+)">([\s\S]*?)<\/nav>/g)];
const hrefs=html=>[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
test('R309 title route navigation follows existing branch memberships or distinct story sequence for every local title',()=>{
 let count=0;
 for(const g of local)for(const e of g.entries){
  const path='/title/'+e.id,html=renderRoute(path).html,actual=navs(html);
  const modes=g.routes?.length?g.routes.map(r=>r.mode):g.chron.some((n,i)=>n!==i)?['chronological']:[];
  const expected=modes.flatMap(mode=>{const rows=orderRows(g,mode),i=rows.findIndex(r=>r.id===e.id);if(i<0)return [];return [[...(i?[rows[i-1].href]:[]),'/watch-orders/'+g.id+'?mode='+mode,...(i+1<rows.length?[rows[i+1].href]:[])]];});
  assert.deepEqual(actual.map(m=>hrefs(m[2])),expected,path);assert.equal(navs(renderRoute(path+'/').html).map(m=>m[0]).join(''),actual.map(m=>m[0]).join(''),path);
  if(expected.length){count++;assert.match(html,/not a certification of shared canon or exact story chronology/);}
  for(const m of actual)assert.ok(!hrefs(m[2]).includes(path));
 }
 assert.ok(count>100);
});
test('R309 shared branch titles show each branch separately, and standalone adaptations never link to another branch',()=>{
 const g=local.find(g=>g.id==='terminator'),shared=g.entries.find(e=>g.routes.filter(r=>r.ids.includes(e.id)).length>1);
 assert.ok(shared);assert.ok(navs(renderRoute('/title/'+shared.id).html).length>1);
 const singleton=g.routes.find(r=>r.ids.length===1);const html=renderRoute('/title/'+singleton.ids[0]).html,nav=navs(html);
 assert.equal(nav.length,1);assert.deepEqual(hrefs(nav[0][2]),['/watch-orders/terminator?mode='+singleton.mode]);assert.match(nav[0][2],/Start of route/);assert.match(nav[0][2],/End of route/);
 for(const path of ['/episode/star-wars-obi-ep1','/data-vault','/title/unknown-id'])assert.equal(navs(renderRoute(path).html).length,0);
});
test('R309 preview still rejects indexing and publication metadata',async()=>{
 const r=await worker.fetch(new Request('https://staging.invalid/title/star-wars-1'));
 assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(r.headers.get('Cross-Origin-Resource-Policy'),'same-origin');assert.doesNotMatch(await r.text(),/rel="canonical"|application\/ld\+json/);
});
