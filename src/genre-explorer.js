// Curated navigation groups over exact source-listed genre labels; not a new classification.
import {searchCatalogue,searchOptions,normalizeFilters} from './search.js';
const definitions=[
 ['action','Action','Explore movement, pacing and the contrast between intimate and large-scale action.',['Action','Action film','Action comedy film','Action thriller','Action-adventure','Science fiction action film','Martial arts film','Kung fu film']],
 ['adventure','Adventure','Choose a setting you want to spend time in, then decide whether to follow a franchise or compare independent films.',['Adventure','Adventure film','Action-adventure','Treasure hunt film','Swashbuckler film','Pirate film']],
 ['science-fiction','Science fiction','Try comparing how films establish an imagined technology or world before moving into spectacle.',['Science Fiction','Science fiction','Science fiction film','Science fiction action film','Science fiction horror film','Military science fiction','Space opera','Cyberpunk','Biopunk','Speculative fiction film','Time-travel film']],
 ['fantasy','Fantasy','Allow time for each film to establish its own world and rules; a shared genre does not imply a shared fictional universe.',['Fantasy','Fantasy film','Fantasy comedy','High fantasy','Sword and sorcery film','Cinematic fairy tale']],
 ['comedy','Comedy','Compare humor across different film formats and tones. A comedy label alone does not establish an age recommendation.',['Comedy','Comedy film','Comedy drama','Comedy horror film','Action comedy film','Fantasy comedy','Black comedy film']],
 ['horror','Horror','Pick a separate evening for films whose atmosphere and suspense you want to explore; check the actual content guidance before viewing.',['Horror','Horror film','Science fiction horror film','Supernatural horror film','Religious horror','Ghost film','Werewolf film','Comedy horror film','Splatter film']],
 ['thriller','Thriller','Notice how each film builds anticipation between major events rather than judging it only by the ending.',['Thriller','Thriller film','Crime thriller film','Action thriller','Psychological thriller film','Techno-thriller','Suspense','Suspense film']],
 ['espionage','Espionage and heists','Compare the setup and payoff of plans and missions. Follow an individual franchise order when you want continuity.',['Spy film','Heist film']],
 ['monster','Creature and monster films','Compare scale, atmosphere and the use of surrounding environments; leave separate franchise timelines intact.',['Monster film','Alien invasion','Werewolf film']]
];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
export function genreIndex(titles,details){
 const films=titles.filter(({e})=>['Film','Animated film'].includes(e.kind));
 return definitions.map(([id,name,advice,labels])=>{const entries=films.flatMap(({g,e})=>{const matched=labels.filter(label=>(details[e.id]?.genres||[]).includes(label));return matched.length?[{g,e,matched}]:[];});return {id,name,advice,labels:[...labels],entries};});
}
export function genreSelection(group,query={}){
 const guides=[...new Map(group.entries.map(({g})=>[g.id,g.name]))].sort((a,b)=>a[1].localeCompare(b[1],'en'));
 const universe=guides.some(([id])=>id===query.universe)?query.universe:'',format=['Film','Animated film'].includes(query.type)?query.type:'',runtime=normalizeFilters({runtime:query.runtime}).runtime;
 const eligible=new Map(searchCatalogue('',{type:'film',universe,runtime}).map(r=>[r.id,r]));
 const entries=group.entries.filter(({e})=>eligible.has(e.id)&&(!format||e.kind===format)).map(r=>({...r,runtime:eligible.get(r.e.id).runtime})).sort((a,b)=>a.e.year-b.e.year||a.e.title.localeCompare(b.e.title,'en')||a.e.id.localeCompare(b.e.id,'en'));
 return {guides,universe,format,runtime,entries,known:entries.filter(r=>r.runtime>0).length};
}
const note='<p class="muted">Original editorial browsing groups using exact existing genre labels. Groups overlap; membership is not an independent classification, complete genre catalogue, age guidance or availability claim. Films without matching labels are not inferred into a group.</p>';
export function genreHub(groups){
 const max=Math.max(1,...groups.map(g=>g.entries.length)),unique=new Set(groups.flatMap(g=>g.entries.map(r=>r.e.id))).size;
 return '<h1>Explore movie genres</h1>'+note+'<p>'+groups.length+' curated browsing groups · '+unique+' distinct films represented.</p><div class="genre-grid">'+groups.map(g=>'<article class="tile genre-card"><h2>'+link('/genres/'+g.id,g.name)+'</h2><p>'+esc(g.advice)+'</p><p>'+g.entries.length+' matching films · '+new Set(g.entries.map(r=>r.g.id)).size+' universe guides</p><meter min="0" max="'+max+'" value="'+g.entries.length+'" aria-label="Films in '+esc(g.name)+' group"></meter></article>').join('')+'</div><p>'+link('/movies','Browse all selected films')+' · '+link('/film-journeys','Curated film journeys')+'</p>';
}
export function genrePage(group,query={}){
 const s=genreSelection(group,query),select=(name,label,items,value)=>'<label>'+label+' <select name="'+name+'"><option value="">All</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 const grouped=new Map();for(const r of s.entries){if(!grouped.has(r.g.id))grouped.set(r.g.id,{name:r.g.name,rows:[]});grouped.get(r.g.id).rows.push(r);}
 return '<h1>'+esc(group.name)+' — movie genre explorer</h1>'+note+'<p>'+esc(group.advice)+'</p><p>'+link('/genres','All genre groups')+' · '+link('/movies','Movie discovery')+'</p><details class="tile"><summary>Exact catalogue labels included in this group</summary><ul>'+group.labels.map(label=>'<li>'+link('/movies?genre='+encodeURIComponent(label),label)+'</li>').join('')+'</ul></details><form class="credit-filters" action="/genres/'+esc(group.id)+'" method="get">'+select('universe','Universe',s.guides,s.universe)+select('type','Film format',[['Film','Film'],['Animated film','Animated film']],s.format)+select('runtime','Individual runtime',searchOptions.runtime,s.runtime)+'<button type="submit">Filter films</button></form><p>'+link('/genres/'+group.id,'Clear filters')+'</p><p role="status">'+s.entries.length+' of '+group.entries.length+' films · '+s.known+' with listed runtimes · '+(s.entries.length-s.known)+' without listed runtimes</p><div class="genre-grid">'+[...grouped].sort((a,b)=>a[1].name.localeCompare(b[1].name,'en')).map(([id,g])=>'<section class="tile genre-card"><h2>'+link('/movies/'+id,g.name)+'</h2><ul class="genre-films">'+g.rows.map(({e,matched,runtime})=>'<li>'+link('/title/'+e.id,e.title)+'<span>'+esc(e.year)+' · '+esc(e.kind)+' · '+(runtime?runtime+' min (source listing)':'Runtime not populated')+'</span><small>Matched labels: '+esc(matched.join(', '))+'</small></li>').join('')+'</ul></section>').join('')+'</div>'+(s.entries.length?'':'<p>No films match these filters.</p>');
}
