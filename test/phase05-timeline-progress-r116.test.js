import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {isCastLabel} from "../src/title-detail-ux.js";
import {evidenceLevelLabel} from "../src/universe-maps.js";
import {local,titles,renderRoute} from "../src/site.js";
import {orderRows} from "../src/watch-orders.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import client from "../src/foundation-client.js";
import source from "../src/progress-source.js";
test("R116 cast label matcher handles all existing qualifiers without regex escaping",()=>{
 for(const k of ["Selected cast","Selected cast (alphabetical subset)","Selected season cast (alphabetical subset; not billing order)","Selected episode cast (alphabetical subset; not full season credits)"])assert.equal(isCastLabel(k),true,k);
 for(const k of ["Selected casting","Selected castaway","Selected episode directors",null])assert.equal(isCastLabel(k),false,k);
 assert.match(renderRoute("/title/star-wars-1").html,/class="cast-list"/);
});
test("R116 every static timeline has stable jump anchors, hidden initial meter and default-closed spoiler controls",()=>{
 for(const g of local)for(const mode of ["release","chronological","recommended","films"]){
 const h=renderRoute("/watch-orders/"+g.id,{mode}).html,rows=orderRows(g,mode);
 assert.match(h,/<progress id="route-progress-meter" aria-label="Selected route completion" max="1" hidden>/);
 assert.match(h,/<details class="route-next-disclosure"><summary>Reveal next unwatched title/);
 assert.match(h,/aria-label="Studio sections"/);
 assert.deepEqual([...h.matchAll(/id="route-entry-([^"]+)"/g)].map(m=>m[1]),rows.map(r=>r.id));
 if(mode==="chronological")assert.ok(h.includes(evidenceLevelLabel(g.chronologyReview?.evidenceLevel)));
 }
 assert.match(renderRoute("/watch-orders").html,/id="universe-relationships"/);
 assert.equal(titles.length,328);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
test("R116 live route progress updates without writes, retains unknown imports and clears unavailable state",()=>{
 class El{constructor(dataset={}){this.dataset=dataset;this.children=[];this.listeners={};this.textContent="";this.checked=false;this.disabled=false;this.value="";}addEventListener(k,f){this.listeners[k]=f;}setAttribute(k,v){this[k]=v;}removeAttribute(k){delete this[k];}replaceChildren(){this.children=[];this.textContent="";}append(...x){this.children.push(...x);}}
 const P=vm.runInNewContext(source),items=[{id:"avatar-1",label:"Avatar",href:"/title/avatar-1",runtime:162},{id:"avatar-2",label:"The Way of Water",href:"/title/avatar-2",runtime:192}];
 const nodes=Object.fromEntries(["#route-rows","#route-hide-completed","#route-runtime","#route-progress","#route-next","#route-feedback","#route-progress-meter","#route-progress-counts","#route-jump-next","#global-storage-note"].map(k=>[k,new El()]));
 nodes["#route-panel"]=new El({guide:"avatar",mode:"custom",items:JSON.stringify(items),release:'[]',story:'[]'});
 const v=P.routeChange({watched:["avatar-1"],saved:[],orders:{}},"avatar","save",["avatar-1","unknown-id","avatar-2"]);
 let raw=JSON.stringify(v),writes=0;const listeners={},document={querySelector:s=>nodes[s]||null,querySelectorAll:()=>[],createElement:()=>new El(),documentElement:{dataset:{}}};
 vm.runInNewContext(client,{document,localStorage:{getItem:k=>k===P.key?raw:null,setItem:()=>{writes++},removeItem:()=>{writes++}},navigator:{},window:{addEventListener:(k,f)=>listeners[k]=f},URL,matchMedia:()=>({matches:false}),confirm:()=>true});
 assert.equal(nodes["#route-progress-meter"].value,1);assert.equal(nodes["#route-progress-meter"].max,3);assert.equal(nodes["#route-progress-counts"].textContent,"1 known remaining · 1 unavailable imported entries");
 assert.equal(nodes["#route-jump-next"].children[0].href,"#route-entry-avatar-2");assert.match(nodes["#route-jump-next"].children[0].textContent,/position 3/);assert.equal(nodes["#route-rows"].children[2].id,"route-entry-avatar-2");
 nodes["#route-hide-completed"].checked=true;nodes["#route-hide-completed"].listeners.change();assert.equal(nodes["#route-rows"].children.length,2);assert.equal(nodes["#route-progress-meter"].max,3);
 raw="{bad";listeners.storage({key:P.key});assert.equal(nodes["#route-progress-meter"].hidden,true);assert.equal(nodes["#route-jump-next"].children.length,0);assert.equal(writes,0);
});
