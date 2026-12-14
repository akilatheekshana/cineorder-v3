// Derived browser-local custom route plan; never reads or writes storage directly.
export function privateRoutePlan(ids,items,completed,budget=180,breakMinutes=10,remainingOnly=false,expandSeasons=false){
 const limit=[30,45,60,90,120,180,240,360,480].includes(budget)?budget:180,pause=[0,5,10,15,20,30].includes(breakMinutes)?breakMinutes:10;
 const groups=[];let current=null,excluded=0,missing=0,overlap=0,expandedSeasons=0,expandedEpisodes=0,duplicatesOmitted=0,episodeExclusions=0;
 const selected=ids.map((id,i)=>({id,position:i+1,row:items.get(id)})).filter(({id})=>{if(remainingOnly&&completed.has(id)){excluded++;return false;}return true;});
 const selectedIds=new Set(selected.map(r=>r.id));
 const children=new Map();if(expandSeasons)for(const row of items.values()){if(!row.parent)continue;if(!children.has(row.parent))children.set(row.parent,[]);children.get(row.parent).push(row);}
 const expanded=selected.flatMap(entry=>{
  const episodes=children.get(entry.id);if(!expandSeasons||!episodes?.length||!/season/i.test(entry.row?.kind??''))return [entry];
  expandedSeasons++;
  return episodes.flatMap((row,i)=>{if(remainingOnly&&completed.has(row.id)){episodeExclusions++;return [];}if(selectedIds.has(row.id)){duplicatesOmitted++;return [];}expandedEpisodes++;return [{id:row.id,position:entry.position,episodePosition:i+1,row}];});
 });
 for(const {id,position,episodePosition,row} of expanded){
  const item={position,...(episodePosition?{episodePosition}:{}),label:row?.label||'Unavailable imported entry',href:row?.href||null};
  if(!expandSeasons&&row?.parent&&selectedIds.has(row.parent))overlap++;
  if(!row)missing++;
  const minutes=row&&!/season/i.test(row.kind)&&Number.isInteger(row.runtime)&&row.runtime>0&&row.runtime<=1440?row.runtime:null;
  if(minutes===null||minutes>limit){current=null;groups.push({state:minutes===null?'unresolved':'over-budget',items:[item],minutes,elapsed:minutes});continue;}
  if(!current||current.elapsed+pause+minutes>limit){current={state:'fits',items:[],minutes:0,elapsed:0};groups.push(current);}
  current.elapsed+=(current.items.length?pause:0)+minutes;current.minutes+=minutes;current.items.push(item);
 }
 return {limit,pause,groups,selected:selected.length,excluded,missing,overlap,expandSeasons,expandedSeasons,expandedEpisodes,duplicatesOmitted,episodeExclusions,plannedEntries:expanded.length,knownMinutes:groups.reduce((n,g)=>n+(g.minutes??0),0),knownElapsed:groups.reduce((n,g)=>n+(g.elapsed??0),0)};
}
// A deliberate local download of the rendered plan, not a progress backup.
export function privateRoutePlanText(plan,collection=false){
 const clean=v=>String(v??'').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g,' ');
 const lines=[collection?'Cineorder.Top — private collection session plan':'Cineorder.Top — private custom-route session plan','Created locally from your current route selection. Contains viewing choices and possible spoilers; share only intentionally.','Not a restorable backup, chronology or promise of availability.','Session limit: '+plan.limit+' min; break: '+plan.pause+' min.','Selected entries: '+plan.selected+'; completed excluded: '+plan.excluded+'; unavailable: '+plan.missing+'; overlapping episodes: '+plan.overlap+'.',...(plan.expandSeasons?['Expanded seasons: '+plan.expandedSeasons+'; expanded episodes: '+plan.expandedEpisodes+'; separately listed episodes omitted from expansion: '+plan.duplicatesOmitted+'; completed episodes omitted from expansion: '+plan.episodeExclusions+'; planned items: '+plan.plannedEntries+'.']:[]),'Known media minutes: '+plan.knownMinutes+'; known elapsed minutes: '+plan.knownElapsed+'. Unknown durations are not included in these totals.',''];
 for(const [i,group] of plan.groups.entries()){
  lines.push('SESSION '+(i+1)+' — '+(group.state==='fits'?'Fits budget':group.state==='over-budget'?'Exceeds budget':'Duration unresolved')+(group.elapsed===null?'':' · '+group.elapsed+' elapsed min'));
  for(const row of group.items){const href=typeof row.href==='string'&&/^\/(?:title|episode)\/[a-z0-9-]+$/.test(row.href)?' | '+row.href:'';lines.push('[ ] Position '+row.position+(row.episodePosition?' · Listed episode '+row.episodePosition:'')+' | '+clean(row.label)+href);}
  lines.push('');
 }
 if(!plan.groups.length)lines.push(plan.selected?'No remaining items in the derived plan.':'No selected entries.');return lines.join('\n')+'\n';
}
export function privateRoutePlanMarkup(collection=false){
 const options=(values,selected)=>values.map(n=>'<option value="'+n+'"'+(n===selected?' selected':'')+'>'+n+' minutes</option>').join('');
 const markup='<section class="tile"><h2>Plan your private route</h2><p class="muted">Group your custom sequence into viewing sessions on this device. Unknown durations and unavailable entries stay unresolved; Whole seasons and individual episodes may overlap unless you expand seasons. Expansion follows listed episode order, retains separately selected episode positions, and does not establish story chronology. No progress or order is changed.</p><label>Session limit <select id="private-route-budget" disabled>'+options([30,45,60,90,120,180,240,360,480],180)+'</select></label> <label>Between-item break <select id="private-route-break" disabled>'+options([0,5,10,15,20,30],10)+'</select></label> <label><input type="checkbox" id="private-route-remaining" disabled> Exclude completed entries</label> <label><input type="checkbox" id="private-route-expand" disabled> Expand seasons into listed episodes</label><p id="private-route-summary" role="status"></p><details class="private-route-disclosure"><summary>Reveal session entries (possible spoilers)</summary><ol id="private-route-sessions"></ol></details><p class="muted">The download contains your viewing choices and possible spoilers. It is generated on this device, not uploaded or a progress backup.</p><button type="button" id="private-route-export" disabled>Download private route plan (TXT)</button><p id="private-route-export-status" role="status"></p></section>';
 return collection?markup.replaceAll('id="private-route-','id="collection-plan-').replace('<h2>Plan your private route</h2>','<h3>Plan the selected collection</h3>').replace('Group your custom sequence','Group the selected collection in its saved entry order, across universes').replace('Download private route plan','Download private collection plan'):markup;
}
export function paintPrivateRoutePlan(ids,items,completed,available,collection=false){
 const get=key=>$('#'+(collection?'collection-plan-':'private-route-')+key);
 const budget=get('budget'),pause=get('break'),remaining=get('remaining'),summary=get('summary'),list=get('sessions'),exportButton=get('export'),exportStatus=get('export-status'),expand=get('expand');
 if(!budget||!pause||!remaining||!summary||!list)return;
 for(const control of [budget,pause,remaining,expand])if(control)control.disabled=!available;
 list.replaceChildren();if(exportButton){exportButton.disabled=true;exportButton.onclick=null;}if(exportStatus)exportStatus.textContent='';
 if(!available){summary.textContent='Local progress unavailable.';if(exportStatus)exportStatus.textContent='Local progress unavailable.';return;}
 const plan=privateRoutePlan(ids,items,completed,Number(budget.value),Number(pause.value),remaining.checked,!!expand?.checked);
 summary.textContent=plan.selected+' selected entries · '+plan.groups.length+' session groups · '+plan.knownMinutes+' known media min · '+plan.knownElapsed+' known elapsed min · '+plan.excluded+' completed excluded · '+plan.missing+' unavailable · '+plan.overlap+' episodes with parent season also selected. Known totals exclude unresolved items.'+(plan.expandSeasons?' '+plan.expandedSeasons+' seasons expanded · '+plan.expandedEpisodes+' expanded episodes · '+plan.duplicatesOmitted+' separately listed episodes retained at their original positions · '+plan.episodeExclusions+' completed episodes omitted from expansion · '+plan.plannedEntries+' planned items.':'');
 if(exportButton&&plan.selected){exportButton.disabled=false;exportButton.onclick=()=>{try{download(privateRoutePlanText(plan,collection),collection?'cineorder-private-collection-plan.txt':'cineorder-private-route-plan.txt','text/plain;charset=utf-8');if(exportStatus)exportStatus.textContent='Download requested. Keep your private plan safe.';}catch{if(exportStatus)exportStatus.textContent='Download failed. Your progress has not changed.';}};}
 for(const group of plan.groups){const li=document.createElement('li'),rows=document.createElement('ul');li.textContent=group.state==='fits'?group.elapsed+' elapsed min':group.state==='over-budget'?'Exceeds budget · '+group.elapsed+' min':'Duration unresolved';for(const item of group.items){const row=document.createElement('li');row.textContent='Position '+item.position+(item.episodePosition?' · Listed episode '+item.episodePosition:'')+' · ';if(item.href){const a=document.createElement('a');a.href=item.href;a.textContent=item.label;row.append(a);}else row.append(document.createTextNode(item.label));rows.append(row);}li.append(rows);list.append(li);}
}
// Construct catalogue-only rows for a collection without retaining private state.
export function collectionPlanInputs(rows,completedTitles,watchedEpisodes){
 const items=new Map(),completed=new Set(completedTitles),seen=new Set(watchedEpisodes);
 for(const r of rows){items.set(r.id,{id:r.id,label:r.label,kind:r.kind,runtime:r.runtime,href:'/title/'+encodeURIComponent(r.id)});
  for(const e of r.episodes){items.set(e.id,{id:e.id,label:r.label+' · '+e.label,kind:'Episode',runtime:e.runtime,parent:r.id,href:'/episode/'+encodeURIComponent(e.id)});if(seen.has(e.id))completed.add(e.id);}}
 return {items,completed};
}
export const privateRouteClient=collectionPlanInputs.toString()+'\n'+privateRoutePlan.toString()+'\n'+privateRoutePlanText.toString()+'\n'+paintPrivateRoutePlan.toString();
