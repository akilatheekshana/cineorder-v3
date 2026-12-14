// In-memory indexes for the static local catalogue. No request data is retained.
export function buildEpisodeIndex(episodes){
 const parents=new Map(),ids=new Map();
 for(const ep of episodes){if(!ids.has(ep.id))ids.set(ep.id,ep);if(!parents.has(ep.parentId))parents.set(ep.parentId,[]);parents.get(ep.parentId).push(ep);}
 for(const list of parents.values())list.sort((a,b)=>a.number-b.number);
 return {forParent:id=>(parents.get(id)||[]).slice(),byId:id=>ids.get(id)};
}
// Select the narrowest existing bucket; callers still apply every original predicate.
// Bucket order follows the original index, so tie handling and ranking do not change.
export function buildFacetIndex(rows,facets){
 const maps=new Map(Object.entries(facets).map(([key,values])=>{
  const buckets=new Map();for(const row of rows)for(const value of new Set(values(row))){const id=String(value);if(!buckets.has(id))buckets.set(id,[]);buckets.get(id).push(row);}return [key,buckets];
 }));
 return filters=>{let candidates=rows;for(const [key,buckets] of maps){if(!filters[key])continue;const bucket=buckets.get(String(filters[key]));if(!bucket)return [];if(bucket.length<candidates.length)candidates=bucket;}return candidates.slice();};
}
