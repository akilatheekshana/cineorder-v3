// Isolated DOM/storage harness. Single nodes intentionally not iterable.
export function createRouteHarness(P,mode="release"){
 const items=[{id:"avatar-1",label:"Avatar",href:"/title/avatar-1",runtime:162},{id:"avatar-2",label:"The Way of Water",href:"/title/avatar-2",runtime:192}];
 const document={documentElement:{dataset:{}},activeElement:null};
 class El{
  constructor(dataset={}){this.dataset=dataset;this.children=[];this.listeners={};this.textContent="";this.checked=false;this.disabled=false;this.hidden=false;this.value="";this.isConnected=true;this.parent=null;}
  addEventListener(k,f){this.listeners[k]=f;}setAttribute(k,v){this[k]=v;}removeAttribute(k){delete this[k];}
  closest(sel){let e=this;while(e){if(sel==="[hidden]"&&e.hidden)return e;if(sel==="#route-rows"&&e===nodes["#route-rows"])return e;e=e.parent;}return null;}
  focus(){if(this.isConnected&&!this.disabled&&!this.closest("[hidden]"))document.activeElement=this;}
  replaceChildren(){const detach=e=>{e.isConnected=false;for(const c of e.children)detach(c);};for(const e of this.children)detach(e);this.children=[];this.textContent="";if(document.activeElement?.isConnected===false)document.activeElement=document.body;}
  append(...x){for(const e of x){e.parent=this;this.children.push(e);}}
 }
 document.body=new El();document.activeElement=document.body;
 const nodes=Object.fromEntries(["#route-rows","#route-hide-completed","#route-runtime","#route-progress","#route-next","#route-feedback","#route-progress-meter","#route-progress-counts","#route-jump-next","#global-storage-note","#theme"].map(k=>[k,new El()]));
 nodes["#route-panel"]=new El({guide:"avatar",mode,items:JSON.stringify(items),release:JSON.stringify(items.map(r=>r.id)),story:"[]"});
 const rows=items.map(r=>new El({routeItem:r.id})),states=items.map(r=>new El({routeState:r.id}));
 if(mode!=="custom")nodes["#route-rows"].append(...rows);
 rows.forEach((r,i)=>r.append(states[i]));
 const all=e=>[e,...e.children.flatMap(all)];
 const collection=sel=>sel==="[data-route-focus]"?all(nodes["#route-rows"]).filter(e=>e.dataset.routeFocus):sel==="[data-route-item]"&&mode!=="custom"?rows:sel==="[data-route-state]"&&mode!=="custom"?states:[];
 Object.assign(document,{querySelector:s=>nodes[s]||collection(s)[0]||null,querySelectorAll:collection,createElement:()=>new El()});
 const seed={watched:["avatar-1"],saved:["avatar"],orders:{},extra:{keep:true}};
 const map=new Map([[P.key,JSON.stringify(mode==="custom"?P.routeChange(seed,"avatar","save",["avatar-1","unknown-id","avatar-2"]):seed)]]);
 const writes=[],listeners={};
 const storage={getItem:k=>map.get(k)??null,setItem(k,v){writes.push(k);map.set(k,v);},removeItem(k){writes.push(k);map.delete(k);}};
 const env={document,localStorage:storage,navigator:{},window:{addEventListener:(k,f)=>listeners[k]=f},URL,matchMedia:()=>({matches:false}),confirm:()=>true};
 return {env,document,nodes,rows,states,writes,storage,external(raw){map.set(P.key,raw);listeners.storage({key:P.key});},control(id,action){return collection("[data-route-focus]").find(e=>e.dataset.routeFocus===JSON.stringify([id,action]));},decoded(){return P.decode(storage.getItem(P.key));}};
}
