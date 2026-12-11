import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import client from "../src/foundation-client.js";
import source from "../src/progress-source.js";
const P=vm.runInNewContext(source);
test("client episode and status interactions persist, refresh across tabs, and render dashboard without network",async()=>{
 class El{
  constructor(dataset={}){this.dataset=dataset;this.listeners={};this.children=[];this.textContent="";this.value="";this.disabled=false;this.checked=false;}
  addEventListener(k,f){this.listeners[k]=f;}
  setAttribute(k,v){this[k]=v;}
  replaceChildren(){this.children=[];}
  append(...nodes){this.children.push(...nodes);}
 }
 const id="star-wars-obi",ep="star-wars-obi-ep1",next="star-wars-obi-ep2";
 const checkbox=new El({episodeWatch:ep}),whole=new El({watch:id}),select=new El({viewStatus:id}),summary=new El({titleProgress:id}),panel=new El({catalogue:JSON.stringify([{id,label:"Obi-Wan Kenobi",universe:"Star Wars",kind:"TV season",runtime:0,episodes:[{id:ep,label:"Part I",runtime:53},{id:next,label:"Part II",runtime:0}]}])});
 const ids=Object.fromEntries(["#personal-list","#continue-list","#recent-list","#personal-summary","#runtime-summary","#tracking-filter","#global-storage-note"].map(k=>[k,new El()]));ids["#progress-dashboard"]=panel;ids["#tracking-filter"].value="all";
 const selectors={"[data-watch]":[whole],"[data-episode-watch]":[checkbox],"[data-view-status]":[select],"[data-title-progress]":[summary]};
 const map=new Map([[P.key,JSON.stringify({watched:["star-wars-1"],saved:["star-wars"],orders:{"star-wars":"chronological"}})]]);
 const listeners={},localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const document={querySelector:s=>ids[s]||null,querySelectorAll:s=>selectors[s]||[],createElement:()=>new El(),documentElement:{dataset:{}}};
 vm.runInNewContext(client,{document,localStorage,navigator:{},window:{addEventListener:(k,f)=>listeners[k]=f},URL,matchMedia:()=>({matches:false})});
 assert.equal(checkbox.checked,false);checkbox.checked=true;await checkbox.listeners.change();
 let v=P.decode(localStorage.getItem(P.key));assert.equal(P.tracking(v).episodes.includes(ep),true);assert.equal(v.watched.length,1);assert.equal(checkbox.checked,true);assert.match(summary.textContent,/1 \/ 6/);assert.match(ids["#runtime-summary"].textContent,/53 min/);assert.equal(ids["#continue-list"].children[0].children[0].href,"/episode/"+next);
 select.value="paused";await select.listeners.change();v=P.decode(localStorage.getItem(P.key));assert.equal(P.tracking(v).statuses[id],"paused");assert.match(ids["#continue-list"].children[0].textContent,/Nothing in progress/);
 localStorage.setItem(P.key,JSON.stringify(P.track(v,"title",id,true)));listeners.storage({key:P.key});assert.equal(whole.checked,true);assert.equal(checkbox.checked,true);assert.match(summary.textContent,/Whole title marked watched/);assert.match(ids["#personal-list"].children[0].children[1].textContent,/completed/);
 localStorage.setItem(P.key,"{broken");listeners.storage({key:P.key});assert.equal(checkbox.disabled,true);assert.equal(select.disabled,true);assert.match(ids["#global-storage-note"].textContent,/invalid/);assert.equal(localStorage.getItem(P.key),"{broken");
});
