export function createProgress(){
 const key="cine-progress-v1", recoveryKey="cine-progress-v3-recovery", max=1000000;
 const empty=()=>({watched:[],saved:[],orders:{}});
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const record=o=>!!o&&typeof o==="object"&&!Array.isArray(o);
 const id=s=>typeof s==="string"&&/^[a-z0-9][a-z0-9-]{0,127}$/.test(s)&&!["constructor","prototype"].includes(s);
 const bytes=s=>{let n=0;for(const c of s){const x=c.codePointAt(0);n+=x<128?1:x<2048?2:x<65536?3:4;}return n;};
 const bounded=s=>{if(typeof s!=="string"||bytes(s)>max)throw Error("Backup exceeds the 1 MB limit.");return s;};
 function checkTree(v,depth=0){if(depth>24)throw Error("Data is too deeply nested.");if(v!==null&&typeof v==="object"){for(const [k,x] of Object.entries(v)){if(["__proto__","constructor","prototype"].includes(k))throw Error("Unsafe data key.");checkTree(x,depth+1);}}else if(typeof v==="number"&&!Number.isFinite(v))throw Error("Invalid number.");}
 function normalize(v,backup=false){
  if(!record(v)|| (backup&&!own(v,"version")) ||(own(v,"version")&&v.version!==1)||!Array.isArray(v.watched)||!Array.isArray(v.saved)||!v.watched.every(id)||!v.saved.every(id))throw Error("Invalid or unsupported Cineorder version 1 progress.");
  const orders=own(v,"orders")?v.orders:{};
  if(!record(orders)||!Object.entries(orders).every(([k,x])=>id(k)&&["release","chronological"].includes(x)))throw Error("Invalid watch-order preferences.");
  checkTree(v);
  if(own(v,"cineorderV3"))tracking(v);
  if(own(v,"cineorderRoutesV1"))routes(v);
  if(own(v,"cineorderCollectionsV1"))collections(v);
  const {version,...rest}=v;
  const out={...rest,watched:[...new Set(v.watched)],saved:[...new Set(v.saved)],orders:{...orders}};
  bounded(JSON.stringify({version:1,...out}));return out;
 }
 function decode(raw){if(raw===null)return empty();const text=bounded(raw),value=JSON.parse(text);rejectDuplicateKeys(text);return normalize(value);}
 // JSON.parse validates grammar but silently accepts duplicate object keys. Progress and recovery envelopes must not.
 function rejectDuplicateKeys(text){
  const stack=[];
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(c==='"'){
    const start=i;
    while(++i<text.length){if(text[i]==='\\')i++;else if(text[i]==='"')break;}
    const top=stack.at(-1);
    if(top?.key){const name=JSON.parse(text.slice(start,i+1));if(top.names.has(name))throw Error("Duplicate backup object key.");top.names.add(name);top.key=false;}
   }else if(c==='{'||c==='['){stack.push(c==='{'?{names:new Set(),key:true}:null);if(stack.length>25)throw Error("Data is too deeply nested.");}
   else if(c==='}'||c===']')stack.pop();
   else if(c===','){const top=stack.at(-1);if(top)top.key=true;}
  }
 }
 function parseBackup(raw){const text=bounded(raw),value=JSON.parse(text);rejectDuplicateKeys(text);return normalize(value,true);}
 function encodeBackup(v){return bounded(JSON.stringify({version:1,...normalize(v)},null,2));}
 const statuses=["planned","watching","paused","dropped"];
 function tracking(v){
  const t=own(v,"cineorderV3")?v.cineorderV3:{version:1,episodes:[],statuses:{},activity:{}};
  if(!record(t)||t.version!==1||!Array.isArray(t.episodes)||!t.episodes.every(id)||!record(t.statuses)||!Object.entries(t.statuses).every(([k,x])=>id(k)&&statuses.includes(x))||!record(t.activity)||!Object.entries(t.activity).every(([k,x])=>id(k)&&typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))))throw Error("Invalid or unsupported advanced progress.");
  return {...t,episodes:[...new Set(t.episodes)],statuses:{...t.statuses},activity:{...t.activity}};
 }
 function withTracking(v,t){return normalize({...v,cineorderV3:t});}
 function track(v,field,k,on,at=new Date().toISOString()){
  const a=normalize(v);if(!id(k))throw Error("Invalid ID.");const t=tracking(a);
  if(field==="episode"){if(typeof on!=="boolean")throw Error("Invalid episode update.");if(t.episodes.includes(k)===on)return a;t.episodes=on?[...t.episodes,k]:t.episodes.filter(x=>x!==k);}
  else if(field==="status"){if(on!==""&&!statuses.includes(on))throw Error("Invalid viewing status.");if((t.statuses[k]||"")===on)return a;if(on)t.statuses[k]=on;else delete t.statuses[k];}
  else if(field==="title"){if(typeof on!=="boolean")throw Error("Invalid title update.");if(a.watched.includes(k)===on)return a;a.watched=on?[...a.watched,k]:a.watched.filter(x=>x!==k);}
  else throw Error("Invalid advanced update.");
  t.activity[k]=at;return withTracking(a,t);
 }
 function completion(v,k,ids=[]){const t=tracking(v),explicit=v.watched.includes(k),count=ids.filter(x=>t.episodes.includes(x)).length;return {explicit,count,total:ids.length,complete:explicit||(ids.length>0&&count===ids.length)};}
 function routes(v){
 const r=own(v,"cineorderRoutesV1")?v.cineorderRoutesV1:{version:1,items:{}};
 if(!record(r)||r.version!==1||!record(r.items)||!Object.entries(r.items).every(([k,x])=>id(k)&&Array.isArray(x)&&x.length<=500&&x.every(id)&&new Set(x).size===x.length))throw Error("Invalid custom watch orders.");
 return {...r,items:{...r.items}};
 }
 function routeChange(v,guide,action,ids){
 const a=normalize(v);if(!id(guide))throw Error("Invalid guide.");const r=routes(a);
 if(action==="save"){if(!Array.isArray(ids))throw Error("Invalid route.");r.items[guide]=[...ids];}
 else if(action==="remove")delete r.items[guide];
 else throw Error("Invalid route update.");
 return normalize({...a,cineorderRoutesV1:r});
 }
 function collectionName(value){return typeof value==="string"&&value.isWellFormed()&&value===value.trim()&&value.length>0&&value.length<=80&&!/[\x00-\x1f\x7f-\x9f]/.test(value);}
 function collections(v){
  const c=own(v,"cineorderCollectionsV1")?v.cineorderCollectionsV1:{version:1,items:{}};
  if(!record(c)||c.version!==1||!record(c.items)||Object.keys(c.items).length>50||!Object.entries(c.items).every(([k,x])=>id(k)&&record(x)&&collectionName(x.name)&&Array.isArray(x.ids)&&x.ids.length<=500&&x.ids.every(id)&&new Set(x.ids).size===x.ids.length))throw Error("Invalid personal collections.");
  return {...c,items:Object.fromEntries(Object.entries(c.items).map(([k,x])=>[k,{...x,ids:[...x.ids]}]))};
 }
 function collectionChange(v,k,action,value){
  const a=normalize(v);if(!id(k))throw Error("Invalid collection ID.");const c=collections(a),exists=own(c.items,k),item=exists?c.items[k]:null;
  if(action==="create"){if(exists||!collectionName(value)||Object.keys(c.items).length>=50)throw Error("Choose a valid name and unused collection ID (maximum 50 lists).");c.items[k]={name:value,ids:[]};}
  else if(!exists)throw Error("Unknown collection.");
  else if(action==="rename"){if(!collectionName(value))throw Error("Enter a collection name of 1–80 characters.");item.name=value;}
  else if(action==="delete")delete c.items[k];
  else if(action==="add"){if(!id(value)||item.ids.includes(value)||item.ids.length>=500)throw Error("Choose a new title (maximum 500 entries).");item.ids.push(value);}
  else if(action==="remove"){if(!item.ids.includes(value))throw Error("Unknown collection entry.");item.ids=item.ids.filter(x=>x!==value);}
  else if(action==="move-up"||action==="move-down"){const i=item.ids.indexOf(value),next=i+(action==="move-up"?-1:1);if(i<0||next<0||next>=item.ids.length)throw Error("Choose a collection entry that can move in that direction.");[item.ids[i],item.ids[next]]=[item.ids[next],item.ids[i]];}
  else throw Error("Invalid collection action.");
  return normalize({...a,cineorderCollectionsV1:c});
 }
 function merge(current,incoming){const a=normalize(current),b=normalize(incoming);const out={...b,...a,watched:[...a.watched,...b.watched],saved:[...a.saved,...b.saved],orders:{...b.orders,...a.orders}};if(own(a,"cineorderV3")||own(b,"cineorderV3")){const x=tracking(a),y=tracking(b);out.cineorderV3={...y,...x,episodes:[...new Set([...x.episodes,...y.episodes])],statuses:{...y.statuses,...x.statuses},activity:{...y.activity,...x.activity}};}if(own(a,"cineorderRoutesV1")||own(b,"cineorderRoutesV1")){const x=routes(a),y=routes(b);out.cineorderRoutesV1={...y,...x,items:{...y.items,...x.items}};}if(own(a,"cineorderCollectionsV1")||own(b,"cineorderCollectionsV1")){const x=collections(a),y=collections(b);out.cineorderCollectionsV1={...y,...x,items:{...y.items,...x.items}};}return normalize(out);}
 function mutate(v,field,idValue,on){const a=normalize(v);if(!id(idValue))throw Error("Invalid ID.");if(field==="orders"){if(!["release","chronological"].includes(on))throw Error("Invalid order.");return normalize({...a,orders:{...a.orders,[idValue]:on}});}if(!["watched","saved"].includes(field)||typeof on!=="boolean")throw Error("Invalid update.");return normalize({...a,[field]:on?[...a[field],idValue]:a[field].filter(x=>x!==idValue)});}
 function snapshot(raw){if(raw!==null&&typeof raw!=="string")throw Error("Invalid snapshot.");return JSON.stringify({version:1,raw});}
 function readSnapshot(s){if(s===null)throw Error("No recovery snapshot available.");const x=JSON.parse(s);rejectDuplicateKeys(s);if(!record(x)||x.version!==1||!own(x,"raw")||(x.raw!==null&&typeof x.raw!=="string"))throw Error("Invalid recovery snapshot.");return x.raw;}
 function commit(storage,expected,next,{bulk=false}={}){
  const encoded=JSON.stringify(normalize(next));
  if(storage.getItem(key)!==expected)throw Error("Progress changed in another tab. Review again before saving.");
  if(encoded===expected)return;
  let old=null;if(bulk){old=storage.getItem(recoveryKey);storage.setItem(recoveryKey,snapshot(expected));}
  try{storage.setItem(key,encoded);}catch(e){if(bulk){try{if(old===null)storage.removeItem(recoveryKey);else storage.setItem(recoveryKey,old);}catch{}}throw Error("Unable to save progress. Your previous progress was not replaced.");}
 }
 return {key,recoveryKey,max,empty,decode,parseBackup,encodeBackup,merge,mutate,tracking,track,completion,routes,routeChange,collections,collectionChange,readSnapshot,commit};
}
export default "("+createProgress.toString()+")()";
