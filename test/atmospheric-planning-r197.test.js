import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {guideTitleRows,guideTitleFilters,guideBrowseHref} from '../src/discovery-controls.js';
import {personalInsights,insightsClient} from '../src/personal-insights.js';
import {scheduleDistance} from '../src/release-planner.js';
import {releaseAnnouncements} from '../src/release-radar.js';
import {renderRoute,local,titles} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import worker from '../src/worker.js';
import client from '../src/foundation-client.js';
const date='2026-12-14';
const fixture=[{id:'a',title:'Café',kind:'Film',year:2000},{id:'b',title:'Other',kind:'Film',year:2001},{id:'c',title:'Café 2',kind:'Film',year:2001}];
test('R197 guide filters compose by year without renumbering or mutating original sequence',()=>{
 const before=JSON.stringify(fixture);assert.deepEqual(guideTitleRows(fixture,{year:'2001',q:'cafe',type:'film'}).map(r=>[r.entry.id,r.index]),[['c',2]]);assert.equal(guideTitleRows(fixture,{year:'1999'}).length,0);assert.equal(guideTitleFilters({year:'<img>'}).year,'');assert.match(guideBrowseHref('test','chronological','grid',{year:'2001',type:'film'}),/order=chronological&view=grid&type=film&year=2001$/);assert.equal(JSON.stringify(fixture),before);
});
test('R197 real guide year filtering preserves URL dimensions, noindex and route-owned description',async()=>{
 const url='https://staging.invalid/guides/star-wars.html?order=release&view=grid&year=1977&type=film';const r=await worker.fetch(new Request(url));assert.equal(r.status,200);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');const h=await r.text();assert.match(h,/name="year"/);assert.match(h,/value="1977" selected/);assert.match(h,/year=1977#title-browser/);assert.match(h,/year and title-type filters/);assert.match(renderRoute('/guides/star-wars.html',{year:'1900'}).html,/No titles match these filters/);
});
const rows=[{id:'s1',guide:'g',label:'Season 1',kind:'Season',episodes:[{id:'a',label:'Episode 1'},{id:'b',label:'Episode 2'},{id:'c',label:'Episode 3'}],status:'watching'},{id:'s2',guide:'g',label:'Season 2',kind:'Season',episodes:[{id:'d'}],status:'paused'},{id:'s3',guide:'g',label:'Season 3',kind:'Season',episodes:[{id:'e'}],status:'watching'},{id:'s4',guide:'g',label:'Season 4',kind:'Season',episodes:[{id:'f',label:'Episode 1'}],status:'watching'}];const snap={saved:[]},track={episodes:['a','c','e'],activity:{s4:'2026-12-13',s1:'2026-12-12'}};const status=r=>r.status;
test('R197 next episode suggestions are local, bounded, and exclude paused and completed seasons',()=>{const before=JSON.stringify([rows,snap,track]);const result=personalInsights(rows,snap,track,status,date);assert.deepEqual(result.nextEpisodes.map(x=>[x.row.id,x.episode.id]),[['s4','f'],['s1','b']]);assert.equal(JSON.stringify([rows,snap,track]),before);});
test('R197 next episode UI uses text nodes and clears on unavailable storage',()=>{
 class E{constructor(){this.children=[];this.textContent='';this.value='120';}replaceChildren(){this.children=[];}append(...x){this.children.push(...x);}setAttribute(){}}
 const ids=['#insight-milestones','#insight-days','#insight-planned','#insight-budget','#insight-next-episodes'],nodes=new Map(ids.map(k=>[k,new E()]));const paint=vm.runInNewContext(insightsClient+'\npaintPersonalInsights',{$:k=>nodes.get(k),document:{createElement:()=>new E()}});paint(rows,snap,track,status);assert.equal(nodes.get(ids[4]).children[1].children[0].href,'/episode/b');paint(rows,null,track,null);assert.equal(nodes.get(ids[4]).children[0].textContent,'Local progress unavailable.');assert.match(renderRoute('/watchlist').html,/id="insight-next-episodes"/);new vm.Script(client);
});
test('R197 countdowns respect freshness, UTC calendar days and announced month precision',()=>{const [first]=releaseAnnouncements,month={...releaseAnnouncements.find(r=>r.id==='radar-shrek-five'),date:'2027-06',precision:'month',checked:'2026-12-12'};assert.equal(scheduleDistance(first,date),'4 UTC days until announced date');assert.equal(scheduleDistance(first,'2026-12-18'),'Announced date is today (UTC)');assert.equal(scheduleDistance(first,'2026-12-19'),'');assert.equal(scheduleDistance(month,'2027-01-11'),'');assert.equal(scheduleDistance({...month,checked:'2027-06-01'},'2027-06-02'),'Within announced month');assert.equal(scheduleDistance(first,'bad'),'');assert.equal(scheduleDistance(first,'2026-12-11'),'');});
test('R197 DreamWorks expansion is limited to research-only title/year references',()=>{const p=JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R197-DREAMWORKS-CANDIDATES.json',import.meta.url)));assert.equal(p.publicationAuthorized,false);assert.equal(p.commercialClearance,false);assert.equal(p.scopeApproved,false);assert.equal(p.groups.length,2);assert.equal(p.groups.flatMap(g=>g.titles).length,7);assert.match(p.sourceEvidence,/JS shell/);assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(releaseAnnouncements.length,6);});
