import test from 'node:test';
import assert from 'node:assert/strict';
import {guideTitleFilters,guideTitleType,guideTitleRows,guideBrowseHref,renderGuideTitleBrowser,releaseUniverse,releaseFilterRows,releaseRadarHref,renderReleaseNavigation} from '../src/discovery-controls.js';
const guide={id:'fixture',name:'Fixture'};
const entries=Object.freeze([Object.freeze({id:'f1',title:'Café Story',kind:'Film'}),Object.freeze({id:'s1',title:'Café Story Season 1',kind:'TV season'}),Object.freeze({id:'f2',title:'Story Again',kind:'Animated film'}),Object.freeze({id:'c1',title:'Story Short',kind:'Short'}),Object.freeze({id:'a1',title:'Story Cut',kind:'Alternate cut'})]);
const records=Object.freeze([Object.freeze({id:'a',guide:'fixture',state:'announced'}),Object.freeze({id:'b',guide:'elsewhere',state:'date-passed'}),Object.freeze({id:'c',guide:'fixture',state:'recheck-needed'})]);
const render=(input,order='release',view='list')=>renderGuideTitleBrowser(guide,entries,order,view,input,(_g,e,i)=>`<li value="${i+1}" data-id="${e.id}"></li>`);
test('title search supports case, accents, multiple words and combined type',()=>{
 assert.deepEqual(guideTitleRows(entries,{q:'  STORY cafe  ',type:'film'}).map(x=>[x.entry.id,x.index]),[['f1',0]]);
 assert.deepEqual(guideTitleRows(entries,{q:'story',type:'season'}).map(x=>x.entry.id),['s1']);
 assert.equal(guideTitleRows(entries,{q:'absent'}).length,0);
});
test('kind classification distinguishes seasons, animated films, shorts and alternate cuts',()=>{
 assert.deepEqual(entries.map(guideTitleType),['film','season','film','short','alternate']);assert.equal(guideTitleType({kind:'Special'}),'other');
});
test('filter input bounded, malformed Unicode repaired, invalid types cleared',()=>{
 assert.equal(Array.from(guideTitleFilters({q:'😀'.repeat(121)}).q).length,120);
 assert.equal(guideTitleFilters({q:'\ud800',type:'bad'}).q,'\ufffd');assert.equal(guideTitleFilters({type:'bad'}).type,'');
 assert.doesNotThrow(()=>guideBrowseHref('fixture','release','list',{q:'\ud800'}));
});
test('order and layout links preserve active filters while unfiltered links stay compatible',()=>{
 assert.equal(guideBrowseHref('fixture','release','grid'),'/guides/fixture.html?order=release&view=grid');
 const u=new URL(guideBrowseHref('fixture','chronological','grid',{q:'Café & Story',type:'film'}),'https://fixture.invalid');
 assert.equal(u.searchParams.get('q'),'Café & Story');assert.equal(u.searchParams.get('type'),'film');assert.equal(u.searchParams.get('order'),'chronological');
});
test('guide HTML uses original sequence positions and a recoverable empty state',()=>{
 const html=render({type:'film'});assert.match(html,/2 of 5 entries/);assert.match(html,/value="1" data-id="f1"/);assert.match(html,/value="3" data-id="f2"/);assert.doesNotMatch(html,/data-id="s1"/);
 assert.match(html,/name="order" value="release"/);assert.match(html,/view=grid&amp;type=film#title-browser/);assert.match(html,/Clear title filters/);
 assert.match(render({q:'nothing'}),/No titles match these filters/);assert.match(render({}),/5 entries/);assert.doesNotMatch(render({}),/Clear title filters/);
});
test('title form escapes query and preserves chronological and grid preferences',()=>{
 const html=render({q:'<script>" &',type:'film'},'chronological','grid');assert.match(html,/value="&lt;script&gt;&quot; &amp;"/);assert.doesNotMatch(html,/<script>/);assert.match(html,/name="order" value="chronological"/);assert.match(html,/name="view" value="grid"/);
});
test('release universe filter does not change editorial record identity or status',()=>{
 assert.deepEqual(releaseFilterRows(records,'fixture',records),[records[0],records[2]]);assert.deepEqual(releaseFilterRows(records,'bad',records),records);assert.notEqual(releaseFilterRows(records,'bad',records),records);assert.equal(releaseUniverse('bad',records),'');
 assert.deepEqual(releaseFilterRows([records[1]],'fixture',records),[]);
});
test('release navigation retains status and universe and escapes guide names',()=>{
 const html=renderReleaseNavigation('recheck','fixture',records,[{id:'fixture',name:'<Fixture>'},{id:'elsewhere',name:'Elsewhere'}]);
 assert.match(html,/view=passed&amp;universe=fixture/);assert.match(html,/view=recheck&amp;universe=fixture" aria-current="page"/);assert.match(html,/name="view" value="recheck"/);assert.match(html,/value="fixture" selected>&lt;Fixture&gt;/);assert.match(html,/href="\/release-radar\?view=recheck">Clear universe filter/);
 assert.equal(releaseRadarHref('upcoming'),'/release-radar');assert.equal(releaseRadarHref('upcoming','fixture'),'/release-radar?universe=fixture');
 assert.doesNotMatch(renderReleaseNavigation('all','bad',records,[]),/Clear universe filter/);
});
