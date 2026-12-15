import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceRecordIndex,sourceRecordSelection,sourceDirectory} from '../src/source-directory.js';
import {renderRoute,titles} from '../src/site.js';
import {details,episodes,episodeFacts} from '../src/editorial.js';
import worker from '../src/worker.js';
const index=sourceRecordIndex(titles,details,episodes,episodeFacts);
test('R325 exact record scope and literal case-insensitive title search intersect with existing reference filters',()=>{
 const sample=index.find(x=>x.format==='episode'&&x.sources.length),q=sample.label.slice(0,12).toUpperCase();
 const match=sourceRecordSelection(index,{record:sample.id,type:'episode',q});
 assert.equal(match.recordCount,1);assert.equal(match.visible[0].id,sample.id);assert.equal(match.referenceCount,new Set(sample.sources.map(x=>x.url)).size);
 assert.equal(sourceRecordSelection(index,{record:sample.id,type:'title'}).recordCount,0);
 assert.equal(sourceRecordSelection(index,{record:'not-listed-12345'}).recordCount,0);
 assert.equal(sourceRecordSelection(index,{record:'<script>'}).recordCount,0);
 assert.equal(sourceRecordSelection(index,{q:'not-a-listed-title-123456789'}).recordCount,0);
 assert.equal(sourceRecordSelection(index,{record:sample.id,host:sample.sources[0].host}).visible[0].sources.every(x=>x.host===sample.sources[0].host),true);
 const html=sourceDirectory(index,{record:sample.id,type:'episode',q});assert.match(html,/Exact record scope active/);assert.match(html,/name="record"/);assert.match(html,/name="q"/);assert.ok(html.includes('value="'+sample.id+'"'));
 assert.doesNotMatch(sourceDirectory(index,{record:'<script>'}),/<script>|&lt;script&gt;/);
 assert.match(sourceDirectory(index,{q:'<img>'}),/value="&lt;img&gt;"/);
 const broad=sourceRecordSelection(index,{q:'Star Wars'});assert.ok(broad.pages>1);assert.match(sourceDirectory(index,{q:'Star Wars'}),/q=Star\+Wars&amp;page=2/);
});
test('R325 every title and episode evidence panel links to its own exact reference directory scope',()=>{
 const records=[...titles.map(({e})=>({id:e.id,kind:'title'})),...episodes.map(ep=>({id:ep.id,kind:'episode'}))];
 const ids=new Set(index.map(r=>r.id));
 for(const r of records){const html=renderRoute('/'+r.kind+'/'+r.id).html;assert.ok(html.includes('href="/source-directory?record='+r.id+'&amp;type='+r.kind+'"'),r.id);const selection=sourceRecordSelection(index,{record:r.id,type:r.kind});assert.equal(selection.recordCount,ids.has(r.id)?1:0,r.id);}
});
test('R325 exact directory queries retain preview protections and duplicate scalar rejection',async()=>{
 const res=await worker.fetch(new Request('https://staging.invalid/source-directory?record=star-wars-1&type=title'));const html=await res.text();
 assert.equal(res.status,200);assert.equal(res.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(res.headers.get('Cache-Control'),'no-store');assert.match(html,/1 matching catalogue records/);assert.match(html,/href="\/title\/star-wars-1"/);assert.doesNotMatch(html,/rel="canonical"|application\/ld\+json/);
 const ambiguous=await worker.fetch(new Request('https://staging.invalid/source-directory?record=star-wars-1&%72ecord=star-wars-2'));assert.equal(ambiguous.status,400);assert.equal(ambiguous.headers.get('X-Robots-Tag'),'noindex, nofollow');
});
