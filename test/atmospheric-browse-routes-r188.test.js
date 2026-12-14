import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
const get=async p=>{const r=await worker.fetch(new Request('https://fixture.invalid'+p));assert.equal(r.status,200);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');return r.text();};
test('sorted search carries sort through pagination and preserves preview noindex',async()=>{const s=await get('/search?type=episode&sort=name&page=2');assert.match(s,/name="sort"/);assert.match(s,/sort=name&amp;page=3/);assert.match(s,/name="description"/);});
test('watchlist includes labelled local controls and result count',async()=>{const w=await get('/watchlist');for(const id of ['tracking-query','tracking-universe','tracking-sort','tracking-clear','tracking-count'])assert.ok(w.includes('id="'+id+'"'));});
test('generated browser script includes the same helper and parses',async()=>{const script=await get('/assets/foundation.js');assert.ok(script.includes('function filterTrackedTitles'));assert.ok(!script.includes('__TRACKED_FILTER__'));new Function(script);});
