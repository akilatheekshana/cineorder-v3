// Calendar visualization of existing announcements. Month-only records never receive a day.
import {dateBounds,releaseDateLabel,releaseStateLabels} from './release-radar.js';
import {freshness} from './release-planner.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function calendarMonth(month,rows){
 const bounds=dateBounds(month,'month');if(!bounds)return null;
 const offset=(new Date(bounds.start).getUTCDay()+6)%7,length=Number(bounds.end.slice(-2)),days=Array.from({length},(_,i)=>({date:month+'-'+String(i+1).padStart(2,'0'),entries:[]})),undated=[];
 for(const row of rows){const b=dateBounds(row.date,row.precision);if(!b||b.start.slice(0,7)!==month)continue;if(row.precision==='month')undated.push(row);else days[Number(row.date.slice(-2))-1].entries.push(row);}
 const cells=[...Array(offset).fill(null),...days];while(cells.length%7)cells.push(null);
 return {month,days,undated,weeks:Array.from({length:cells.length/7},(_,i)=>cells.slice(i*7,i*7+7))};
}
export function renderCalendarMonth(month,rows,today){
 const data=calendarMonth(month,rows);if(!data)return '';
 const exact=data.days.reduce((n,d)=>n+d.entries.length,0),label=releaseDateLabel({date:month,precision:'month'});
 const dayCell=d=>{if(!d)return '<td class="calendar-empty"></td>';const n=Number(d.date.slice(-2)),count=d.entries.length,description=releaseDateLabel({date:d.date,precision:'day'});return '<td'+(d.date===today?' class="calendar-today"':'')+'><span'+(d.date===today?' aria-current="date"':'')+'>'+n+'</span>'+(count?'<a href="#release-day-'+esc(d.date)+'" aria-label="'+esc(description+': '+count+' exact announced schedule reference'+(count===1?'':'s'))+'">'+count+'<span class="sr-only"> references</span></a>':'')+'</td>';};
 const summary=data.days.filter(d=>d.entries.length).map(d=>'<li id="release-day-'+esc(d.date)+'"><strong>'+esc(releaseDateLabel({date:d.date,precision:'day'}))+'</strong><ul>'+d.entries.map(r=>'<li>'+esc(r.title)+' · '+esc(releaseStateLabels[r.state]||'Schedule unknown')+' · '+(r.scheduleConflict===true?'Publisher schedule conflict — review required':freshness(r,today)==='recent'?'Source check within review window':'Source recheck needed')+'</li>').join('')+'</ul></li>').join('');
 return '<details class="release-month-calendar"><summary>Calendar view · '+exact+' exact date references · '+data.undated.length+' month-only references</summary><p class="muted">Calendar dates use UTC. Numbers link to the announcements listed below; they do not establish availability. Empty days mean no recorded exact reference.</p><div class="calendar-scroll" role="region" tabindex="0" aria-label="'+esc(label+' calendar table')+'"><table class="release-calendar-table"><caption>'+esc(label)+' — recorded schedules</caption><thead><tr>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>'<th scope="col">'+d+'</th>').join('')+'</tr></thead><tbody>'+data.weeks.map(week=>'<tr>'+week.map(dayCell).join('')+'</tr>').join('')+'</tbody></table></div>'+(summary?'<ul class="calendar-day-list">'+summary+'</ul>':'<p>No exact announced days in this month.</p>')+(data.undated.length?'<p><strong>Month only — day not established</strong></p><ul>'+data.undated.map(r=>'<li>'+esc(r.title)+' · '+esc(releaseStateLabels[r.state]||'Schedule unknown')+' · '+(r.scheduleConflict===true?'Publisher schedule conflict — review required':freshness(r,today)==='recent'?'Source check within review window':'Source recheck needed')+'</li>').join('')+'</ul>':'')+'</details>';
}
