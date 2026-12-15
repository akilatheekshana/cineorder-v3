// Exact catalogue credit labels, not verified personal identities or complete filmographies.
const clean=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
export function creditLabelHref(role,value){
 const label=clean(value);if(!["cast","director"].includes(role)||!label)return "";
 return "/credits?"+new URLSearchParams({role,credit:label}).toString();
}
export function creditIndex(titles,details){
 const groups=new Map();
 for(const {g,e} of titles){const d=details[e.id]||{},values=[...((Array.isArray(d.cast)?d.cast:[]).map(v=>['cast',v])),['director',d.director]];
  for(const [role,value] of values){const label=clean(value);if(!label)continue;const key=role+'\0'+label;
   if(!groups.has(key))groups.set(key,{role,label,titles:new Map()});groups.get(key).titles.set(e.id,{id:e.id,title:e.title,guide:g.id,universe:g.name,year:e.year,kind:e.kind});}}
 return [...groups.values()].map(g=>({...g,titles:[...g.titles.values()]})).sort((a,b)=>a.label.localeCompare(b.label,'en')||a.role.localeCompare(b.role));
}
export function creditSelection(index,query={}){
 const role=['cast','director'].includes(query.role)?query.role:'',universe=index.some(g=>g.titles.some(t=>t.guide===query.universe))?query.universe:'',label=index.some(g=>g.label===query.credit)?query.credit:'',name=Array.from(String(query.name??'').slice(0,240).toWellFormed()).slice(0,120).join('').trim();
 const norm=v=>v.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
 const matches=index.filter(g=>(!role||g.role===role)&&(!label||g.label===label)&&(!name||norm(g.label).includes(norm(name)))).map(g=>({...g,titles:g.titles.filter(t=>!universe||t.guide===universe)})).filter(g=>g.titles.length);
 const pages=Math.max(1,Math.ceil(matches.length/24)),n=Number(query.page),page=Number.isSafeInteger(n)?Math.min(pages,Math.max(1,n)):1;
 return {role,universe,label,name,matches,page,pages,visible:matches.slice((page-1)*24,page*24)};
}
export function creditDirectory(index,query={}){
 const s=creditSelection(index,query),universes=[...new Map(index.flatMap(g=>g.titles.map(t=>[t.guide,t.universe])))].sort((a,b)=>a[1].localeCompare(b[1],'en'));
 const href=patch=>'/credits?'+new URLSearchParams(Object.entries({role:s.role,universe:s.universe,credit:s.label,name:s.name,...patch}).filter(([,v])=>v!=='')).toString();
 const select=(key,label,items,value)=>'<label>'+label+' <select name="'+key+'"><option value="">All</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(value===id?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 return '<h1>Cast and director discovery</h1><p>Explore exact credit labels already present in the local catalogue. Matching names do not prove the same person; combined director credits remain intact. Partial title and season credits are not complete filmographies, billing order or individual episode credits. See each title for its original source context.</p><form class="credit-filters" action="/credits" method="get">'+(s.label?'<input type="hidden" name="credit" value="'+esc(s.label)+'">':'')+'<label>Find a credit label <input type="search" name="name" maxlength="120" value="'+esc(s.name)+'"></label>'+select('role','Credit type',[['cast','Selected cast'],['director','Director listing']],s.role)+select('universe','Universe',universes,s.universe)+'<button type="submit">Find credits</button></form><p>'+link('/credits','Clear credit filters')+' · '+link('/search','Search catalogue')+'</p><p role="status">'+s.matches.length+' matching credit labels · Page '+s.page+' of '+s.pages+'</p>'+(s.label?'<p>Exact label filter: '+esc(s.label)+'</p>':'')+'<div class="credit-grid">'+s.visible.map(g=>'<article class="tile credit-card"><p class="eyebrow">'+(g.role==='cast'?'Selected cast':'Director listing')+'</p><h2>'+link(href({role:g.role,credit:g.label,page:1,name:''}),g.label)+'</h2><p>'+g.titles.length+' matching title or season references</p><details'+(s.label?' open':'')+'><summary>Show catalogue references</summary><ul class="results">'+g.titles.map(t=>'<li>'+link('/title/'+encodeURIComponent(t.id),t.title)+' · '+esc(t.universe+' · '+t.year+' · '+t.kind)+'</li>').join('')+'</ul></details></article>').join('')+'</div>'+(s.matches.length?'':'<p>No matching credit labels. Try another name or remove a filter.</p>')+(s.pages>1?'<nav class="search-pages" aria-label="Credit directory pages">'+(s.page>1?link(href({page:s.page-1}),'Previous page'):'')+'<span>Page '+s.page+' of '+s.pages+'</span>'+(s.page<s.pages?link(href({page:s.page+1}),'Next page'):'')+'</nav>':'');
}
