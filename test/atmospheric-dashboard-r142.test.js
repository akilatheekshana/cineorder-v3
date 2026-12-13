import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {renderRoute} from '../src/site.js';
import {dashboardClient} from '../src/luxury-dashboard.js';
import client from '../src/foundation-client.js';
import css from '../src/foundation-css.js';
class Element{constructor(){this.children=[];this.textContent='';this.hidden=true;this.attributes={};}replaceChildren(){this.children=[];}append(...nodes){this.children.push(...nodes);}setAttribute(k,v){this.attributes[k]=v;}}
test('R142 personal dashboard retains existing tracking UI and adds responsive accessible metrics',()=>{
 const html=renderRoute('/watchlist').html;
 for(const id of ['lux-dash-overview','lux-dash-titles','lux-dash-episodes','lux-dash-time','lux-dash-saved','lux-dash-guides','personal-summary','runtime-summary','tracking-filter','continue-list','personal-list','recent-list'])assert.equal(html.split('id="'+id+'"').length,2,id);
 assert.match(html,/id="lux-dash-overview" hidden/);assert.match(css,/\.lux-dash-metrics/);assert.match(css,/max-width:350px/);new vm.Script(client);
 assert.match(client,/paintLuxuryDashboard\(rows,state,t,statusOf,minutes\)/);
});
test('R142 dashboard counts only real local records, preserves unknown imported IDs, and clears unavailable metrics',()=>{
 const ids=['#lux-dash-overview','#lux-dash-guides','#lux-dash-titles','#lux-dash-episodes','#lux-dash-time','#lux-dash-saved'];const nodes=new Map(ids.map(k=>[k,new Element()]));const $=k=>nodes.get(k)||null;
 const paint=vm.runInNewContext(dashboardClient+'\npaintLuxuryDashboard;',{ $,document:{createElement:()=>new Element()} });
 const rows=[{id:'avatar-1',guide:'avatar',universe:'Avatar',episodes:[]},{id:'avatar-2',guide:'avatar',universe:'Avatar',episodes:[]},{id:'sw-1',guide:'star-wars',universe:'Star Wars',episodes:[{id:'ep1'},{id:'ep2'}]}];
 const snapshot={saved:['avatar','unknown-guide'],watched:['avatar-1','unknown-title'],orders:{}},tracking={episodes:['ep1','unknown-ep']},before=JSON.stringify({snapshot,tracking});
 paint(rows,snapshot,tracking,r=>r.id==='avatar-1'?'completed':r.id==='sw-1'?'watching':'',162);
 assert.deepEqual(ids.slice(2).map(id=>$(id).textContent),['1 / 3','1 / 2','2h 42m','1']);
 const items=$('#lux-dash-guides').children;assert.equal(items.length,2);assert.equal(items[0].children[0].textContent,'Avatar');assert.equal(items[0].children[2].value,1);assert.equal(items[0].children[2].max,2);assert.equal(items[1].children[2].attributes['aria-label'],'Star Wars completion');assert.equal(JSON.stringify({snapshot,tracking}),before);
 paint(rows,null,tracking,null,null);assert.deepEqual(ids.slice(2).map(id=>$(id).textContent),['—','—','—','—']);assert.match($('#lux-dash-guides').children[0].textContent,/unavailable/);
 paint(rows,{saved:[]},{episodes:[]},()=>'',0);assert.match($('#lux-dash-guides').children[0].textContent,/Save a universe/);assert.equal($('#lux-dash-titles').textContent,'0 / 3');
});
