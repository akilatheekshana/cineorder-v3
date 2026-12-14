// Local, derived presentation only. Never persists activity, achievements or plans.
export function personalInsights(rows,snapshot,tracking,statusOf,today,budget=120){
 const seen=new Set(tracking.episodes),saved=new Set(snapshot.saved),knownIds=new Set(rows.flatMap(r=>[r.id,...r.episodes.map(e=>e.id)]));
 const completed=rows.filter(r=>statusOf(r)==='completed').length;
 const guides=new Set(rows.filter(r=>saved.has(r.guide)).map(r=>r.guide)).size;
 const episodes=rows.flatMap(r=>r.episodes).filter(e=>seen.has(e.id)).length;
 const marks=[['First completed title',completed,1],['Ten completed titles',completed,10],['Ten individually marked episodes',episodes,10],['Three saved local guides',guides,3]].map(([label,count,target])=>({label,count,target,earned:count>=target}));
 const days=Array.from({length:7},(_,i)=>{const d=new Date(today+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-6+i);return {date:d.toISOString().slice(0,10),count:0};});
 const byDay=new Map(days.map(d=>[d.date,d]));
 for(const [id,at] of Object.entries(tracking.activity)){if(!knownIds.has(id)||typeof at!=='string')continue;const day=byDay.get(at.slice(0,10));if(day)day.count++;}
 const limit=[90,120,180,240].includes(budget)?budget:120;
 const planned=rows.filter(r=>statusOf(r)==='planned'&&/film/i.test(r.kind)&&!r.episodes.length&&Number.isFinite(r.runtime)&&r.runtime>0&&r.runtime<=limit).sort((a,b)=>b.runtime-a.runtime||a.label.localeCompare(b.label,'en')||a.id.localeCompare(b.id,'en')).slice(0,5);
 // Only the next unmarked numbered episode of explicitly watching seasons. No inference of story chronology.
 const nextEpisodes=rows.filter(r=>statusOf(r)==='watching'&&r.episodes.length>0).map(r=>({row:r,episode:r.episodes.find(e=>!seen.has(e.id))})).filter(r=>r.episode).sort((a,b)=>String(tracking.activity[b.row.id]||'').localeCompare(String(tracking.activity[a.row.id]||''))||a.row.label.localeCompare(b.row.label,'en')||a.row.id.localeCompare(b.row.id,'en')).slice(0,5);
 return {marks,days,planned,limit,nextEpisodes};
}
export const insightsMarkup='<section class="personal-insights" aria-labelledby="insights-heading"><h2 id="insights-heading" tabindex="-1">Your cinema insights</h2><h3>Local milestones</h3><p class="muted">Calculated from current progress; milestones can change if you undo tracking.</p><ul id="insight-milestones"></ul><h3>Recent recorded changes</h3><p class="muted">Seven UTC dates, counting the latest stored change per known title or episode. This is not viewing history or watch time.</p><ul id="insight-days"></ul><h3>Find a film for tonight</h3><p class="muted">Planned films with known runtimes that fit your time budget. Availability is not verified.</p><label class="tracking-status">Time available <select id="insight-budget" disabled><option value="90">90 minutes</option><option value="120" selected>120 minutes</option><option value="180">180 minutes</option><option value="240">240 minutes</option></select></label><ul id="insight-planned" class="results"></ul><h3>Continue a season</h3><p class="muted">First unmarked numbered episode of seasons marked Watching. This is not an episode chronology recommendation.</p><ul id="insight-next-episodes" class="results"></ul></section>';
export const insightsClient=personalInsights.toString()+`\nfunction paintPersonalInsights(rows,snapshot,tracking,statusOf){
 const lists=['#insight-milestones','#insight-days','#insight-planned'].map($),budget=$('#insight-budget'),next=$('#insight-next-episodes');if(!budget||lists.some(x=>!x))return;
 lists.forEach(x=>x.replaceChildren());next?.replaceChildren();budget.disabled=!snapshot;
 const add=(list,text)=>{const li=document.createElement('li');li.textContent=text;list.append(li);return li;};
 if(!snapshot){lists.forEach(x=>add(x,'Local progress unavailable.'));if(next)add(next,'Local progress unavailable.');return;}
 const result=personalInsights(rows,snapshot,tracking,statusOf,new Date().toISOString().slice(0,10),Number(budget.value));
 for(const mark of result.marks)add(lists[0],mark.label+' · '+Math.min(mark.count,mark.target)+' / '+mark.target+(mark.earned?' · Reached':''));
 const max=Math.max(1,...result.days.map(d=>d.count));for(const day of result.days){const li=add(lists[1],day.date+' · '+day.count+' changes'),meter=document.createElement('meter');meter.min=0;meter.max=max;meter.value=day.count;meter.setAttribute('aria-label',day.date+' recorded changes');li.append(meter);}
 for(const r of result.planned){const li=add(lists[2],r.runtime+' min · '),a=document.createElement('a');a.href='/title/'+encodeURIComponent(r.id);a.textContent=r.label;li.append(a);}
 if(!result.planned.length)add(lists[2],'No planned films with known runtimes fit this budget.');
 if(next){for(const {row,episode} of result.nextEpisodes){const li=add(next,row.label+' · '),a=document.createElement('a');a.href='/episode/'+encodeURIComponent(episode.id);a.textContent=episode.label||'Next unmarked episode';li.append(a);}if(!result.nextEpisodes.length)add(next,'No watching seasons with unmarked episodes.');}
}`;
