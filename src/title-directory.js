// Alphabetical navigation for existing title and season records, not a new catalogue.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
const folded=s=>String(s).normalize('NFKD').replace(/\p{M}/gu,'').toUpperCase();
export function titleDirectory(titles,query={}){
 const guides=[...new Map(titles.map(({g})=>[g.id,g.name]))].sort((a,b)=>a[1].localeCompare(b[1],'en'));
 const kinds=[...new Set(titles.map(({e})=>e.kind))].sort();
 const universe=guides.some(([id])=>id===query.universe)?query.universe:'',type=kinds.includes(query.type)?query.type:'';
 const entries=titles.filter(({g,e})=>(!universe||g.id===universe)&&(!type||e.kind===type)).slice().sort((a,b)=>folded(a.e.title).localeCompare(folded(b.e.title),'en')||a.e.year-b.e.year||a.e.id.localeCompare(b.e.id,'en'));
 const groups=new Map();for(const row of entries){const initial=folded(row.e.title).trim().charAt(0),letter=/^[A-Z]$/.test(initial)?initial:'other';if(!groups.has(letter))groups.set(letter,[]);groups.get(letter).push(row);}
 return {guides,kinds,universe,type,count:entries.length,groups:[...groups].sort(([a],[b])=>a==='other'?1:b==='other'?-1:a.localeCompare(b,'en'))};
}
export function titleDirectoryPage(titles,query={}){
 const d=titleDirectory(titles,query),label=l=>l==='other'?'Numbers and other':l;
 const select=(name,text,options,value)=>'<label>'+text+' <select name="'+name+'"><option value="">All</option>'+options.map(([id,n])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
 return '<h1>A–Z catalogue directory</h1><p>Browse every existing title and season label in alphabetical order, including shorts and alternate cuts. Leading articles are kept, and episodes have their own directory. This is not a watch order or a complete worldwide film catalogue.</p><form class="credit-filters" method="get" action="/title-directory">'+select('universe','Universe',d.guides,d.universe)+select('type','Format',d.kinds.map(k=>[k,k]),d.type)+'<button type="submit">Filter titles</button></form><p>'+link('/title-directory','Clear filters')+' · '+link('/search?type=episode','Find episodes')+' · '+link('/discover','Discovery hub')+'</p><p role="status">'+d.count+' of '+titles.length+' title and season records</p><nav class="az-nav" aria-label="Jump to title initials">'+d.groups.map(([l,rows])=>link('#az-'+l,label(l)+' ('+rows.length+')')).join('')+'</nav>'+d.groups.map(([l,rows])=>'<section class="az-section" id="az-'+l+'"><h2>'+label(l)+'</h2><ul class="az-entries">'+rows.map(({g,e})=>'<li class="tile">'+link('/title/'+encodeURIComponent(e.id),e.title)+'<span>'+esc(e.year+' · '+e.kind)+'</span><small>'+link('/guides/'+encodeURIComponent(g.id)+'.html',g.name)+'</small></li>').join('')+'</ul></section>').join('')+(d.count?'':'<p>No catalogue entries match both filters.</p>');
}
