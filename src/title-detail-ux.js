// Navigation is based on existing catalogue order and documented episode numbering only.
export function sequenceNeighbours(rows,id){
 if(!Array.isArray(rows))return {previous:null,next:null,index:-1,total:0};
 const index=rows.findIndex(r=>r.id===id);
 return {previous:index>0?rows[index-1]:null,next:index>=0&&index+1<rows.length?rows[index+1]:null,index,total:rows.length};
}
export function nearbyTitles(guide,id){
 const rows=guide?.entries||[],n=sequenceNeighbours(rows,id);
 if(n.index<0)return [];
 return [n.previous,n.next].filter(Boolean);
}
export function castNames(value){return Array.isArray(value)?value.filter(v=>typeof v==="string"&&v.trim()):[];}

export function isCastLabel(label){return typeof label==="string"&&["Selected cast","Selected season cast","Selected episode cast"].some(prefix=>label===prefix||label.startsWith(prefix+" ("));}
