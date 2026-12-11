import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import client from "../src/foundation-client.js";
import source from "../src/progress-source.js";
const P=vm.runInNewContext(source);
test("home personalization is local, excludes completed and paused titles, and updates across tabs",()=>{
 class El{constructor(dataset={}){this.dataset=dataset;this.children=[];this.textContent="";}addEventListener(){}replaceChildren(){this.children=[];}append(...nodes){this.children.push(...nodes);}}
 const rows=[
 {id:"star-wars-1",guide:"star-wars",label:"A New Hope",universe:"Star Wars",episodes:[]},
 {id:"star-wars-2",guide:"star-wars",label:"Empire",universe:"Star Wars",episodes:[]},
 {id:"star-wars-obi",guide:"star-wars",label:"Obi-Wan",universe:"Star Wars",episodes:[{id:"star-wars-obi-ep1",label:"Part I"},{id:"star-wars-obi-ep2",label:"Part II"}]},
 {id:"avatar-1",guide:"avatar",label:"Avatar",universe:"Avatar",episodes:[]},
 {id:"avatar-2",guide:"avatar",label:"The Way of Water",universe:"Avatar",episodes:[]},
 {id:"defenders-1",guide:"defenders",label:"Daredevil",universe:"Defenders",episodes:[]}
 ];
 const nodes={"#home-discovery":new El({catalogue:JSON.stringify(rows)}),"#home-continue":new El(),"#home-suggestions":new El(),"#global-storage-note":new El()};
 const a="2026-12-11T00:00:00.000Z",b="2026-12-11T01:00:00.000Z";
 let state={watched:["star-wars-1"],saved:["avatar"],orders:{"star-wars":"chronological"}};
 state=P.track(state,"episode","star-wars-obi-ep1",true,a);
 state=P.track(state,"status","avatar-1","paused",a);
 state=P.track(state,"status","defenders-1","watching",b);
 let raw=JSON.stringify(state),writes=0;
 const localStorage={getItem:k=>k===P.key?raw:null,setItem(){writes++;}};
 const listeners={},document={querySelector:s=>nodes[s]||null,querySelectorAll:()=>[],createElement:()=>new El(),documentElement:{dataset:{}}};
 vm.runInNewContext(client,{document,localStorage,navigator:{},window:{addEventListener:(k,f)=>listeners[k]=f},URL,matchMedia:()=>({matches:false})});
 const links=k=>nodes[k].children.map(x=>x.children[0]?.href).filter(Boolean);
 assert.deepEqual(links("#home-continue"),["/title/defenders-1","/episode/star-wars-obi-ep2"]);
 assert.deepEqual(links("#home-suggestions"),["/title/star-wars-2","/title/avatar-2"]);
 assert.equal(writes,0);
 raw=JSON.stringify(P.track(state,"status","defenders-1","dropped",b));listeners.storage({key:P.key});
 assert.deepEqual(links("#home-continue"),["/episode/star-wars-obi-ep2"]);
 raw="{broken";listeners.storage({key:P.key});assert.match(nodes["#home-continue"].children[0].textContent,/unavailable/i);assert.equal(writes,0);
});
