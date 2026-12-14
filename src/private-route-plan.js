// Derived browser-local custom route plan; never reads or writes storage directly.
export function privateRoutePlan(ids,items,completed,budget=180,breakMinutes=10,remainingOnly=false){
 const limit=[30,45,60,90,120,180,240,360,480].includes(budget)?budget:180,pause=[0,5,10,15,20,30].includes(breakMinutes)?breakMinutes:10;
 const groups=[];let current=null,excluded=0,missing=0,overlap=0;
 const selected=ids.map((id,i)=>({id,position:i+1,row:items.get(id)})).filter(({id})=>{if(remainingOnly&&completed.has(id)){excluded++;return false;}return true;});
 const selectedIds=new Set(selected.map(r=>r.id));
 for(const {id,position,row} of selected){
  const item={position,label:row?.label||'Unavailable imported entry',href:row?.href||null};
  if(row?.parent&&selectedIds.has(row.parent))overlap++;
  if(!row)missing++;
  const minutes=row&&!/season/i.test(row.kind)&&Number.isInteger(row.runtime)&&row.runtime>0&&row.runtime<=1440?row.runtime:null;
  if(minutes===null||minutes>limit){current=null;groups.push({state:minutes===null?'unresolved':'over-budget',items:[item],minutes,elapsed:minutes});continue;}
  if(!current||current.elapsed+pause+minutes>limit){current={state:'fits',items:[],minutes:0,elapsed:0};groups.push(current);}
  current.elapsed+=(current.items.length?pause:0)+minutes;current.minutes+=minutes;current.items.push(item);
 }
 return {limit,pause,groups,selected:selected.length,excluded,missing,overlap,knownMinutes:groups.reduce((n,g)=>n+(g.minutes??0),0),knownElapsed:groups.reduce((n,g)=>n+(g.elapsed??0),0)};
}
// A deliberate local download of the rendered plan, not a progress backup.
export function privateRoutePlanText(plan){
 const clean=v=>String(v??'').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g,' ');
 const lines=['Cineorder.Top — private custom-route session plan','Created locally from your current route selection. Contains viewing choices and possible spoilers; share only intentionally.','Not a restorable backup, chronology or promise of availability.','Session limit: '+plan.limit+' min; break: '+plan.pause+' min.','Selected entries: '+plan.selected+'; completed excluded: '+plan.excluded+'; unavailable: '+plan.missing+'; overlapping episodes: '+plan.overlap+'.','Known media minutes: '+plan.knownMinutes+'; known elapsed minutes: '+plan.knownElapsed+'. Unknown durations are not included in these totals.',''];
 for(const [i,group] of plan.groups.entries()){
  lines.push('SESSION '+(i+1)+' — '+(group.state==='fits'?'Fits budget':group.state==='over-budget'?'Exceeds budget':'Duration unresolved')+(group.elapsed===null?'':' · '+group.elapsed+' elapsed min'));
  for(const row of group.items){const href=typeof row.href==='string'&&/^\/(?:title|episode)\/[a-z0-9-]+$/.test(row.href)?' | '+row.href:'';lines.push('[ ] Position '+row.position+' | '+clean(row.label)+href);}
  lines.push('');
 }
 if(!plan.groups.length)lines.push('No selected entries.');return lines.join('\n')+'\n';
}
export function privateRoutePlanMarkup(){
 const options=(values,selected)=>values.map(n=>'<option value="'+n+'"'+(n===selected?' selected':'')+'>'+n+' minutes</option>').join('');
 return '<section class="tile"><h2>Plan your private route</h2><p class="muted">Group your custom sequence into viewing sessions on this device. Unknown durations and unavailable entries stay unresolved; whole seasons and individual episodes may overlap. No progress or order is changed.</p><label>Session limit <select id="private-route-budget" disabled>'+options([30,45,60,90,120,180,240,360,480],180)+'</select></label> <label>Between-item break <select id="private-route-break" disabled>'+options([0,5,10,15,20,30],10)+'</select></label> <label><input type="checkbox" id="private-route-remaining" disabled> Exclude completed entries</label><p id="private-route-summary" role="status"></p><details class="private-route-disclosure"><summary>Reveal session entries (possible spoilers)</summary><ol id="private-route-sessions"></ol></details><p class="muted">The download contains your viewing choices and possible spoilers. It is generated on this device, not uploaded or a progress backup.</p><button type="button" id="private-route-export" disabled>Download private route plan (TXT)</button><p id="private-route-export-status" role="status"></p></section>';
}
export function paintPrivateRoutePlan(ids,items,completed,available){
 const budget=$('#private-route-budget'),pause=$('#private-route-break'),remaining=$('#private-route-remaining'),summary=$('#private-route-summary'),list=$('#private-route-sessions'),exportButton=$('#private-route-export'),exportStatus=$('#private-route-export-status');
 if(!budget||!pause||!remaining||!summary||!list)return;
 for(const control of [budget,pause,remaining])control.disabled=!available;
 list.replaceChildren();if(exportButton){exportButton.disabled=true;exportButton.onclick=null;}if(exportStatus)exportStatus.textContent='';
 if(!available){summary.textContent='Local progress unavailable.';if(exportStatus)exportStatus.textContent='Local progress unavailable.';return;}
 const plan=privateRoutePlan(ids,items,completed,Number(budget.value),Number(pause.value),remaining.checked);
 summary.textContent=plan.selected+' selected entries · '+plan.groups.length+' session groups · '+plan.knownMinutes+' known media min · '+plan.knownElapsed+' known elapsed min · '+plan.excluded+' completed excluded · '+plan.missing+' unavailable · '+plan.overlap+' episodes with parent season also selected. Known totals exclude unresolved items.';
 if(exportButton&&plan.selected){exportButton.disabled=false;exportButton.onclick=()=>{try{download(privateRoutePlanText(plan),'cineorder-private-route-plan.txt','text/plain;charset=utf-8');if(exportStatus)exportStatus.textContent='Download requested. Keep your private plan safe.';}catch{if(exportStatus)exportStatus.textContent='Download failed. Your progress has not changed.';}};}
 for(const group of plan.groups){const li=document.createElement('li'),rows=document.createElement('ul');li.textContent=group.state==='fits'?group.elapsed+' elapsed min':group.state==='over-budget'?'Exceeds budget · '+group.elapsed+' min':'Duration unresolved';for(const item of group.items){const row=document.createElement('li');row.textContent='Position '+item.position+' · ';if(item.href){const a=document.createElement('a');a.href=item.href;a.textContent=item.label;row.append(a);}else row.append(document.createTextNode(item.label));rows.append(row);}li.append(rows);list.append(li);}
}
export const privateRouteClient=privateRoutePlan.toString()+'\n'+privateRoutePlanText.toString()+'\n'+paintPrivateRoutePlan.toString();
