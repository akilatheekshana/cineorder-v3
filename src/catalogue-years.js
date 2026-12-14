// Year-based discovery of existing local records; not independent release-date verification.
import {dateBounds} from './release-radar.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
const validYear=y=>Number.isInteger(y)&&y>=1888&&y<=2100;
export function yearIndex(titles){
 const rows=new Map();for(const {g,e} of titles){if(!validYear(e.year))continue;if(!rows.has(e.year))rows.set(e.year,[]);rows.get(e.year).push({id:e.id,title:e.title,kind:e.kind,guide:g.id,universe:g.name,year:e.year});}
 return [...rows].sort(([a],[b])=>b-a).map(([year,entries])=>({year,entries:entries.sort((a,b)=>a.title.localeCompare(b.title,'en')||a.id.localeCompare(b.id))}));
}
export function yearSelection(index,year,query={}){
 const group=index.find(g=>g.year===year);if(!group)return null;
 const guides=[...new Map(group.entries.map(e=>[e.guide,e.universe]))].sort((a,b)=>a[1].localeCompare(b[1],'en'));
 const kinds=[...new Set(group.entries.map(e=>e.kind))].sort();
 const universe=guides.some(([id])=>id===query.universe)?query.universe:'',type=kinds.includes(query.type)?query.type:'';
 const entries=group.entries.filter(e=>(!universe||e.guide===universe)&&(!type||e.kind===type));return {year,guides,kinds,universe,type,entries,total:group.entries.length};
}
const notice='<p class="muted">Grouped by inherited catalogue year, including season premiere years and alternate cuts. These are selected local records, not all releases in that year, exact chronological order, verified territorial dates or availability. Episode records and future schedule references are separate.</p>';
export function yearHub(index){
 const decades=new Map();for(const group of index){const decade=Math.floor(group.year/10)*10;if(!decades.has(decade))decades.set(decade,[]);decades.get(decade).push(group);}
 return '<h1>Explore catalogue years</h1>'+notice+'<p>'+index.reduce((n,g)=>n+g.entries.length,0)+' titles and seasons across '+index.length+' represented years.</p><nav aria-label="Catalogue decades" class="release-month-nav"><ul>'+[...decades].map(([d])=>'<li>'+link('#catalogue-decade-'+d,d+'s')+'</li>').join('')+'</ul></nav>'+[...decades].map(([d,groups])=>'<section class="year-decade" id="catalogue-decade-'+d+'"><h2>'+d+'s</h2><div class="year-grid">'+groups.map(g=>'<article class="tile year-card"><h3>'+link('/catalogue-years/'+g.year,String(g.year))+'</h3><p>'+g.entries.length+' catalogue entries</p><meter min="0" max="'+Math.max(...index.map(x=>x.entries.length),1)+'" value="'+g.entries.length+'" aria-label="Catalogue entries for '+g.year+'"></meter></article>').join('')+'</div></section>').join('')+'<p>'+link('/release-radar','See announced release schedules')+'</p>';
}
export function yearPage(index,year,details,query={}){
 const s=yearSelection(index,year,query);if(!s)return null;
 const select=(name,label,items,value)=>'<label>'+label+' <select name="'+name+'"><option value="">All</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(value===id?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 const i=index.findIndex(g=>g.year===year),adjacent=[index[i+1],index[i-1]].filter(Boolean);
 return '<h1>'+year+' catalogue entries</h1>'+notice+'<p>'+link('/catalogue-years','All catalogue years')+' · '+link('/search?year='+year,'Advanced search for '+year)+'</p><nav aria-label="Adjacent represented years" class="release-month-nav"><ul>'+adjacent.map(g=>'<li>'+link('/catalogue-years/'+g.year,String(g.year))+'</li>').join('')+'</ul></nav><form class="credit-filters" method="get" action="/catalogue-years/'+year+'">'+select('universe','Universe',s.guides,s.universe)+select('type','Format',s.kinds.map(k=>[k,k]),s.type)+'<button type="submit">Filter entries</button></form><p role="status">'+s.entries.length+' of '+s.total+' entries</p><div class="year-grid">'+s.entries.map(e=>{const d=details[e.id]||{},date=typeof d.date==='string'&&dateBounds(d.date,'day')?d.date:'';return '<article class="tile year-entry"><p class="eyebrow">'+esc(e.universe)+' · '+esc(e.kind)+'</p><h2>'+link('/title/'+encodeURIComponent(e.id),e.title)+'</h2><p>'+(date?'Source-listed date: <time datetime="'+esc(date)+'">'+esc(date)+'</time>'+(d.dateLabel?' · '+esc(d.dateLabel):'')+(Number(date.slice(0,4))!==e.year?' · differs from catalogue year':''):'Exact date not populated in this view')+'</p><p>'+link('/guides/'+encodeURIComponent(e.guide)+'.html','Universe guide')+' · '+link('/catalogue-coverage/'+encodeURIComponent(e.guide)+'/'+encodeURIComponent(e.id),'Field coverage')+'</p></article>';}).join('')+'</div>'+(s.entries.length?'':'<p>No entries match both filters.</p>');
}
