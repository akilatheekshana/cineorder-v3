// Local, derived presentation only. Never persists activity, achievements or plans.
export function personalInsights(rows,snapshot,tracking,statusOf,today,budget=120,guide=""){
 const seen=new Set(tracking.episodes),saved=new Set(snapshot.saved),knownIds=new Set(rows.flatMap(r=>[r.id,...r.episodes.map(e=>e.id)]));
 const completed=rows.filter(r=>statusOf(r)==='completed').length;
 const guides=new Set(rows.filter(r=>saved.has(r.guide)).map(r=>r.guide)).size;
 const episodes=rows.flatMap(r=>r.episodes).filter(e=>seen.has(e.id)).length;
 const marks=[['First completed title',completed,1],['Ten completed titles',completed,10],['Ten individually marked episodes',episodes,10],['Three saved local guides',guides,3]].map(([label,count,target])=>({label,count,target,earned:count>=target}));
 const days=Array.from({length:7},(_,i)=>{const d=new Date(today+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-6+i);return {date:d.toISOString().slice(0,10),count:0};});
 const byDay=new Map(days.map(d=>[d.date,d]));
 for(const [id,at] of Object.entries(tracking.activity)){if(!knownIds.has(id)||typeof at!=='string')continue;const day=byDay.get(at.slice(0,10));if(day)day.count++;}
 const limit=[90,120,180,240].includes(budget)?budget:120;
 const selected=rows.some(r=>r.guide===guide)?guide:"",planningRows=selected?rows.filter(r=>r.guide===selected):rows;
 const eligible=planningRows.filter(r=>statusOf(r)==='planned'&&/film/i.test(r.kind)&&!r.episodes.length&&Number.isFinite(r.runtime)&&r.runtime>0&&r.runtime<=limit).sort((a,b)=>b.runtime-a.runtime||a.label.localeCompare(b.label,'en')||a.id.localeCompare(b.id,'en'));
 const planned=eligible.slice(0,5);
 // Fit two distinct planned films, never infer continuity or availability. Keep only three best matches.
 const pairs=[];
 for(let i=0;i<eligible.length;i++)for(let j=i+1;j<eligible.length;j++){const first=eligible[i],second=eligible[j],total=first.runtime+second.runtime;if(first.id===second.id||total>limit)continue;const pair={first,second,total};const at=pairs.findIndex(p=>p.total<total);if(at<0){if(pairs.length<3)pairs.push(pair);}else{pairs.splice(at,0,pair);if(pairs.length>3)pairs.pop();}}
 // Only the next unmarked numbered episode of explicitly watching seasons. No inference of story chronology.
 const nextEpisodes=planningRows.filter(r=>statusOf(r)==='watching'&&r.episodes.length>0).map(r=>({row:r,episode:r.episodes.find(e=>!seen.has(e.id))})).filter(r=>r.episode).sort((a,b)=>String(tracking.activity[b.row.id]||'').localeCompare(String(tracking.activity[a.row.id]||''))||a.row.label.localeCompare(b.row.label,'en')||a.row.id.localeCompare(b.row.id,'en')).slice(0,5);
 // Build numbered-episode sessions from the first unmarked episode. Stop at unknown runtime or the budget boundary; never skip over an unknown episode to fill a session.
 const sessions=planningRows.filter(r=>statusOf(r)==='watching'&&r.episodes.length).map(row=>{
  const remaining=row.episodes.filter(e=>!seen.has(e.id));const episodes=[];let total=0,stop='complete';
  for(const ep of remaining){if(!Number.isFinite(ep.runtime)||ep.runtime<=0){stop='unknown';break;}if(total+ep.runtime>limit){stop='budget';break;}episodes.push(ep);total+=ep.runtime;}
  return {row,episodes,total,stop,remaining:remaining.length};
 }).filter(s=>s.remaining).sort((a,b)=>Number(!a.episodes.length)-Number(!b.episodes.length)||b.total-a.total||a.row.label.localeCompare(b.row.label,'en')||a.row.id.localeCompare(b.row.id,'en')).slice(0,5);
 // Count only explicitly planned or watching local records, never infer missing runtimes.
 const workload={titles:0,episodes:0,knownMinutes:0,unknownItems:0,unlistedSeasons:0};
 for(const row of planningRows){if(!['planned','watching'].includes(statusOf(row)))continue;workload.titles++;
  if(row.episodes.length){for(const ep of row.episodes){if(seen.has(ep.id))continue;workload.episodes++;if(Number.isFinite(ep.runtime)&&ep.runtime>0)workload.knownMinutes+=ep.runtime;else workload.unknownItems++;}}
  else if(/season/i.test(row.kind)){workload.unlistedSeasons++;}
  else if(Number.isFinite(row.runtime)&&row.runtime>0)workload.knownMinutes+=row.runtime;else workload.unknownItems++;
 }
 return {marks,days,planned,limit,nextEpisodes,pairs,sessions,selected,workload};
}
// The schedule list is supplied by the server's existing preview snapshot; matching remains local.
export function savedReleaseMatches(records,snapshot){
 const saved=new Set(snapshot?.saved||[]);
 return Array.isArray(records)?records.filter(r=>r&&typeof r.guide==='string'&&saved.has(r.guide)).slice(0,10):[];
}
export const insightsMarkup='<section class="personal-insights" aria-labelledby="insights-heading"><h2 id="insights-heading" tabindex="-1">Your cinema insights</h2><h3>Local milestones</h3><p class="muted">Calculated from current progress; milestones can change if you undo tracking.</p><ul id="insight-milestones"></ul><h3>Recent recorded changes</h3><p class="muted">Seven UTC dates, counting the latest stored change per known title or episode. This is not viewing history or watch time.</p><ul id="insight-days"></ul><h3>Your active watch plan</h3><p class="muted">Remaining listed items in titles marked Planned or Watching, within the selected universe. Known minutes are a subtotal, not a complete estimate. Unlisted seasons are counted separately; no breaks or viewing history inferred.</p><ul id="insight-workload" class="insight-workload"></ul><h3>Find a film for tonight</h3><label class="tracking-status">Plan within universe <select id="insight-guide" disabled><option value="">All local universes</option></select></label><p class="muted">Universe selection applies to film, double-feature and episode plans only; milestones and recorded changes remain global.</p><p class="muted">Planned films with known runtimes that fit your time budget. Availability is not verified.</p><label class="tracking-status">Time available <select id="insight-budget" disabled><option value="90">90 minutes</option><option value="120" selected>120 minutes</option><option value="180">180 minutes</option><option value="240">240 minutes</option></select></label><ul id="insight-planned" class="results"></ul><h3>Plan a double feature</h3><p class="muted">Two distinct planned films within the same time budget, closest runtime fit first. Excludes breaks; no story-order or availability recommendation.</p><ul id="insight-double-features" class="results"></ul><h3>Plan an episode session</h3><p class="muted">Unmarked numbered episodes from watching seasons, within your chosen budget. Stops at unknown runtime or the next episode that will not fit. Excludes breaks and does not infer story chronology.</p><ul id="insight-episode-sessions" class="results episode-sessions"></ul><h3>Continue a season</h3><p class="muted">First unmarked numbered episode of seasons marked Watching. This is not an episode chronology recommendation.</p><ul id="insight-next-episodes" class="results"></ul></section>';
export const insightsClient=personalInsights.toString()+"\n"+savedReleaseMatches.toString()+`\nfunction paintPersonalInsights(rows,snapshot,tracking,statusOf){
 const lists=['#insight-milestones','#insight-days','#insight-planned'].map($),budget=$('#insight-budget'),next=$('#insight-next-episodes'),pairs=$('#insight-double-features'),sessions=$('#insight-episode-sessions'),guide=$('#insight-guide'),releases=$('#insight-saved-releases'),workload=$('#insight-workload');if(!budget||lists.some(x=>!x))return;
 lists.forEach(x=>x.replaceChildren());next?.replaceChildren();pairs?.replaceChildren();sessions?.replaceChildren();releases?.replaceChildren();workload?.replaceChildren();budget.disabled=!snapshot;
 if(guide){const current=guide.value;guide.replaceChildren();const option=(value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;guide.append(o);};option('','All local universes');if(snapshot){const choices=new Map(rows.map(r=>[r.guide,r.universe||r.guide]));for(const [id,label] of [...choices].sort((a,b)=>a[1].localeCompare(b[1],'en')||a[0].localeCompare(b[0],'en')))option(id,label);guide.value=choices.has(current)?current:'';}else guide.value='';guide.disabled=!snapshot;}
 const add=(list,text)=>{const li=document.createElement('li');li.textContent=text;list.append(li);return li;};
 if(!snapshot){lists.forEach(x=>add(x,'Local progress unavailable.'));if(next)add(next,'Local progress unavailable.');if(pairs)add(pairs,'Local progress unavailable.');if(sessions)add(sessions,'Local progress unavailable.');if(releases)add(releases,'Local progress unavailable.');if(workload)add(workload,'Local progress unavailable.');return;}
 if(releases){
  let records=[];try{records=JSON.parse(releases.dataset.schedules);}catch{}
  const matches=savedReleaseMatches(records,snapshot);
  for(const r of matches){const li=add(releases,''),a=document.createElement('a'),detail=document.createElement('span');a.href='/release-radar?view=all&universe='+encodeURIComponent(r.guide);a.textContent=r.title;detail.textContent=r.date+' · '+r.stateLabel+' · Source checked '+r.checked;li.append(a,detail);}
  if(!matches.length)add(releases,'No recorded schedules match your saved local guides.');
 }
 const result=personalInsights(rows,snapshot,tracking,statusOf,new Date().toISOString().slice(0,10),Number(budget.value),guide?.value||'');
 if(workload){const w=result.workload;for(const [label,value] of [['Active titles',w.titles],['Unmarked listed episodes',w.episodes],['Known remaining minutes',w.knownMinutes],['Items without runtime',w.unknownItems],['Seasons without episode lists',w.unlistedSeasons]]){const li=add(workload,''),span=document.createElement('span'),strong=document.createElement('strong');span.textContent=label;strong.textContent=String(value);li.append(strong,span);}}
 for(const mark of result.marks)add(lists[0],mark.label+' · '+Math.min(mark.count,mark.target)+' / '+mark.target+(mark.earned?' · Reached':''));
 const max=Math.max(1,...result.days.map(d=>d.count));for(const day of result.days){const li=add(lists[1],day.date+' · '+day.count+' changes'),meter=document.createElement('meter');meter.min=0;meter.max=max;meter.value=day.count;meter.setAttribute('aria-label',day.date+' recorded changes');li.append(meter);}
 for(const r of result.planned){const li=add(lists[2],r.runtime+' min · '),a=document.createElement('a');a.href='/title/'+encodeURIComponent(r.id);a.textContent=r.label;li.append(a);}
 if(!result.planned.length)add(lists[2],'No planned films with known runtimes fit this budget.');
 if(pairs){for(const {first,second,total} of result.pairs){const li=add(pairs,total+' min total · ');for(const [i,r] of [first,second].entries()){if(i)li.append(document.createTextNode(' + '));const a=document.createElement('a');a.href='/title/'+encodeURIComponent(r.id);a.textContent=r.label;li.append(a);}}if(!result.pairs.length)add(pairs,'No two planned films with known runtimes fit this budget.');}
 if(sessions){for(const session of result.sessions){const {row,episodes,total,stop,remaining}=session,li=add(sessions,row.label+' · '+episodes.length+' of '+remaining+' unmarked episodes · '+total+' known min');const list=document.createElement('ul');for(const ep of episodes){const item=add(list,''),a=document.createElement('a');a.href='/episode/'+encodeURIComponent(ep.id);a.textContent=ep.label||'Episode';item.append(a);}li.append(list);if(stop==='unknown')li.append(document.createTextNode('Stopped: next unmarked runtime is unknown.'));if(stop==='budget')li.append(document.createTextNode('Stopped: next unmarked episode exceeds remaining budget.'));}if(!result.sessions.length)add(sessions,'No watching seasons with unmarked episodes.');}
 if(next){for(const {row,episode} of result.nextEpisodes){const li=add(next,row.label+' · '),a=document.createElement('a');a.href='/episode/'+encodeURIComponent(episode.id);a.textContent=episode.label||'Next unmarked episode';li.append(a);}if(!result.nextEpisodes.length)add(next,'No watching seasons with unmarked episodes.');}
}`;
