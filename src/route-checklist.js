// Plain-text offline checklist of a validated public plan, never a private progress backup.
const line=s=>String(s??'').replace(/[\r\n\t\u0000-\u001f\u007f]/g,' ');
export function checklistHref(p){return '/route-checklist.txt?'+new URLSearchParams({universe:p.guide.id,mode:p.mode,budget:String(p.limit),breakMinutes:String(p.pause),expand:p.expand?'episodes':'seasons'}).toString();}
export function routeChecklist(p){
 if(!p)return null;
 const labels=new Map(p.modes),states={fits:'Fits the time budget','over-budget':'Longer than the budget',unresolved:'Duration unresolved'};
 const lines=['Cineorder.Top — offline viewing checklist',line(p.guide.name)+' · '+line(labels.get(p.mode)),'Session limit: '+p.limit+' minutes; between-item break: '+p.pause+' minutes.','Season handling: '+(p.expand?'Listed numbered episodes':'Keep seasons unresolved'),'', 'Original route entries: '+p.routeCount+'; planning entries: '+p.rows.length+'; session groups: '+p.sessions.length+'.','Known media minutes: '+p.knownMinutes+'; known elapsed minutes: '+p.knownElapsed+'.','Unresolved groups: '+p.unresolved+'; over-budget groups: '+p.overBudget+'.','','Selected public route only. Not verified canon, availability, a calendar or a progress backup.','All boxes are blank. Unknown runtimes are not estimated. Numbered episode expansion is not story chronology.','Labels may contain spoilers. Relative catalogue paths refer to the original site.',''];
 for(const [i,s] of p.sessions.entries()){
  lines.push('SESSION '+(i+1)+' — '+states[s.state],s.elapsed===null?'Plan separately; duration not counted.':s.minutes+' media minutes + '+(s.elapsed-s.minutes)+' break minutes = '+s.elapsed+' elapsed minutes.');
  for(const r of s.rows)lines.push('[ ] '+line(r.label)+' | '+line(r.kind)+' | route position '+r.routePosition+' | '+(r.expandedFrom?'numbered episode expansion | ':'')+(!/season/i.test(r.kind)&&Number.isInteger(r.runtime)&&r.runtime>0&&r.runtime<=1440?r.runtime+' listed min':'runtime not counted')+' | '+line(r.href));
  lines.push('');
 }
 if(!p.rows.length)lines.push('No entries in this selected route.','');
 return lines.join('\n')+'\n';
}
