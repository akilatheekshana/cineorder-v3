import {seriesSessionPanel} from "./series-session.js";
// Browse existing season records by exact inherited series label within each guide and format.
// This is navigation grouping, not a new series identifier, chronology or canon assertion.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
const validRuntime=v=>Number.isInteger(v)&&v>0&&v<=1440;
export function seriesIndex(titles,episodesFor,episodeFacts){
 const groups=new Map();
 for(const {g,e} of titles){if(!/season/i.test(e.kind))continue;const match=/^(.*) — Season ([1-9][0-9]*)$/.exec(e.title),name=match?match[1]:e.title,number=match?Number(match[2]):null,key=JSON.stringify([g.id,e.kind,name]);
  if(!groups.has(key))groups.set(key,{name,guide:g.id,universe:g.name,kind:e.kind,seasons:[]});
  const episodes=episodesFor(e.id).map(ep=>({id:ep.id,label:ep.label||'Episode '+ep.number,runtime:validRuntime(episodeFacts[ep.id]?.runtime)?episodeFacts[ep.id].runtime:null}));
  groups.get(key).seasons.push({id:e.id,title:e.title,number,year:e.year,episodes});
 }
 return [...groups.values()].map(g=>{const seasons=g.seasons.sort((a,b)=>(a.number??0)-(b.number??0)||a.year-b.year||a.id.localeCompare(b.id,'en')),episodes=seasons.flatMap(s=>s.episodes);return {...g,id:seasons[0].id,seasons,episodeCount:episodes.length,knownMinutes:episodes.reduce((n,e)=>n+(e.runtime||0),0),runtimeKnown:episodes.filter(e=>e.runtime!==null).length};}).sort((a,b)=>a.name.localeCompare(b.name,'en')||a.guide.localeCompare(b.guide,'en')||a.id.localeCompare(b.id,'en'));
}
export function seriesSelection(index,query={}){
 const guides=[...new Map(index.map(g=>[g.guide,g.universe]))].sort((a,b)=>a[1].localeCompare(b[1],'en')),kinds=[...new Set(index.map(g=>g.kind))].sort(),universe=guides.some(([id])=>id===query.universe)?query.universe:'',type=kinds.includes(query.type)?query.type:'';
 return {guides,kinds,universe,type,groups:index.filter(g=>(!universe||g.guide===universe)&&(!type||g.kind===type))};
}
const notice='<p class="muted">Selected season records grouped by exact inherited series label within one universe and format. Counts describe this catalogue only, not complete series coverage, release availability or verified story chronology. Viewing progress remains attached to the original season and episode records.</p>';
export function seriesHub(index,query={}){
 const s=seriesSelection(index,query),select=(name,label,items,value)=>'<label>'+label+' <select name="'+name+'"><option value="">All</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 return '<h1>Explore television series</h1>'+notice+'<form class="credit-filters" action="/series" method="get">'+select('universe','Universe',s.guides,s.universe)+select('type','Format',s.kinds.map(k=>[k,k]),s.type)+'<button type="submit">Filter series</button></form><p>'+link('/series','Clear series filters')+' · '+link('/search?type=episode','Search episodes')+'</p><p role="status">'+s.groups.length+' matching series groups · '+s.groups.reduce((n,g)=>n+g.seasons.length,0)+' season records · '+s.groups.reduce((n,g)=>n+g.episodeCount,0)+' listed episodes</p><div class="series-grid">'+s.groups.map(g=>'<article class="tile series-card"><p class="eyebrow">'+esc(g.universe+' · '+g.kind)+'</p><h2>'+link('/series/'+g.id,g.name)+'</h2><p>'+g.seasons.length+' season records · '+g.episodeCount+' listed episodes</p><p>'+link('/guides/'+g.guide+'.html','Universe guide')+'</p></article>').join('')+'</div>'+(s.groups.length?'':'<p>No series groups match both filters.</p>');
}
export function seriesPage(g,query={}){
 return '<h1>'+esc(g.name)+' — series guide</h1>'+notice+'<p>'+link('/series','All television series')+' · '+link('/guides/'+g.guide+'.html',g.universe+' universe guide')+'</p><section class="tile series-summary" aria-label="Listed series coverage"><h2>Listed season and episode coverage</h2><dl><div><dt>Season records</dt><dd>'+g.seasons.length+'</dd></div><div><dt>Listed episodes</dt><dd>'+g.episodeCount+'</dd></div><div><dt>Known episode minutes</dt><dd>'+g.knownMinutes+'</dd></div><div><dt>Episodes without runtime</dt><dd>'+(g.episodeCount-g.runtimeKnown)+'</dd></div></dl><p class="muted">Known minutes are a subtotal of listed episode runtimes only; season totals and breaks are excluded.</p></section><div class="series-grid">'+g.seasons.map(s=>'<article class="tile series-card"><p class="eyebrow">'+esc(s.year)+' · inherited year</p><h2>'+link('/title/'+s.id,s.title)+'</h2><p>'+s.episodes.length+' listed episodes</p>'+(s.episodes.length?'<details><summary>Browse numbered episode records</summary><ol class="results">'+s.episodes.map(ep=>'<li>'+link('/episode/'+ep.id,ep.label)+(ep.runtime===null?' · Runtime not populated':' · '+ep.runtime+' min (source listing)')+'</li>').join('')+'</ol></details>':'<p>No episode list populated.</p>')+'<p>'+link('/title/'+s.id,'Open season details and progress')+'</p></article>').join('')+'</div>'+seriesSessionPanel(g,query);
}
