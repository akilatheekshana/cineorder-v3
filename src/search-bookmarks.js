// Explicit, tab-session search bookmarks. No automatic capture, account or analytics.
export function searchBookmarkModel(){
 const keys=['q','type','year','universe','genre','language','runtime','season','episode','sort'],key='cineorder-search-bookmarks-v1',limit=12;
 const validate=entry=>{
  if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).some(k=>!keys.includes(k)))throw Error('Invalid saved search');
  const out={};for(const k of keys){if(!Object.hasOwn(entry,k))continue;const v=entry[k];if(typeof v!=='string'||!v.trim()||Array.from(v).length>(k==='language'?160:120)||v!==v.toWellFormed()||/[\u0000-\u001f\u007f-\u009f]/.test(v))throw Error('Invalid search value');out[k]=v;}
  if(!Object.keys(out).length)throw Error('Empty saved search');return out;
 };
 const identity=entry=>JSON.stringify(validate(entry));
 // The stored schema permits only the envelope, a list of records, and string values.
 // Compare member delimiters outside quoted strings with validated field counts.
 const decode=raw=>{
  if(raw===null)return [];if(typeof raw!=='string'||raw.length>30000)throw Error('Invalid search storage');
  const v=JSON.parse(raw);if(!v||Object.getPrototypeOf(v)!==Object.prototype||v.version!==1||Object.keys(v).length!==2||!Object.hasOwn(v,'version')||!Object.hasOwn(v,'items')||!Array.isArray(v.items)||v.items.length>limit)throw Error('Invalid search storage');
  const items=v.items.map(validate);let members=0,quoted=false;
  for(let i=0;i<raw.length;i++){const c=raw[i];if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false;}else if(c==='"')quoted=true;else if(c===':')members++;}
  if(members!==2+items.reduce((n,item)=>n+Object.keys(item).length,0))throw Error('Ambiguous saved search keys');
  if(new Set(items.map(identity)).size!==items.length)throw Error('Duplicate saved searches');return items;
 };
 const encode=items=>{const raw=JSON.stringify({version:1,items});decode(raw);return raw;};
 const add=(items,entry)=>{const current=validate(entry),id=identity(current);return [current,...items.filter(r=>identity(r)!==id)].slice(0,limit);};
 const href=entry=>'/search?'+new URLSearchParams(validate(entry)).toString();
 const label=entry=>{const v=validate(entry);return (v.q||'Filtered catalogue')+Object.entries(v).filter(([k])=>k!=='q').map(([k,x])=>' · '+k+': '+x).join('');};
 return {key,limit,validate,decode,encode,add,href,label};
}
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function searchBookmarksMarkup(q,filters,sort){
 const candidate=Object.fromEntries(Object.entries({q,...filters,sort:sort==='relevance'?'':sort}).filter(([,v])=>v));
 return '<section class="tile" id="search-bookmarks" data-search="'+esc(JSON.stringify(candidate))+'"><h2>Private saved searches</h2><p>Save the current search and filters only when you choose. Up to 12 searches stay in this browser tab session (the browser may restore a session). No automatic search history, account or analytics. Opening a saved search uses the normal search URL. Clearing this list does not clear browser history or viewing progress.</p><button type="button" id="search-bookmarks-save" disabled>Save current search in this tab</button> <button type="button" id="search-bookmarks-clear" disabled>Clear saved searches</button><p id="search-bookmarks-status" role="status"></p><ul id="search-bookmarks-list" class="results"></ul></section>';
}
export function setupSearchBookmarks(doc,storage,model){
 const panel=doc.querySelector('#search-bookmarks');if(!panel)return;
 const get=k=>doc.querySelector('#search-bookmarks-'+k),save=get('save'),clear=get('clear'),status=get('status'),list=get('list');if(!save||!clear||!status||!list)return;
 let candidate=null;try{candidate=model.validate(JSON.parse(panel.dataset.search));}catch{}
 const paint=(items,message)=>{list.replaceChildren();for(const item of items){const li=doc.createElement('li'),a=doc.createElement('a');a.href=model.href(item);a.textContent=model.label(item);li.append(a);list.append(li);}save.disabled=!candidate;clear.disabled=!items.length;status.textContent=message||items.length+' saved searches in this tab.';};
 const unavailable=message=>{list.replaceChildren();save.disabled=true;clear.disabled=false;status.textContent=message;};
 const load=()=>{try{paint(model.decode(storage().getItem(model.key)));}catch{unavailable('Saved searches unavailable or invalid. Clear the saved list to try again.');}};
 save.addEventListener('click',()=>{if(!candidate)return;try{const store=storage(),next=model.add(model.decode(store.getItem(model.key)),candidate);store.setItem(model.key,model.encode(next));paint(next,'Search saved in this tab.');}catch{unavailable('Could not save this search. Existing data has not been deliberately replaced.');}});
 clear.addEventListener('click',()=>{try{const store=storage();store.removeItem(model.key);if(store.getItem(model.key)!==null)throw Error('Clear not confirmed');paint([],'Saved searches cleared. Browser history and viewing progress are unchanged.');}catch{unavailable('Could not confirm that saved searches were cleared.');}});
 load();
}
export const searchBookmarksClient=searchBookmarkModel.toString()+'\n'+setupSearchBookmarks.toString()+'\nsetupSearchBookmarks(document,()=>window.sessionStorage,searchBookmarkModel());';
