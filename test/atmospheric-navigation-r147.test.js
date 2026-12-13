import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import client from '../src/luxury-client.js';
function fixture({mobile=false,search=false}={}){
 const document={activeElement:null,listeners:{},addEventListener(k,fn){this.listeners[k]=fn;}};
 const element=()=>({hidden:false,listeners:{},attributes:{},focus(){document.activeElement=this;},addEventListener(k,fn){this.listeners[k]=fn;},setAttribute(k,v){this.attributes[k]=String(v);},getAttribute(k){return this.attributes[k];}});
 const menu=Object.assign(element(),{hidden:true,firstChild:{textContent:''}}),first=element(),outside=element(),nav={collapsed:false,contains:e=>e===first,classList:{toggle(k,v){nav.collapsed=v;}},querySelector:s=>s==='a[href]'?first:null};
 const summary={textContent:''},fields=[{value:'film'},{value:''}],panel=Object.assign(element(),{open:true,querySelector:s=>s==='summary'?summary:null,querySelectorAll:s=>s==='select'?fields:[]});
 const media={matches:mobile,addEventListener(k,fn){this.change=fn;}};
 document.querySelector=s=>s==='.lux-menu'?menu:s==='#main-navigation'?nav:s==='.lux-search-filters'&&search?panel:null;document.querySelectorAll=()=>[];
 vm.runInNewContext(client,{document,matchMedia:()=>media});
 const resize=mobile=>{media.matches=mobile;media.change();};const escape=()=>document.listeners.keydown({key:'Escape'});
 return {document,menu,nav,first,outside,resize,escape,summary,fields,panel};
}
test('R147 navigation focus is retained across responsive transitions',()=>{const {document,menu,nav,first,resize}=fixture();first.focus();resize(true);assert.equal(document.activeElement,menu);assert.equal(nav.collapsed,true);assert.equal(menu.getAttribute('aria-expanded'),'false');resize(false);assert.equal(document.activeElement,first);assert.equal(nav.collapsed,false);});
test('R147 Escape closes mobile navigation without stealing unrelated focus',()=>{const {document,menu,nav,first,outside,escape}=fixture({mobile:true});menu.listeners.click();first.focus();escape();assert.equal(document.activeElement,menu);assert.equal(nav.collapsed,true);menu.listeners.click();outside.focus();escape();assert.equal(document.activeElement,outside);assert.equal(nav.collapsed,true);});
test('R147 search summary counts actual selections including preselected mobile filters',()=>{const {summary,fields,panel}=fixture({mobile:true,search:true});assert.equal(panel.open,false);assert.equal(summary.textContent,'Search filters (1 selected)');fields[1].value='2026';panel.listeners.change();assert.equal(summary.textContent,'Search filters (2 selected)');fields.forEach(f=>f.value='');panel.listeners.change();assert.equal(summary.textContent,'Search filters');});
