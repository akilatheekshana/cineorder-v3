// Movie-only navigation over existing local catalogue IDs; no new title facts or tracking IDs.
import {searchCatalogue,normalizeFilters,searchQuery,searchOptions} from './search.js';
import {searchSort,sortSearchResults} from './browse-preferences.js';
import {searchSortOptions} from './search-discovery.js';
import {titleArtwork} from './title-artwork.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
export function movieIndex(titles){
 const films=titles.filter(({e})=>['Film','Animated film'].includes(e.kind)),groups=new Map();
 for(const {g,e} of films){if(!groups.has(g.id))groups.set(g.id,{id:g.id,name:g.name,count:0});groups.get(g.id).count++;}
 return {films,groups:[...groups.values()].sort((a,b)=>a.name.localeCompare(b.name,'en'))};
}
export function movieSelection(index,guide='',query={}){
 const group=index.groups.find(g=>g.id===guide);if(guide&&!group)return null;
 const universe=group?.id||(index.groups.some(g=>g.id===query.universe)?query.universe:'');
 const format=['Film','Animated film'].includes(query.type)?query.type:'',q=searchQuery(query.q),sort=searchSort(query.sort);
 const filters=normalizeFilters({year:query.year,genre:query.genre,runtime:query.runtime,universe,type:'film'});
 const known=new Map(index.films.map(t=>[t.e.id,t]));
 const matches=sortSearchResults(searchCatalogue(q,filters).filter(r=>known.has(r.id)&&(!format||known.get(r.id).e.kind===format)),sort);
 const pages=Math.max(1,Math.ceil(matches.length/24)),p=Number(query.page),page=Number.isSafeInteger(p)?Math.max(1,Math.min(p,pages)):1;
 return {group,universe,format,q,sort,filters,total:matches.length,knownRuntime:matches.filter(r=>r.runtime>0).length,pages,page,visible:matches.slice((page-1)*24,page*24).map(r=>({...r,...known.get(r.id)}))};
}
export function moviePage(index,guide='',query={}){
 const s=movieSelection(index,guide,query);if(!s)return null;
 const path='/movies'+(guide?'/'+guide:''),href=p=>path+'?'+new URLSearchParams(Object.entries({q:s.q,universe:guide?'':s.universe,type:s.format,year:s.filters.year,genre:s.filters.genre,runtime:s.filters.runtime,sort:s.sort==='relevance'?'':s.sort,page:p}).filter(([,v])=>v!=='')).toString();
 const select=(name,label,items,value,all='All')=>'<label>'+label+' <select name="'+name+'"><option value="">'+all+'</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(String(id)===String(value)?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 const collections=guide?'':'<section aria-labelledby="movie-collections-heading"><h2 id="movie-collections-heading">Film collections by universe</h2><ul class="movie-collections">'+index.groups.map(g=>'<li>'+link('/movies/'+g.id,g.name+' ('+g.count+')')+'</li>').join('')+'</ul></section>';
 const cards=s.visible.map(({g,e,runtime,fuzzy})=>'<article class="tile movie-card" data-universe="'+esc(g.id)+'">'+titleArtwork(g.id,e.id,e.kind,'card')+'<div class="movie-card-copy"><p class="eyebrow">'+esc(e.kind)+' · '+esc(e.year)+'</p><h2>'+link('/title/'+e.id,e.title)+'</h2><p>'+esc(g.name)+' · '+(runtime?runtime+' min (source listing)':'Runtime not populated')+(fuzzy?' · Similar spelling':'')+'</p><p>'+link('/compare?a='+encodeURIComponent(e.id),'Compare title')+' · '+link('/guides/'+g.id+'.html','Universe guide')+'</p></div></article>').join('');
 return '<h1>'+esc(s.group?s.group.name+' — movie collection':'Discover movies')+'</h1><p>Explore selected films and animated films already in the local catalogue. Television, shorts and alternate cuts are excluded; dates, runtime and genres are inherited or source-listed, not independently verified availability or completeness.</p><p>'+link('/movies','All movies')+' · '+link('/series','Television series')+' · '+link('/search','Advanced catalogue search')+' · '+link('/genres','Explore movie genres')+' · '+link('/film-connections','Explore film connections')+'</p>'+collections+'<form class="credit-filters movie-filters" action="'+esc(path)+'" method="get"><label>Movie search <input name="q" maxlength="120" value="'+esc(s.q)+'"></label>'+(!guide?select('universe','Universe',index.groups.map(g=>[g.id,g.name]),s.universe):'')+select('type','Film format',[['Film','Film'],['Animated film','Animated film']],s.format)+select('year','Catalogue year',searchOptions.years.map(y=>[y,y]),s.filters.year)+select('genre','Listed genre',searchOptions.genres.map(g=>[g,g]),s.filters.genre)+select('runtime','Individual runtime',searchOptions.runtime,s.filters.runtime)+select('sort','Sort results',searchSortOptions.filter(([id])=>id!=='relevance'),s.sort,'Relevance')+'<button type="submit">Find movies</button></form><p>'+link(path,'Clear movie filters')+'</p><p role="status">'+s.total+' matching films · '+s.knownRuntime+' with listed runtimes · '+(s.total-s.knownRuntime)+' without listed runtimes · Page '+s.page+' of '+s.pages+'</p><div class="movie-grid">'+cards+'</div>'+(s.total?'':'<p>No movies match these filters.</p>')+(s.pages>1?'<nav class="search-pages" aria-label="Movie result pages">'+(s.page>1?link(href(s.page-1),'Previous page'):'')+'<span>Page '+s.page+' of '+s.pages+'</span>'+(s.page<s.pages?link(href(s.page+1),'Next page'):'')+'</nav>':'');
}
