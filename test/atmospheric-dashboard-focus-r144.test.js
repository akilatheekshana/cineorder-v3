import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {dashboardClient,dashboardMetrics} from '../src/luxury-dashboard.js';
function fixture(){
 const document={};
 class Element{
  constructor(tag='div'){this.tag=tag;this.children=[];this.attributes={};this.hidden=false;this.textContent='';this.parent=null;}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
  replaceChildren(){if(this.contains(document.activeElement))document.activeElement=document.body;for(const n of this.children)n.parent=null;this.children=[];}
  contains(n){return n===this||this.children.some(c=>c.contains(n));}
  setAttribute(k,v){this.attributes[k]=String(v);}
  getAttribute(k){return k==='href'?this.href??null:this.attributes[k]??null;}
  closest(selector){return selector==='#lux-dash-guides a'&&this.tag==='a'&&nodes.get('#lux-dash-guides').contains(this)?this:null;}
  focus(){document.activeElement=this;}
 }
 const nodes=new Map(['overview','guides','titles','episodes','time','saved','world-heading'].map(s=>['#lux-dash-'+s,new Element()]));
 document.body=new Element();document.documentElement=new Element();document.activeElement=document.body;document.createElement=tag=>new Element(tag);
 const $=key=>nodes.get(key)||null,paint=vm.runInNewContext(dashboardClient+'\npaintLuxuryDashboard;',{ $,document });
 const rows=[{id:'a',guide:'avatar',universe:'Avatar',episodes:[]},{id:'b',guide:'star-wars',universe:'Star Wars',episodes:[{id:'e1'}]}];
 const snapshot={saved:['avatar','star-wars']},tracking={episodes:['e1']};
 const refresh=(s=snapshot,status=r=>r.id==='a'?'completed':'watching')=>paint(rows,s,tracking,status,120);
 const link=()=>$('#lux-dash-guides').children[0].children[0];
 return {document,$,refresh,link,Element};
}
test('R143 retains focused guide link on refresh and not its detached node',()=>{const {document,refresh,link}=fixture();refresh();const before=link();before.focus();refresh();assert.notEqual(link(),before);assert.equal(document.activeElement,link());assert.equal(link().href,before.href);});
test('R143 focuses programmatic heading after disappearing guide or unavailable data',()=>{const {document,$,refresh,link}=fixture();assert.match(dashboardMetrics(),/id="lux-dash-world-heading" tabindex="-1"/);refresh();link().focus();refresh({saved:[]},()=> '');assert.equal(document.activeElement,$('#lux-dash-world-heading'));refresh();link().focus();refresh(null);assert.equal(document.activeElement,$('#lux-dash-world-heading'));assert.equal($('#lux-dash-titles').textContent,'—');});
test('R143 does not steal focus from external control',()=>{const {document,refresh,Element}=fixture();const outside=new Element('button');outside.focus();refresh();assert.equal(document.activeElement,outside);refresh(null);assert.equal(document.activeElement,outside);});
