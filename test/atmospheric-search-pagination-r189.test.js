import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
const get=async q=>{const response=await worker.fetch(new Request('https://fixture.invalid/search?'+new URLSearchParams(q)));assert.equal(response.status,200);assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');return response.text();};
test('direct page jump retains filters and sort, and reports actual result range',async()=>{
 const s=await get({type:'episode',sort:'name',page:'2'});
 assert.match(s,/910 matches · Page 2 of 31 · Showing 31–60/);
 assert.match(s,/href="\/search\?type=episode&amp;sort=name&amp;page=1">First page/);
 assert.match(s,/href="\/search\?type=episode&amp;sort=name&amp;page=31">Last page/);
 assert.match(s,/class="search-page-jump" action="\/search" method="get"><input type="hidden" name="type" value="episode"><input type="hidden" name="sort" value="name">/);
 assert.match(s,/id="search-page-number" type="number" name="page" min="1" max="31" step="1" value="2" required/);
});
test('page bounds, single page and empty results are handled without impossible navigation',async()=>{
 const s=await get({type:'episode',page:'999'});assert.match(s,/Page 31 of 31 · Showing 901–910/);assert.doesNotMatch(s,/>Next page<|>Last page</);
 const first=await get({type:'episode',page:'-3'});assert.match(first,/Page 1 of 31 · Showing 1–30/);assert.doesNotMatch(first,/>First page<|>Previous page</);
 for(const q of [{q:'zzzzzzzzzzzz'},{q:'Harry Potter and the Sorcerer\'s Stone',type:'film'}])assert.doesNotMatch(await get(q),/id="search-page-number"/);
});
test('page controls retain bounded query and escaped attributes; preview protection unchanged',async()=>{
 const s=await get({q:'<script>" &',type:'episode',page:'2'});assert.doesNotMatch(s,/<script>"/);assert.match(s,/&lt;script&gt;&quot; &amp;/);
 const css=await (await worker.fetch(new Request('https://fixture.invalid/assets/foundation.css'))).text();assert.match(css,/\.search-page-jump input\{[^}]*min-height:44px/);
 const script=await (await worker.fetch(new Request('https://fixture.invalid/assets/foundation.js'))).text();assert.ok(script.includes("field.name!=='sort'||field.value!=='relevance'"));new Function(script);
});
