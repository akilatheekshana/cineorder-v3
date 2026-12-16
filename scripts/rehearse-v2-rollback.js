// Run the pinned V2 application with synthetic controls and memory-only storage.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {patchV2} from './v2-rollback.js';
import {createProgress} from '../src/progress-source.js';
const {input,catalogue}=JSON.parse(readFileSync(0,'utf8')),candidate=patchV2(input);
assert.equal(createHash('sha256').update(catalogue).digest('hex'),'6148cfdefa2b75524ac3a00d70bdefd49da0fd83766849f80aee8f62498a1165');
const {groups}=JSON.parse(readFileSync(new URL('../docs/V2-ARCHIVE-MIGRATION-FIXTURE.json',import.meta.url)));
const P=createProgress(),ids=Object.keys(groups),titles=Object.values(groups).flat();
const initial={watched:titles,saved:ids,orders:Object.fromEntries(ids.map(id=>[id,'release']))};
const data=JSON.parse(catalogue.trim().slice('window.CINE_DATA = '.length,-1));
assert.deepEqual(Object.fromEntries(data.filter(g=>!g.url).map(g=>[g.id,g.entries.map(e=>e.id)])),groups);
function page(script,storage,guide){
 const nodes=new Map();
 const element=()=>({dataset:{},style:{},classList:{toggle(){}},setAttribute(){},getAttribute(){return "";},append(){},
  querySelector:()=>({}),addEventListener(type,fn){this[type]=fn;}});
 const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
 const rows=groups[guide].map(id=>({...element(),dataset:{id}}));
 const order={...element(),dataset:{order:'chronological'}};
 const document={body:{dataset:{guide}},documentElement:element(),addEventListener(){},
  querySelector:s=>['#watch-list','#resume','#export-progress'].includes(s)?null:get(s),
  querySelectorAll:s=>s==='#film-list .film'?rows:s==='[data-order]'?[order]:[]};
 const context={document,localStorage:storage,location:{hash:''},confirm:()=>true,
  window:{CINE_DATA:data,addEventListener(){}},navigator:{locks:{request:async(k,fn)=>{
   assert.equal(k,'cineorder-progress-write');return fn();
  }}}};
 runInNewContext(script,context,{timeout:1000});
 return {get,order};
}
let raw=JSON.stringify(initial);
const storage={getItem:k=>k===P.key?raw:null,setItem(k,v){assert.equal(k,P.key);raw=v;}};
const first=ids[0];
page(input,storage,first).get('#save-guide').click();
assert.deepEqual(P.decode(raw).saved,ids.slice(1));
let state=P.track(P.decode(raw),'episode','extra-episode',true);
state=P.track(state,'status','extra-title','watching');
state=P.collectionChange(state,'list','create','映画');
state.watched.push('extra-title');state.saved.push('extra-guide');state.orders['extra-guide']='release';
P.commit(storage,raw,state);
const before=raw;
page(input,storage,first).get('#save-guide').click();
assert.equal(P.decode(raw).cineorderV3,undefined);
raw=before;
for(const guide of ids){
 const {get,order}=page(candidate,storage,guide);
 order.click();
 get('#film-list').change({target:{dataset:{watch:groups[guide][0]},checked:false}});
 get('#save-guide').click();
 get('#reset-guide').click();
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(P.decode(raw).orders[guide],'chronological');
}
assert.deepEqual(P.decode(raw),{...state,watched:['extra-title'],saved:['extra-guide',first],
 orders:{...state.orders,...Object.fromEntries(ids.map(id=>[id,'chronological']))}});
assert.deepEqual(P.parseBackup(P.encodeBackup(P.decode(raw))),P.decode(raw));
console.log(JSON.stringify({guides:ids.length,titles:titles.length,originalDropsExtensions:true,
 preserved:true,appSha256:createHash('sha256').update(candidate).digest('hex')}));
