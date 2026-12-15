// Server-rendered discovery filters. No storage, network, catalogue or progress mutation.
import {releasePlannerOptions,releaseHorizon,horizonChoices} from './release-planner.js';
import {titleBrowseHref,titleBrowseOrder,titleBrowseView} from './title-browse.js';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const types=[['','All title types'],['film','Films'],['season','TV / animated seasons'],['short','Shorts'],['alternate','Alternate cuts'],['other','Other entries']];
const states=[['upcoming','Upcoming schedules'],['passed','Passed dates'],['recheck','Needs recheck'],['all','All recorded announcements']];
const normal=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('en');
export function guideTitleFilters(input={}){
 const q=typeof input.q==='string'?Array.from(input.q.slice(0,240).toWellFormed()).slice(0,120).join('').trim().replace(/\s+/g,' '):'';
 const type=types.some(([id])=>id===input.type)?input.type:'';
 const year=typeof input.year==='string'&&/^\d{4}$/.test(input.year)?input.year:'';
 return {q,type,year};
}
export function guideTitleType(entry){
 const kind=String(entry.kind??'').toLowerCase();
 if(kind.includes('alternate'))return 'alternate';
 if(kind.includes('season'))return 'season';
 if(kind.includes('short'))return 'short';
 if(kind.includes('film'))return 'film';
 return 'other';
}
export function guideTitleRows(entries,input={}){
 const {q,type,year}=guideTitleFilters(input),terms=normal(q).split(' ').filter(Boolean);
 return entries.map((entry,index)=>({entry,index})).filter(({entry})=>(!type||guideTitleType(entry)===type)&&(!year||String(entry.year)===year)&&terms.every(t=>normal(entry.title).includes(t)));
}
export function guideBrowseHref(id,order,view,input={}){
 const {q,type,year}=guideTitleFilters(input);
 return titleBrowseHref(id,order,view)+(q?'&q='+encodeURIComponent(q):'')+(type?'&type='+encodeURIComponent(type):'')+(year?'&year='+year:'');
}
export function renderGuideTitleBrowser(g,entries,order,view,input,renderRow){
 const filters=guideTitleFilters(input),{q,type,year}=filters,rows=guideTitleRows(entries,filters),active=!!(q||type||year);
 const years=[...new Set(entries.map(e=>String(e.year)).filter(y=>/^\d{4}$/.test(y)))].sort();if(year&&!years.includes(year))years.push(year);
 const base='/guides/'+encodeURIComponent(g.id)+'.html';
 const form='<form class="guide-title-filters" action="'+escape(base)+'#title-browser" method="get"><input type="hidden" name="order" value="'+titleBrowseOrder(order)+'"><input type="hidden" name="view" value="'+titleBrowseView(view)+'"><label class="tracking-status">Find a title <input type="search" name="q" maxlength="120" value="'+escape(q)+'" placeholder="Title name"></label> <label class="tracking-status">Title type <select name="type">'+types.map(([id,label])=>'<option value="'+id+'"'+(id===type?' selected':'')+'>'+label+'</option>').join('')+'</select></label> <label class="tracking-status">Release year <select name="year"><option value="">All years</option>'+years.map(y=>'<option value="'+y+'"'+(year===y?' selected':'')+'>'+y+'</option>').join('')+'</select></label> <button type="submit">Filter titles</button>'+(active?' <a href="'+escape(guideBrowseHref(g.id,order,view))+'#title-browser">Clear title filters</a>':'')+'</form>';
 return '<section id="title-browser" aria-labelledby="title-browser-heading"><div class="title-browser-toolbar"><div><h2 id="title-browser-heading">Watch-order titles</h2><p class="muted">'+(active?rows.length+' of '+entries.length:entries.length)+' entries · '+(order==='chronological'?'Selected story order':'Release order')+'</p></div><nav class="orders" aria-label="Title display layout">'+[['list','Compact list'],['grid','Poster grid']].map(([id,label])=>'<a href="'+escape(guideBrowseHref(g.id,order,id,filters))+'#title-browser"'+(view===id?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav></div>'+form+'<p class="muted title-browser-note">Decorative artwork, not official posters. Numbered entries follow the selected watch order; changing layout or filtering does not change your progress.</p>'+(rows.length?'<ol class="entries title-browser '+(view==='grid'?'title-grid':'title-list')+'" aria-label="Selected watch order" role="list">'+rows.map(({entry,index})=>renderRow(g,entry,index)).join('')+'</ol>':'<p class="notice">'+(active?'No titles match these filters.':'No titles in this guide yet.')+'</p>')+'</section>';
}
export function releaseUniverse(value,records){
 return typeof value==='string'&&records.some(r=>r.guide===value)?value:'';
}
export function releaseFilterRows(rows,value,records){
 const id=releaseUniverse(value,records);
 return id?rows.filter(r=>r.guide===id):rows.slice();
}
export function releaseRadarHref(view,universe='',options={}){
 const state=states.some(([id])=>id===view)?view:'upcoming';
 const params=new URLSearchParams();if(state!=='upcoming')params.set('view',state);if(universe)params.set('universe',universe);for(const key of ['year','precision','evidence','region'])if(options[key])params.set(key,options[key]);if(releaseHorizon(options.horizon))params.set('horizon',options.horizon);
 return '/release-radar'+(params.size?'?'+params.toString():'');
}
export function renderReleaseNavigation(view,universe,records,guides,query={}){
 const options={...releasePlannerOptions(query,records),horizon:releaseHorizon(query.horizon)};
 const select=(key,label,choices)=>'<label class="tracking-status">'+escape(label)+' <select name="'+key+'">'+[['','All'],...choices].map(([id,text])=>'<option value="'+escape(id)+'"'+(id===options[key]?' selected':'')+'>'+escape(text)+'</option>').join('')+'</select></label>';
 const selected=releaseUniverse(universe,records);
 const ids=[...new Set(records.map(r=>r.guide))];
 const choices=ids.map(id=>[id,guides.find(g=>g.id===id)?.name??id]).sort((a,b)=>a[1].localeCompare(b[1],'en')||a[0].localeCompare(b[0],'en'));
 return '<nav class="orders" aria-label="Release radar filter">'+states.map(([id,label])=>'<a href="'+escape(releaseRadarHref(id,selected,options))+'"'+(view===id?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav><form class="release-planner-filters" action="/release-radar" method="get"><input type="hidden" name="view" value="'+escape(states.some(([id])=>id===view)?view:'upcoming')+'"><label class="tracking-status">Release universe <select name="universe"><option value=""'+(!selected?' selected':'')+'>All universes</option>'+choices.map(([id,label])=>'<option value="'+escape(id)+'"'+(id===selected?' selected':'')+'>'+escape(label)+'</option>').join('')+'</select></label>'+select('year','Announced year',options.years.map(y=>[y,y]))+select('precision','Date precision',[['day','Exact announced day'],['month','Month only']])+select('evidence','Source evidence',[['page','Retrieved official page'],['indexed','Indexed official result']])+select('region','Recorded territory (not local availability)',options.regions.map(r=>[r,r]))+select('horizon','Planning window (UTC)',horizonChoices)+' <button type="submit">Filter releases</button>'+(selected?' <a href="'+escape(releaseRadarHref(view,'',options))+'">Clear universe filter</a>':'')+(options.year||options.precision||options.evidence||options.region||options.horizon?' <a href="'+escape(releaseRadarHref(view,selected))+'">Clear schedule filters</a>':'')+'</form>';
}
