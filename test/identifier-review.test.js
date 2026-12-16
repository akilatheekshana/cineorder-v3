import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewIdentifiers} from '../scripts/identifier-review.js';
import {titles} from '../src/site.js';
import {details} from '../src/editorial.js';
import {commercialFieldReview} from '../scripts/commercial-field-review.js';
import {trailerExceptions} from '../src/trailer-exceptions.js';
test('all open identifier records match indexed title/year and secondary evidence without clearing holds',()=>{
 const rows=reviewIdentifiers();
 const pending=commercialFieldReview().fields.filter(x=>x.identifierCorroborationPending).map(x=>x.record);
 assert.equal(rows.length,10);assert.deepEqual(rows.map(x=>x.id).sort(),pending.sort());
 for(const r of rows){
  assert.equal(new URL(r.source).pathname,'/title/'+r.value+'/');
  assert.equal(r.independentApproval,false);assert.equal(r.commercialClearance,false);assert.equal(r.publicationAuthorized,false);
 }
 const missing=titles.map(t=>t.e.id).filter(id=>!details[id]?.trailerUrl);
 assert.equal(missing.length,6);assert.deepEqual(missing.sort(),Object.keys(trailerExceptions).sort());
});
test('identity drift, duplicate records, season substitution and title swaps require fresh review',()=>{
 const rows=titles.map(t=>t.e),id='star-wars-cw-film',film=rows.find(t=>t.id===id);
 for(const delta of [{title:'The Clone Wars TV'},{year:2009}])
  assert.throws(()=>reviewIdentifiers(rows.map(r=>r.id===id?{...r,...delta}:r)));
 assert.throws(()=>reviewIdentifiers([...rows,film]));
 for(const delta of [{imdbSeason:1},{imdbId:'tt0076759'}])
  assert.throws(()=>reviewIdentifiers(rows,{...details,[id]:{...details[id],...delta}}));
});
