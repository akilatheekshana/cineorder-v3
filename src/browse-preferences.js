// Presentation only. No persistence or network operations.
export function searchSort(value){return ['name','newest','oldest'].includes(value)?value:'relevance';}
export function sortSearchResults(rows,value){
 const sort=searchSort(value),out=[...rows],name=(a,b)=>a.label.localeCompare(b.label,'en')||a.id.localeCompare(b.id,'en');
 if(sort==='name')out.sort(name);
 if(sort==='newest'||sort==='oldest')out.sort((a,b)=>Number(!Number.isFinite(a.year))-Number(!Number.isFinite(b.year))||(Number.isFinite(a.year)&&Number.isFinite(b.year)?(sort==='newest'?b.year-a.year:a.year-b.year):0)||name(a,b));
 return out;
}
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
export function previewDescription(title){
 const label=Array.from(String(title??'').toWellFormed().replace(/\s+/g,' ').trim()).slice(0,88).join('');
 return (label?label+' — ':'')+'Explore cinematic watch orders, catalogue references and local viewing progress on Cineorder.Top.';
}
