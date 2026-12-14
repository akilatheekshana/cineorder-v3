// Presentation only; counts describe the current filtered set, not the entire catalogue.
export const searchSortOptions=Object.freeze([['relevance','Relevance'],['name','Title A–Z'],['newest','Newest known year'],['oldest','Oldest known year'],['shortest','Shortest known runtime'],['longest','Longest known runtime']]);
export function searchResultSummary(rows,types){
 const counts=new Map(types.map(([id,label])=>[id,{id,label,count:0}]));let knownRuntime=0,unknownRuntime=0;
 for(const row of rows){const group=counts.get(row.type);if(group)group.count++;
  if(['film','episode','short','alternate'].includes(row.type)){if(Number.isFinite(row.runtime)&&row.runtime>0)knownRuntime++;else unknownRuntime++;}}
 return {groups:[...counts.values()].filter(r=>r.count),knownRuntime,unknownRuntime};
}
