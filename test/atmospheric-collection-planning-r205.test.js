import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {personalInsights,insightsClient} from '../src/personal-insights.js';
import {renderRoute} from '../src/site.js';
import progress from '../src/progress-source.js';
import client from '../src/foundation-client.js';
const P=vm.runInNewContext(progress),today='2026-12-14',tracking={episodes:[],activity:{}};
const row=(id,guide,kind='Film',status='planned',runtime=100,episodes=[])=>({id,guide,universe:guide,label:id,kind,status,runtime,episodes});
const rows=[row('a','alpha'),row('b','alpha'),row('c','beta'),row('s','alpha','Season','watching',0,[{id:'ep',runtime:40}]),row('done','alpha','Film','completed')];
const status=r=>r.status,snapshot={saved:[]};
test('R205 private collection scope intersects universe scope for plans and workload, not global milestones',()=>{
 const before=JSON.stringify([rows,snapshot,tracking]),all=personalInsights(rows,snapshot,tracking,status,today,240),r=personalInsights(rows,snapshot,tracking,status,today,240,'alpha',['a','s','c','missing']);
 assert.deepEqual(r.planned.map(x=>x.id),['a']);assert.deepEqual(r.pairs,[]);assert.deepEqual(r.sessions.map(x=>x.row.id),['s']);assert.deepEqual(r.nextEpisodes.map(x=>x.row.id),['s']);assert.equal(r.workload.titles,2);assert.equal(r.workload.knownMinutes,140);assert.deepEqual(r.marks,all.marks);assert.deepEqual(r.days,all.days);assert.equal(personalInsights(rows,snapshot,tracking,status,today,240,'',[]).workload.titles,0);assert.equal(JSON.stringify([rows,snapshot,tracking]),before);
});
test('R205 local UI reads validated collection model, preserves selection and excludes unavailable IDs',()=>{
 class E{constructor(){this.children=[];this.textContent='';this.value='';}replaceChildren(){this.children=[];}append(...v){this.children.push(...v);}setAttribute(){}}
 const ids=['#insight-milestones','#insight-days','#insight-planned','#insight-budget','#insight-guide','#insight-collection','#insight-collection-note','#insight-workload'];const nodes=new Map(ids.map(k=>[k,new E()]));nodes.get(ids[3]).value='240';nodes.get(ids[4]).value='alpha';nodes.get(ids[5]).value='one';
 const model=P.collectionChange(P.collectionChange(P.collectionChange(P.empty(),'one','create','<private>'),'one','add','a'),'one','add','missing');const collections=P.collections(model).items,paint=vm.runInNewContext(insightsClient+'\npaintPersonalInsights',{$:k=>nodes.get(k),document:{createElement:()=>new E(),createTextNode:s=>s}});
 paint(rows,model,tracking,status,collections);assert.equal(nodes.get(ids[5]).value,'one');assert.equal(nodes.get(ids[5]).children[1].textContent,'<private>');assert.match(nodes.get(ids[6]).textContent,/1 known collection entries · 1 unavailable/);assert.equal(nodes.get(ids[2]).children.length,1);assert.equal(nodes.get(ids[2]).children[0].children[0].href,'/title/a');assert.equal(nodes.get(ids[7]).children[0].children[0].textContent,'1');
 paint(rows,model,tracking,status,{});assert.equal(nodes.get(ids[5]).value,'');assert.equal(nodes.get(ids[5]).disabled,true);assert.match(nodes.get(ids[6]).textContent,/selection cleared/);paint(rows,null,tracking,null);assert.equal(nodes.get(ids[5]).disabled,true);assert.match(nodes.get(ids[6]).textContent,/unavailable/);
});
test('R205 watchlist markup and generated client preserve local-only operation and staging indexing controls',()=>{
 const h=renderRoute('/watchlist').html;assert.match(h,/id="insight-collection" disabled/);assert.match(h,/id="insight-collection-note" role="status"/);assert.match(h,/name="robots" content="noindex,nofollow"/);assert.match(client,/paintPersonalInsights\(rows,state,t,statusOf,P\.collections\(state\)\.items\)/);assert.match(client,/#insight-collection.*addEventListener/);new vm.Script(client);
});
