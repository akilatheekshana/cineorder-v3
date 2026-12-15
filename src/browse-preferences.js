// Presentation only. No persistence or network operations.
export function searchSort(value){return ['name','newest','oldest','shortest','longest'].includes(value)?value:'relevance';}
export function sortSearchResults(rows,value){
 const sort=searchSort(value),out=[...rows],name=(a,b)=>a.label.localeCompare(b.label,'en')||a.id.localeCompare(b.id,'en');
 if(sort==='name')out.sort(name);
 if(sort==='newest'||sort==='oldest')out.sort((a,b)=>Number(!Number.isFinite(a.year))-Number(!Number.isFinite(b.year))||(Number.isFinite(a.year)&&Number.isFinite(b.year)?(sort==='newest'?b.year-a.year:a.year-b.year):0)||name(a,b));
 if(sort==='shortest'||sort==='longest'){const known=r=>Number.isFinite(r.runtime)&&r.runtime>0;out.sort((a,b)=>Number(!known(a))-Number(!known(b))||(known(a)&&known(b)?(sort==='shortest'?a.runtime-b.runtime:b.runtime-a.runtime):0)||name(a,b));}
 return out;
}
export const watchlistStatuses=Object.freeze([['all','All tracked titles'],['watching','Watching'],['planned','Planned'],['paused','Paused'],['dropped','Dropped'],['completed','Completed']]);
export function watchlistStatus(value){return watchlistStatuses.some(([id])=>id===value)?value:'all';}
export function watchlistUniverse(value,rows){return typeof value==='string'&&rows.some(r=>r.guide===value)?value:'';}
// This function is also embedded in the existing browser script; it has no external dependencies.
export function filterTrackedTitles(rows,options,statusOf,latest){
 const normalize=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('en');
 const q=normalize(typeof options.q==='string'?Array.from(options.q.slice(0,240).toWellFormed()).slice(0,120).join(''):'').trim().split(/\s+/).filter(Boolean);
 const status=['watching','planned','paused','dropped','completed'].includes(options.status)?options.status:'all';
 const guide=rows.some(r=>r.guide===options.guide)?options.guide:'';
 const sort=['name','universe'].includes(options.sort)?options.sort:'recent';
 const name=(a,b)=>a.label.localeCompare(b.label,'en')||a.id.localeCompare(b.id,'en');
 const result=rows.filter(r=>statusOf(r)&&(status==='all'||statusOf(r)===status)&&(!guide||r.guide===guide)&&q.every(t=>normalize(r.label+' '+r.universe).includes(t)));
 return result.sort((a,b)=>sort==='name'?name(a,b):sort==='universe'?a.universe.localeCompare(b.universe,'en')||name(a,b):latest(b).localeCompare(latest(a))||name(a,b));
}
export function previewDescription(title,guide){
 const label=Array.from(String(title??'').toWellFormed().replace(/\s+/g,' ').trim()).slice(0,88).join('');
 const descriptions={
 'Discover cinematic universes':'Explore cinematic universes, browse watch orders and track viewing progress locally.',
 'Universes':'Browse universe guides, find titles by name and compare release and story orders.',
 'Watch-order studio':'Choose a universe and explore release, story, films-only and custom viewing routes.',
 'My watchlist':'Explore your tracked titles, saved guides and local viewing progress. No account required.',
 'Search':'Find films, seasons, episodes, people and universes using catalogue search and filters.',
 'Release radar':'Review selected announced release schedules, source references and recheck status. Availability is not verified.',
 'Catalogue coverage':'Review populated and unfilled title and episode metadata slots. Field presence is not factual verification.',
 'Progress data vault':'Manage local viewing-progress backups, imports and recovery in your browser.'
 };
 const universe=typeof guide?.name==='string'?Array.from(guide.name.toWellFormed()).slice(0,48).join(''):'';
 const purpose=Object.hasOwn(descriptions,label)?descriptions[label]:label.endsWith(' catalogue coverage')?'Review detailed metadata field presence and episode coverage. Unfilled fields may not apply; verification remains pending.':universe?(label===guide.name?'Explore this universe’s release and story orders, year and title-type filters, source-labelled title references and local progress.':'Explore catalogue references in '+universe+'. Source verification remains in progress.'):'Explore cinematic watch orders, catalogue references and local viewing progress on Cineorder.Top.';
 return Array.from((label?label+' — ':'')+purpose).slice(0,180).join('');
}

// Public preview metadata uses only route-owned facts, never query or personal state.
export function detailPreviewDescription(guide,entry,episode=null,facts={},listedEpisodes=0){
 const clean=(v,n=180)=>Array.from(String(v??'').toWellFormed().replace(/\s+/g,' ').trim()).slice(0,n).join('');
 const title=clean(entry.title,70),name=clean(guide.name,45);
 let text=episode?`${title} · ${clean(episode.label,35)} — Episode reference in ${name}.`:`${title} (${Number.isInteger(entry.year)?entry.year:'year unverified'}) — ${clean(entry.kind,22)} — catalogue references in ${name}.`;
 // Keep the route identity first. Append complete recorded facts only if they fit.
 const append=clause=>{if(Array.from(text+' '+clause).length<=180)text+=' '+clause;};
 if(episode){
  if(typeof episode.name==='string'&&episode.name.trim()&&episode.name!==episode.label)append(`Listed episode name: ${clean(episode.name)}.`);
 }else{
  if(Number.isSafeInteger(listedEpisodes)&&listedEpisodes>0)append(`${listedEpisodes} listed ${listedEpisodes===1?'episode':'episodes'}.`);
  if(Array.isArray(facts.genres)&&facts.genres.length&&facts.genres.every(v=>typeof v==='string'&&v.trim())){
   const genres=facts.genres.map(v=>clean(v));
   for(let n=genres.length;n>=1;n--){const clause=`Listed genres${n===genres.length?':':' include:'} ${genres.slice(0,n).join(', ')}.`;if(Array.from(text+' '+clause).length<=180){append(clause);break;}}
  }
 }
 append('Explore source-labelled details and viewing order.');
 return clean(text,180);
}
