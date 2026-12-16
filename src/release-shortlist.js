// Local, temporary selection of recorded release references. No storage, monitoring or submission.
import {releaseRows,releaseStateLabels,releaseDateLabel} from './release-radar.js';
import {freshness,calendarEligible,releaseCalendar} from './release-planner.js';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function shortlistSnapshot(records,today){
 return {today,rows:releaseRows(today,'all',records).map(r=>({id:r.id,title:r.title,date:releaseDateLabel(r),precision:r.precision,region:r.region,checked:r.checked,publisher:r.publisher,source:r.source,...(r.scheduleConflict===true?{scheduleConflict:true,conflictingSource:r.conflictingSource}:{}),state:releaseStateLabels[r.state],freshness:freshness(r,today),calendarEligible:calendarEligible(r,today),calendar:releaseCalendar(r.id,new Date(today+'T00:00:00Z'),records)}))};
}
export function shortlistText(snapshot,selected){
 if(!Array.isArray(selected)||!selected.length||new Set(selected).size!==selected.length||selected.some(id=>!snapshot.rows.some(r=>r.id===id)))throw Error('Choose recorded references only');
 const plain=v=>String(v??'').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g,' '),rows=snapshot.rows.filter(r=>selected.includes(r.id));
 const lines=['Cineorder.Top — personal announcement shortlist','Page evaluated on '+plain(snapshot.today)+' UTC. This is a static reference, not a current release calendar, ticket availability, alert subscription or progress backup. Reload the release radar and recheck official announcements before planning.','Selected references: '+rows.length,''];
 for(const r of rows)lines.push(plain(r.title),'Recorded schedule: '+plain(r.date)+' ('+(r.precision==='day'?'exact announced day':'month only')+')','Territory: '+plain(r.region),'State: '+plain(r.state),'Source checked: '+plain(r.checked)+' · '+(r.freshness==='recent'?'within review window at page evaluation':'recheck needed'),'Tentative calendar eligibility at page evaluation: '+(r.calendarEligible?'eligible':'not eligible'),'Availability: not verified','Reference: /release-radar/'+encodeURIComponent(r.id),plain(r.publisher)+': '+plain(r.source),...(r.scheduleConflict===true?['Publisher schedule conflict — review required: '+plain(r.conflictingSource)]:[]),'');
 return lines.join('\n')+'\n';
}
// Reuse the server's tentative event serialization; never infer dates from display labels.
export function shortlistCalendar(snapshot,selected,now){
 shortlistText(snapshot,selected);
 if(!(now instanceof Date)||!Number.isFinite(now.getTime())||now.toISOString().slice(0,10)!==snapshot.today)throw Error('Reload release radar before exporting a calendar');
 const rows=snapshot.rows.filter(r=>selected.includes(r.id)&&r.calendarEligible&&r.calendar);
 if(!rows.length)return null;
 const header='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Cineorder.Top//Release schedule preview//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n',footer='END:VCALENDAR\r\n';
 return header+rows.map(r=>{if(!r.calendar.startsWith(header+'BEGIN:VEVENT\r\n')||!r.calendar.endsWith('END:VEVENT\r\n'+footer))throw Error('Invalid calendar snapshot');return r.calendar.slice(header.length,-footer.length);}).join('')+footer;
}
export function shortlistMarkup(records,today){
 const s=shortlistSnapshot(records,today);
 return '<section class="tile" id="release-shortlist" data-shortlist="'+esc(JSON.stringify(s))+'"><h3>Prepare a personal announcement shortlist</h3><p>Choose from the recorded references matching the page filters. To select across universes, use the all-announcements view and clear filters. Selection stays in this page only; nothing is stored or sent. The text file is a snapshot evaluated on '+esc(today)+' UTC, not a current availability claim.</p><fieldset id="release-shortlist-fields" disabled><legend>Recorded announcements</legend>'+s.rows.map(r=>'<p><label><input type="checkbox" data-shortlist-id="'+esc(r.id)+'"> '+esc(r.title)+' · '+esc(r.date)+' · '+esc(r.state)+'</label></p>').join('')+'<button type="button" id="release-shortlist-all">Select all</button> <button type="button" id="release-shortlist-clear">Clear selection</button></fieldset><p id="release-shortlist-status" role="status"></p><button type="button" id="release-shortlist-download" disabled>Download reference shortlist (TXT)</button> <button type="button" id="release-shortlist-calendar" disabled>Download eligible selected dates (ICS)</button><p>Calendar export includes only selected exact dates eligible at page evaluation. Other selections remain in the TXT shortlist. Reload after the UTC date changes. Calendar entries are tentative, not availability claims or subscriptions.</p></section>';
}
export function setupReleaseShortlist(doc,download,makeText,makeCalendar=shortlistCalendar,clock=()=>new Date()){
 const panel=doc.querySelector('#release-shortlist');if(!panel)return;
 const get=k=>doc.querySelector('#release-shortlist-'+k),fields=get('fields'),all=get('all'),clear=get('clear'),status=get('status'),button=get('download'),calendar=get('calendar');
 if(!fields||!all||!clear||!status||!button)return;
 let snapshot;try{snapshot=JSON.parse(panel.dataset.shortlist);}catch{return;}
 const controls=Array.from(panel.querySelectorAll('[data-shortlist-id]'));
 if(!Array.isArray(snapshot.rows)||snapshot.rows.length!==controls.length||new Set(controls.map(c=>c.dataset.shortlistId)).size!==controls.length||controls.some(c=>!snapshot.rows.some(r=>r.id===c.dataset.shortlistId)))return;
 const selected=()=>controls.filter(c=>c.checked).map(c=>c.dataset.shortlistId);
 const update=()=>{const ids=selected(),rows=snapshot.rows.filter(r=>ids.includes(r.id));button.disabled=!rows.length;if(calendar)calendar.disabled=!rows.some(r=>r.calendarEligible&&r.calendar);all.disabled=!controls.length||rows.length===controls.length;clear.disabled=!rows.length;status.textContent=rows.length+' selected · '+rows.filter(r=>r.calendarEligible).length+' tentative calendar-eligible at page evaluation · '+rows.filter(r=>r.scheduleConflict===true||r.freshness!=='recent').length+' source rechecks needed · '+rows.filter(r=>r.precision==='month').length+' month-only references.';};
 for(const c of controls)c.addEventListener('change',update);
 all.addEventListener('click',()=>{for(const c of controls)c.checked=true;update();});clear.addEventListener('click',()=>{for(const c of controls)c.checked=false;update();});
 button.addEventListener('click',()=>{try{download(makeText(snapshot,selected()),'cineorder-announcement-shortlist.txt','text/plain;charset=utf-8');status.textContent='Shortlist download requested. No progress or subscriptions changed.';}catch{status.textContent='Shortlist unavailable. Select recorded references and try again.';}});
 if(calendar)calendar.addEventListener('click',()=>{try{const ids=selected(),text=makeCalendar(snapshot,ids,clock());if(!text)throw Error('No eligible selections');download(text,'cineorder-selected-announcements.ics','text/calendar;charset=utf-8');status.textContent='Tentative calendar download requested. Only eligible selected dates included; no subscription created.';}catch{status.textContent='Calendar unavailable. Reload release radar and select eligible dates.';}});
 fields.disabled=false;update();
}
export const releaseShortlistClient=shortlistText.toString()+'\n'+shortlistCalendar.toString()+'\n'+setupReleaseShortlist.toString()+'\nsetupReleaseShortlist(document,download,shortlistText);';
