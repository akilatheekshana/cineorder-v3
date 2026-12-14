import {detailFields,detailFlags} from "./detail-coverage.js";
export function coverageSelection(query={}){
 const field=detailFields.some(([id])=>id===query.type)?query.type:"";
 return {field,sort:query.sort==="gaps"?"gaps":query.sort==="name"?"name":"default"};
}
export function coverageDiscovery(rows,details,query={}){
 const {field,sort}=coverageSelection(query);
 const result=rows.map(row=>{
  const entries=row.entries||[row],missing=Object.fromEntries(detailFields.map(([id])=>[id,0]));
  for(const entry of entries){const flags=detailFlags(details[entry.id]);for(const [id] of detailFields)if(!flags[id])missing[id]++;}
  return {row,missing,gaps:Object.values(missing).reduce((a,b)=>a+b,0),slots:entries.length*detailFields.length};
 }).filter(r=>!field||r.missing[field]>0);
 const byName=(a,b)=>(a.row.name||a.row.title).localeCompare(b.row.name||b.row.title,"en")||a.row.id.localeCompare(b.row.id,"en");
 if(sort==="name")result.sort(byName);if(sort==="gaps")result.sort((a,b)=>(field?b.missing[field]-a.missing[field]:b.gaps-a.gaps)||byName(a,b));
 return result;
}
