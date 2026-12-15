import test from 'node:test';
import assert from 'node:assert/strict';
import {creditIndex,creditLabelHref,creditSelection,creditDirectory} from '../src/credit-directory.js';
import {titles,renderRoute} from '../src/site.js';
import {details} from '../src/editorial.js';
import {castNames} from '../src/title-detail-ux.js';
import worker from '../src/worker.js';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
test('R329 every recorded cast and director label links to exact matching role references',()=>{
 const index=creditIndex(titles,details),groups=new Map(index.map(g=>[g.role+'\0'+g.label,g]));let count=0;
 for(const {e} of titles){const d=details[e.id]||{},h=renderRoute('/title/'+e.id).html;
  for(const [role,value] of [...castNames(d.cast).map(v=>['cast',v]),['director',d.director]]){
   const href=creditLabelHref(role,value);if(!href)continue;
   assert.ok(h.includes('<a href="'+esc(href)+'">'+esc(value)+'</a>'),e.id+' '+role+' '+value);
   const query=Object.fromEntries(new URL(href,'https://staging.invalid').searchParams);const group=groups.get(query.role+'\0'+query.credit);assert.ok(group?.titles.some(t=>t.id===e.id));count++;
  }
 }
 assert.ok(count>100);assert.equal(creditLabelHref('actor','Name'),'');assert.equal(creditLabelHref('cast',' '),'');
});
test('R329 exact label links are role-specific and preserve exact scope through filter forms',()=>{
 const fixture=[{g:{id:'a',name:'A'},e:{id:'f1',title:'Film 1',year:2001,kind:'Film'}}],facts={f1:{cast:['Á Name'],director:'Á Name'}};
 const index=creditIndex(fixture,facts),url=creditLabelHref('director','  Á   Name '),query=Object.fromEntries(new URL(url,'https://staging.invalid').searchParams);
 assert.deepEqual(query,{role:'director',credit:'Á Name'});assert.equal(creditSelection(index,query).matches.length,1);
 const h=creditDirectory(index,query);assert.match(h,/name="credit" value="Á Name"/);assert.match(h,/Exact label filter: Á Name/);assert.match(h,/matching names do not prove|Matching names do not prove/);
 const broad=creditDirectory(index);assert.ok(broad.includes('role=cast&amp;credit=%C3%81+Name'));assert.ok(broad.includes('role=director&amp;credit=%C3%81+Name'));
});
test('R329 exact credit route retains preview restrictions and does not claim identity',async()=>{
 const index=creditIndex(titles,details),g=index.find(x=>x.role==='director');const r=await worker.fetch(new Request('https://staging.invalid'+creditLabelHref(g.role,g.label)));const h=await r.text();
 assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.match(h,/1 matching credit labels/);assert.match(h,/Matching names do not prove the same person/);assert.doesNotMatch(h,/rel="canonical"|application\/ld\+json/);
});
