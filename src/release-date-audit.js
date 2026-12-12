// Date evidence comparison only: never silently reorder or imply a single release region.
import {details} from "./editorial.js";
export function releaseDateAudit(entries, facts=details){
 const dated=entries.map(e=>({id:e.id,title:e.title,date:facts[e.id]?.date||null,label:facts[e.id]?.dateLabel||"Source listing"}));
 const valid=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const missing=dated.filter(e=>!valid(e.date)),known=dated.filter(e=>valid(e.date)),inversions=[];
 for(let i=0;i<known.length;i++)for(let j=i+1;j<known.length;j++)if(known[i].date>known[j].date)inversions.push({earlierInGuide:known[i],laterInGuide:known[j]});
 return {total:dated.length,dated:known.length,missing,inversions};
}
