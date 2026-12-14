// Browse existing episode metadata presence, without exposing plot summaries or changing records.
import {episodeExceptionReasons,pendingEpisodeFields} from './episode-quality.js';
const fields=[['summary','Story overview'],['runtime','Runtime'],['date','Exact date / schedule'],['source','Source reference']];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
export function episodeIndex(titles,episodes,flagsFor){
 const parents=new Map(titles.map(t=>[t.e.id,t])),exceptions=new Map();
 for(const item of pendingEpisodeFields){if(!exceptions.has(item.episodeId))exceptions.set(item.episodeId,[]);exceptions.get(item.episodeId).push(item);}
 return episodes.map(ep=>{const parent=parents.get(ep.parentId);if(!parent)throw Error('Missing episode parent: '+ep.id);const flags=flagsFor(ep);return {ep,g:parent.g,e:parent.e,flags,exceptions:(exceptions.get(ep.id)||[]).filter(x=>!flags[x.field])};});
}
export function episodeSelection(index,query={}){
 const guides=[...new Map(index.map(({g})=>[g.id,g.name]))].sort((a,b)=>a[1].localeCompare(b[1],'en'));
 const universe=guides.some(([id])=>id===query.universe)?query.universe:'',scoped=index.filter(r=>!universe||r.g.id===universe);
 const seasons=[...new Map(scoped.map(({e})=>[e.id,e.title]))].sort((a,b)=>a[1].localeCompare(b[1],'en')||a[0].localeCompare(b[0],'en'));
 const name=seasons.some(([id])=>id===query.name)?query.name:'',field=fields.some(([id])=>id===query.type)?query.type:'',status=['missing','populated','exception'].includes(query.status)?query.status:'',sort=query.sort==='gaps'?'gaps':'';
 const context=scoped.filter(r=>!name||r.e.id===name),keys=field?[field]:fields.map(([id])=>id);
 const rows=context.filter(r=>status==='missing'?keys.some(k=>!r.flags[k]):status==='populated'?keys.every(k=>r.flags[k]):status==='exception'?r.exceptions.some(x=>keys.includes(x.field)):true);
 const gaps=r=>keys.filter(k=>!r.flags[k]).length;
 rows.sort((a,b)=>(sort?gaps(b)-gaps(a):0)||a.g.name.localeCompare(b.g.name,'en')||a.e.year-b.e.year||a.e.title.localeCompare(b.e.title,'en')||a.e.id.localeCompare(b.e.id,'en')||a.ep.number-b.ep.number||a.ep.id.localeCompare(b.ep.id,'en'));
 const totals=Object.fromEntries(fields.map(([k])=>[k,rows.filter(r=>r.flags[k]).length]));
 const pages=Math.max(1,Math.ceil(rows.length/24)),n=Number(query.page),page=Number.isSafeInteger(n)?Math.min(pages,Math.max(1,n)):1;
 return {guides,seasons,universe,name,field,status,sort,contextCount:context.length,count:rows.length,totals,exceptionCount:rows.filter(r=>r.exceptions.length).length,page,pages,visible:rows.slice((page-1)*24,page*24)};
}
export function episodeExplorer(index,query={}){
 const s=episodeSelection(index,query),path='/episode-explorer',href=page=>path+'?'+new URLSearchParams(Object.entries({universe:s.universe,name:s.name,type:s.field,status:s.status,sort:s.sort,page}).filter(([,v])=>v!=='')).toString();
 const select=(name,label,items,value,all='All')=>'<label>'+label+' <select name="'+name+'"><option value="">'+all+'</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 const cards=s.visible.map(({ep,g,e,flags,exceptions})=>'<article class="tile episode-explorer-card"><p class="eyebrow">'+esc(g.name+' · '+e.title)+'</p><h2>'+link('/episode/'+ep.id,ep.label||'Episode '+ep.number)+'</h2><dl class="title-facts">'+fields.map(([k,label])=>'<dt>'+label+'</dt><dd>'+ (flags[k]?'Populated':'Not populated')+'</dd>').join('')+'</dl>'+(exceptions.length?'<details><summary>Documented unresolved fields</summary><ul>'+exceptions.map(x=>'<li>'+esc(fields.find(([k])=>k===x.field)?.[1]||x.field)+': '+esc(episodeExceptionReasons[x.category])+'</li>').join('')+'</ul></details>':'')+'<p>'+link('/title/'+e.id,'Season details')+' · '+link('/catalogue-coverage/'+g.id+'/'+e.id,'Season coverage')+'</p></article>');
 return '<h1>Episode metadata explorer</h1><p>Browse existing individual episode records by field presence. A populated field is not proof of accuracy, current availability or commercial clearance. Missing fields are not estimated. Summaries are not displayed; episode names may contain spoilers.</p><form class="credit-filters" method="get" action="'+path+'">'+select('universe','Universe',s.guides,s.universe)+select('name','Season',s.seasons,s.name)+select('type','Field',fields,s.field)+select('status','Field status',[['missing','Any selected field missing'],['populated','All selected fields populated'],['exception','Documented unresolved field']],s.status)+select('sort','Sort',[['gaps','Most selected gaps first']],s.sort,'Universe and season')+'<button type="submit">Filter episodes</button></form><p>'+link(path,'Clear filters')+' · '+link('/catalogue-coverage','Catalogue coverage')+' · '+link('/series','Television series')+'</p><p role="status">'+s.count+' of '+s.contextCount+' episodes match · '+s.exceptionCount+' with documented unresolved fields · Page '+s.page+' of '+s.pages+'</p><section class="tile episode-explorer-summary"><h2>Matching record coverage</h2><dl class="title-facts">'+fields.map(([k,label])=>'<dt>'+label+'</dt><dd>'+s.totals[k]+' / '+s.count+' populated</dd>').join('')+'</dl></section><div class="episode-explorer-grid">'+cards.join('')+'</div>'+(s.count?'':'<p>No episodes match these filters.</p>')+(s.pages>1?'<nav class="search-pages" aria-label="Episode result pages">'+(s.page>1?link(href(s.page-1),'Previous page'):'')+'<span>Page '+s.page+' of '+s.pages+'</span>'+(s.page<s.pages?link(href(s.page+1),'Next page'):'')+'</nav>':'');
}
