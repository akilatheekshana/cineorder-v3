// Sort only presentation; never mutate catalogue or viewing-order identity.
export function catalogueSort(value){return ['name','size'].includes(value)?value:'default';}
export function sortUniverses(catalogue,value){
 const sort=catalogueSort(value),rows=[...catalogue];
 const name=(a,b)=>a.name.localeCompare(b.name,'en')||a.id.localeCompare(b.id,'en');
 if(sort==='name')rows.sort(name);
 if(sort==='size')rows.sort((a,b)=>Number(!!a.url)-Number(!!b.url)||(b.entries?.length||0)-(a.entries?.length||0)||name(a,b));
 return rows;
}
export function catalogueLayoutHref(mode,sort){return '/universes?mode='+(mode==='list'?'list':'grid')+(catalogueSort(sort)==='default'?'':'&sort='+catalogueSort(sort));}
