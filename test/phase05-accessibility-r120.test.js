import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {gradientContrastBounds} from "../scripts/base-contrast-audit.js";
import {universeThemes} from "../src/cinematic-design.js";
import css from "../src/foundation-css.js";
import client from "../src/foundation-client.js";
import source from "../src/progress-source.js";
import {renderRoute,titles,local} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R120 conservative theme contrast envelope and user font preference",()=>{
 const rows=gradientContrastBounds(css,universeThemes);assert.equal(rows.length,492);for(const r of rows)assert.ok(r.ratio>=r.minimum,JSON.stringify(r));
 assert.match(css,/font:100%\//);assert.doesNotMatch(css,/font:16px\//);
 assert.match(css,/--scene-tint:color-mix\(in srgb,var\(--scene-ink\) 9%,transparent\)/);
 assert.match(css,/--scene-line:color-mix\(in srgb,var\(--scene-ink\) 7%,transparent\)/);
 assert.match(css,/\.hero::before\{[^}]*opacity:\.5/);
 console.log("R120 gradient bounds",JSON.stringify({pairs:rows.length,minText:Math.min(...rows.filter(r=>r.minimum===4.5).map(r=>r.ratio)),minControl:Math.min(...rows.filter(r=>r.minimum===3).map(r=>r.ratio))}));
});
test("R120 static timeline hydrates and hide-completed works on actual DOM collection contract without writes",()=>{
 class El{constructor(dataset={}){this.dataset=dataset;this.children=[];this.listeners={};this.textContent="";this.checked=false;this.disabled=false;this.hidden=false;this.value="";}addEventListener(k,f){this.listeners[k]=f;}setAttribute(k,v){this[k]=v;}removeAttribute(k){delete this[k];}replaceChildren(){this.children=[];this.textContent="";}append(...x){this.children.push(...x);}}
 const P=vm.runInNewContext(source),items=[{id:"avatar-1",label:"Avatar",href:"/title/avatar-1",runtime:162},{id:"avatar-2",label:"The Way of Water",href:"/title/avatar-2",runtime:192}];
 const nodes=Object.fromEntries(["#route-rows","#route-hide-completed","#route-runtime","#route-progress","#route-next","#route-feedback","#route-progress-meter","#route-progress-counts","#route-jump-next","#global-storage-note","#theme"].map(k=>[k,new El()]));
 nodes["#route-panel"]=new El({guide:"avatar",mode:"release",items:JSON.stringify(items)});
 const rows=items.map(r=>new El({routeItem:r.id})),states=items.map(r=>new El({routeState:r.id}));
 const arrays={"[data-route-item]":rows,"[data-route-state]":states};
 let raw=JSON.stringify({watched:["avatar-1"],saved:[],orders:{}}),writes=0;
 const listeners={},document={querySelector:s=>nodes[s]||arrays[s]?.[0]||null,querySelectorAll:s=>arrays[s]||[],createElement:()=>new El(),documentElement:{dataset:{}}};
 vm.runInNewContext(client,{document,localStorage:{getItem:k=>k===P.key?raw:null,setItem(){writes++}},navigator:{},window:{addEventListener:(k,f)=>listeners[k]=f},URL,matchMedia:()=>({matches:false})});
 assert.equal(states[0].textContent,"Completed");assert.equal(states[1].textContent,"Not completed");assert.equal(nodes["#route-progress-meter"].value,1);
 nodes["#route-hide-completed"].checked=true;nodes["#route-hide-completed"].listeners.change();assert.equal(rows[0].hidden,true);assert.equal(rows[1].hidden,false);
 raw="{bad";listeners.storage({key:P.key});assert.equal(rows[0].hidden,false);assert.equal(states[0].textContent,"Progress unavailable");assert.equal(nodes["#route-progress-meter"].hidden,true);assert.equal(writes,0);
 assert.equal(nodes["#theme"].disabled,false);assert.match(nodes["#theme"]["aria-label"],/Theme: dark/);
});
test("R120 controls and focus recovery retain route identities and do not introduce new storage keys",()=>{
 const page=renderRoute("/watch-orders/avatar",{mode:"custom"}).html;assert.match(page,/id="route-feedback" role="status" tabindex="-1"/);
 assert.match(page,/id="theme" type="button" aria-label="Theme: switch color theme" disabled/);
 assert.match(client,/function restoreFocus/);assert.match(client,/restoreFocus\(focus\)/);
 assert.match(client,/dataset\.routeFocus=JSON\.stringify\(\[id,action\]\)/);
 assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
