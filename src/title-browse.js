// Layout preference is URL-only; it never changes progress or catalogue order.
export function titleBrowseView(value){return value==="grid"?"grid":"list";}
export function titleBrowseOrder(value){return value==="chronological"?"chronological":"release";}
export function titleBrowseHref(guideId,order,view){
 return "/guides/"+encodeURIComponent(guideId)+".html?order="+titleBrowseOrder(order)+"&view="+titleBrowseView(view);
}
export function titleBrowseEntries(guide,order){
 return titleBrowseOrder(order)==="chronological"?guide.chron.map(i=>guide.entries[i]):guide.entries;
}
