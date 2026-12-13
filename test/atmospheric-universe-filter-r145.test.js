import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import client from '../src/luxury-client.js';
function setup(categories){
 const tiles=categories.map(category=>({dataset:{category},hidden:false}));
 const label={hidden:true,after(...children){this.children=children;}};
 const element=()=>({hidden:false,textContent:'',attributes:{},listeners:{},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this.listeners[k]=fn;}});
 const category={...element(),value:'',closest:s=>s==='label'?label:null,focus(){this.focused=true;}};
 const document={createElement:element,querySelector:s=>s==='#lux-category'?category:null,querySelectorAll:s=>s==='.universe-tile[data-category]'?tiles:[]};
 vm.runInNewContext(client,{document});
 const [reset,status]=label.children||[];
 return {tiles,label,category,reset,status};
}
test('universe category count, matching, empty result and accessible reset',()=>{
 const {tiles,label,category,reset,status}=setup(['Fantasy','Science fiction','Fantasy']);
 assert.equal(label.hidden,false);assert.equal(reset.hidden,true);assert.equal(status.attributes.role,'status');assert.equal(status.attributes['aria-atomic'],'true');assert.equal(status.textContent,'3 of 3 universes shown.');
 category.value='Fantasy';category.listeners.change();assert.deepEqual(tiles.map(t=>t.hidden),[false,true,false]);assert.equal(status.textContent,'2 of 3 universes shown.');assert.equal(reset.hidden,false);
 category.value='Other';category.listeners.change();assert.ok(tiles.every(t=>t.hidden));assert.match(status.textContent,/0 of 3.*Choose another category/);
 reset.listeners.click();assert.equal(category.value,'');assert.equal(category.focused,true);assert.equal(reset.hidden,true);assert.ok(tiles.every(t=>!t.hidden));assert.equal(status.textContent,'3 of 3 universes shown.');
});
test('empty catalogue does not expose nonfunctional controls',()=>{const {label,reset}=setup([]);assert.equal(label.hidden,true);assert.equal(reset,undefined);});
