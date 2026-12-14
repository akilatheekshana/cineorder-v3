// Editorial featured selection, not popularity, release availability or a canon claim.
export const featuredGuideIds=Object.freeze(["avatar","middle-earth","star-wars","dc-extended-universe","wizarding-world","john-wick"]);
export function featuredGuides(catalogue){const byId=new Map(catalogue.map(g=>[g.id,g]));return featuredGuideIds.map(id=>byId.get(id)).filter(g=>g&&!g.url);}
// Keep only the fields consumed by the homepage's local discovery renderer.
// Preserve title IDs, ordering and episode IDs; the full watchlist payload is independent.
export function homeDiscoveryRows(rows){
 return rows.map(({id,label,universe,guide,episodes})=>({id,label,universe,guide,episodes:episodes.map(({id})=>({id}))}));
}
