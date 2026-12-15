import test from 'node:test';
import assert from 'node:assert/strict';
import {searchCatalogue,searchOptions,searchCandidateCount} from '../src/search.js';
import {searchBookmarkModel} from '../src/search-bookmarks.js';
import {renderRoute,titles} from '../src/site.js';
import {details} from '../src/editorial.js';
import worker from '../src/worker.js';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
test('R331 exact language labels filter existing title records without episode or universe inference',()=>{
 const all=searchCatalogue('');assert.ok(searchOptions.languages.length>10);
 for(const language of searchOptions.languages){const expected=all.filter(r=>r.type!=='episode'&&r.type!=='universe'&&details[r.id]?.language===language),found=searchCatalogue('',{language});assert.deepEqual(found,expected);assert.equal(searchCandidateCount({language}),expected.length);assert.ok(expected.length);assert.equal(searchCatalogue('',{language,type:'episode'}).length,0);assert.deepEqual(searchCatalogue('',{language,universe:'star-wars'}),expected.filter(r=>r.universe==='star-wars'));}
});
test('R331 genre and original language references navigate to exact recorded matches from title pages',()=>{
 let count=0;for(const {e} of titles){const d=details[e.id]||{},h=renderRoute('/title/'+e.id).html;
 for(const [key,label] of [...(d.genres||[]).map(v=>['genre',v]),...(d.language?[['language',d.language]]:[])]){const href='/search?'+key+'='+encodeURIComponent(label);assert.ok(h.includes('<a href="'+esc(href)+'">'+esc(label)+'</a>'),e.id+' '+key);assert.ok(searchCatalogue('',{[key]:label}).some(r=>r.id===e.id));count++;}}
 assert.ok(count>100);
});
test('R331 language scope survives form, pagination and private saved search, with duplicate-query protection',async()=>{
 const language=searchOptions.languages.find(v=>searchCatalogue('',{language:v}).length>30),longest=[...searchOptions.languages].sort((a,b)=>b.length-a.length)[0];assert.ok(language);const query='/search?language='+encodeURIComponent(language),res=await worker.fetch(new Request('https://staging.invalid'+query)),h=await res.text();assert.equal(res.status,200);assert.equal(res.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(res.headers.get('Cache-Control'),'no-store');assert.ok(h.includes('name="language"'));assert.ok(h.includes('value="'+esc(language)+'" selected'));assert.ok(h.includes('language='+encodeURIComponent(language)+'&amp;page=2'));assert.ok(h.includes('name="language" value="'+esc(language)+'"'));assert.match(h,/not dubbed audio availability/);
 const model=searchBookmarkModel(),old=JSON.stringify({version:1,items:[{q:'Star Wars'}]});assert.deepEqual(model.decode(old),[{q:'Star Wars'}]);assert.deepEqual(model.decode(model.encode([{language:longest}])),[{language:longest}]);assert.equal(new URL(model.href({language:longest}),'https://staging.invalid').searchParams.get('language'),longest);assert.throws(()=>model.validate({q:'x'.repeat(121)}),/Invalid/);assert.throws(()=>model.validate({language:'x'.repeat(161)}),/Invalid/);
 assert.equal((await worker.fetch(new Request('https://staging.invalid'+query+'&%6canguage=x'))).status,400);
});
