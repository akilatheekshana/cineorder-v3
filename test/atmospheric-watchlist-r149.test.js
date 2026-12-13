import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRoute,local} from '../src/site.js';
test('R149 compact all-universe progress retains every guide and exact tracking identities',()=>{
 const html=renderRoute('/watchlist').html;
 const section=html.split('<details class="lux-all-progress">')[1]?.split('</details>')[0];
 assert.ok(section);assert.match(section,/<ul class="results" role="list">/);assert.doesNotMatch(section,/<svg\b/);
 for(const g of local){
  assert.ok(section.includes('href="/guides/'+g.id+'.html"'),g.id);
  assert.ok(section.includes('data-guide-summary="'+g.id+'" data-title-ids="'+g.entries.map(e=>e.id).join(',')+'"'),g.id);
 }
 assert.equal([...section.matchAll(/data-guide-summary="/g)].length,local.length);
});
