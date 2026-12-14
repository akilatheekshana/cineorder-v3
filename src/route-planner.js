import {checklistHref} from "./route-checklist.js";
// Stateless planning over existing routes. No private progress, release availability or calendar claims.
import {comparableModes} from './order-comparison.js';
import {orderRows,cloneOrderRows,customRows} from './watch-orders.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
export const sessionBudgets=Object.freeze([30,45,60,90,120,180,240,360,480]);
export const sessionBreaks=Object.freeze([0,5,10,15,20,30]);
const known=r=>!/season/i.test(r.kind)&&Number.isInteger(r.runtime)&&r.runtime>0&&r.runtime<=1440;
export function partitionSessions(rows,budget=180,breakMinutes=10){
 const limit=sessionBudgets.includes(budget)?budget:180,pause=sessionBreaks.includes(breakMinutes)?breakMinutes:10;
 const sessions=[];let current=null;
 const flush=()=>{if(current)sessions.push(current);current=null;};
 for(const row of rows){
  if(!known(row)){flush();sessions.push({state:'unresolved',rows:[row],minutes:0,elapsed:null});continue;}
  if(row.runtime>limit){flush();sessions.push({state:'over-budget',rows:[row],minutes:row.runtime,elapsed:row.runtime});continue;}
  if(current&&current.elapsed+pause+row.runtime>limit)flush();
  if(!current)current={state:'fits',rows:[],minutes:0,elapsed:0};
  current.elapsed+=(current.rows.length?pause:0)+row.runtime;current.minutes+=row.runtime;current.rows.push(row);
 }
 flush();return {sessions,limit,pause,knownMinutes:sessions.reduce((n,s)=>n+s.minutes,0),knownElapsed:sessions.reduce((n,s)=>n+(s.elapsed??0),0),unresolved:sessions.filter(s=>s.state==='unresolved').length,overBudget:sessions.filter(s=>s.state==='over-budget').length};
}
export function routePlan(guides,query={}){
 const guide=guides.find(g=>g.id===query.universe)||guides[0];if(!guide)return null;
 const modes=comparableModes(guide),mode=modes.some(([id])=>id===query.mode)?query.mode:'release',expand=query.expand==='episodes';
 const route=mode==='clone'?cloneOrderRows(guide):orderRows(guide,mode),children=new Map();
 if(expand)for(const ep of customRows(guide).filter(r=>r.kind==='Episode')){if(!children.has(ep.parent))children.set(ep.parent,[]);children.get(ep.parent).push(ep);}
 const rows=route.flatMap((r,i)=>{const eps=expand&&/season/i.test(r.kind)?children.get(r.id):null;return eps?.length?eps.map(ep=>({...ep,routePosition:i+1,expandedFrom:r.id})): [{...r,routePosition:i+1}];});
 const budget=Number(query.budget),breakMinutes=query.breakMinutes==null||query.breakMinutes===''?10:Number(query.breakMinutes);
 return {guide,modes,mode,expand,routeCount:route.length,rows,...partitionSessions(rows,budget,breakMinutes)};
}
export function routePlannerPage(guides,query={}){
 const p=routePlan(guides,query);if(!p)return '<h1>Plan viewing sessions</h1><p>No local routes are available.</p>';
 const select=(name,label,items,value)=>'<label>'+label+' <select name="'+name+'">'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(String(id)===String(value)?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 const path='/route-planner',modeLabel=new Map(p.modes).get(p.mode),label={fits:'Fits the time budget','over-budget':'Longer than the budget','unresolved':'Duration unresolved'};
 const cards=p.sessions.map((s,i)=>'<article class="tile route-session"><p class="eyebrow">Session '+(i+1)+' · '+label[s.state]+'</p><h2>'+ (s.elapsed===null?'Plan separately':s.elapsed+' minutes elapsed')+'</h2><p>'+(s.elapsed===null?'No duration estimated. Resolve the edition, runtime or season plan before scheduling.':s.minutes+' media minutes · '+(s.elapsed-s.minutes)+' break minutes')+'</p><ol>'+s.rows.map(r=>'<li>'+link(r.href,r.label)+' <small>Route position '+r.routePosition+(r.expandedFrom?' · numbered episode expansion':'')+(r.kind==='Alternate cut'?' · alternate cut':'')+' · '+(known(r)?r.runtime+' listed min':'runtime not counted')+'</small></li>').join('')+'</ol></article>');
 return '<h1>Plan viewing sessions</h1><p>Turn an existing local viewing route into ordered sessions. This is a time-budget tool, not verified canon, release availability, a daily calendar or a record of what you watched.</p><p>'+link('/watch-orders','Watch-order studio')+' · '+link('/order-comparison/'+p.guide.id,'Compare viewing routes')+'</p><form class="credit-filters" method="get" action="'+path+'">'+select('universe','Universe',[...guides].sort((a,b)=>a.name.localeCompare(b.name,'en')).map(g=>[g.id,g.name]),p.guide.id)+'<button type="submit">Choose universe</button></form><form class="credit-filters" method="get" action="'+path+'"><input type="hidden" name="universe" value="'+esc(p.guide.id)+'">'+select('mode','Existing viewing route',p.modes,p.mode)+select('budget','Session limit',sessionBudgets.map(n=>[n,n+' minutes']),p.limit)+select('breakMinutes','Between-item break',sessionBreaks.map(n=>[n,n+' minutes']),p.pause)+select('expand','Season handling',[['seasons','Keep seasons unresolved'],['episodes','Expand listed numbered episodes']],p.expand?'episodes':'seasons')+'<button type="submit">Build session plan</button></form><p>'+link('/watch-orders/'+p.guide.id+'?mode='+encodeURIComponent(p.mode),'Open original route')+' · '+link(checklistHref(p),'Download blank session checklist (TXT, possible spoilers)')+'</p><section class="tile route-plan-summary"><h2>'+esc(p.guide.name+' · '+modeLabel)+'</h2><dl class="title-facts"><dt>Original route entries</dt><dd>'+p.routeCount+'</dd><dt>Planning entries</dt><dd>'+p.rows.length+'</dd><dt>Session groups</dt><dd>'+p.sessions.length+'</dd><dt>Known media minutes</dt><dd>'+p.knownMinutes+'</dd><dt>Known elapsed minutes</dt><dd>'+p.knownElapsed+'</dd><dt>Unresolved duration groups</dt><dd>'+p.unresolved+'</dd><dt>Over-budget groups</dt><dd>'+p.overBudget+'</dd></dl><p class="muted">Known totals exclude unresolved groups. Breaks count only between items inside the same group. Over-budget items are kept whole. Numbered episode expansion, if selected, is broadcast numbering within a season, not story chronology; no unlisted episodes are inferred. No progress is read or saved.</p></section>'+(cards.length?'<details class="tile route-plan-details"><summary>Reveal all session entries (possible spoilers)</summary><div class="route-session-grid">'+cards.join('')+'</div></details>':'<p>No entries in this selected route.</p>');
}
