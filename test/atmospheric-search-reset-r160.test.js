import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
async function search(params){
 const r=await worker.fetch(new Request('https://audit.invalid/search'+(params?'?'+new URLSearchParams(params):'')));
 assert.equal(r.status,200);return r.text();
}
test('R160 reset removes filters and pagination but preserves entered search',async()=>{
 const html=await search({q:'James Cameron',type:'film',year:'2022',page:'2'});
 assert.match(html,/href="\/search\?q=James%20Cameron">Clear filters<\/a>/);
 assert.match(html,/href="\/search">Clear search<\/a>/);
 assert.match(await search({type:'episode'}),/href="\/search">Clear filters<\/a>/);
 assert.doesNotMatch(await search({q:'Avatar'}),/>Clear filters<\/a>/);
 assert.doesNotMatch(await search(),/>Clear (search|filters)<\/a>/);
});
test('R160 query encoding retains literal hostile and non-ASCII input without markup injection',async()=>{
 const q='映画 & <script>"';
 const html=await search({q,type:'film'});
 const m=html.match(/href="([^"]+)">Clear filters<\/a>/);
 assert.ok(m);const url=new URL(m[1],'https://audit.invalid');
 assert.equal(url.pathname,'/search');assert.deepEqual([...url.searchParams],[['q',q]]);
 assert.doesNotMatch(html,/<script>"/);
});
test('R163 Unicode boundary remains safe for filter reset and search pagination',async()=>{
 const q='a'.repeat(119)+'😀',html=await search({q:q+'overflow',type:'film'});
 const m=html.match(/href="([^"]+)">Clear filters<\/a>/);
 assert.ok(m);assert.equal(new URL(m[1],'https://audit.invalid').searchParams.get('q'),q);
 assert.match(html,/😀/);assert.doesNotMatch(html,/overflow/);
});
