import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {renderRoute,local} from '../src/site.js';
import client from '../src/luxury-client.js';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll("'",'&#39;');
test('R150 all guide progress summaries include the actual universe name',()=>{
 for(const path of ['/universes','/universes.html','/watchlist',...local.map(g=>'/guides/'+g.id+'.html')]){
  const html=renderRoute(path).html;
  const matches=[...html.matchAll(/data-guide-summary="([^"]+)" data-title-ids="([^"]+)" data-guide-name="([^"]+)"/g)];
  assert.equal(matches.length,path.startsWith('/guides/')?1:local.length,path);
  for(const [,id,ids,name] of matches){const g=local.find(g=>g.id===id);assert.ok(g,id);assert.equal(name,escape(g.name));assert.equal(ids,g.entries.map(e=>e.id).join(','));}
 }
});
test('R150 guide progress controls announce distinct names and hide unavailable values',()=>{
 const labels=[{dataset:{guideName:'Avatar'},textContent:'1 / 3 completed'},{dataset:{guideName:'Star Wars'},textContent:'Progress unavailable'}];
 const observers=[];for(const l of labels)l.after=b=>l.bar=b;
 const document={querySelector:()=>null,querySelectorAll:s=>s==='[data-guide-summary]'?labels:[],createElement:()=>({setAttribute(k,v){this[k]=v;}})};
 class Observer{constructor(sync){observers.push(sync);}observe(){}}
 vm.runInNewContext(client,{document,MutationObserver:Observer});
 assert.equal(labels[0].bar['aria-label'],'Avatar completion');assert.equal(labels[0].bar.value,1);assert.equal(labels[0].bar.max,3);assert.equal(labels[0].bar.hidden,false);
 assert.equal(labels[1].bar['aria-label'],'Star Wars completion');assert.equal(labels[1].bar.hidden,true);
 labels[1].textContent='4 of 12 completed';observers[1]();assert.equal(labels[1].bar.value,4);assert.equal(labels[1].bar.max,12);assert.equal(labels[1].bar.hidden,false);
});
