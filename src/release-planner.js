// Read-only planning over the existing editorial schedule references, not a release feed.
import {dateBounds,releaseState,releaseAnnouncements,releaseRows,recheckDays} from './release-radar.js';
const dayMs=86400000;
export function sourceReviewDue(row,today){
 if(!dateBounds(row?.checked,'day')||!dateBounds(today,'day')||row.checked>today)return '';
 if(row.scheduleConflict===true)return today;
 const date=new Date(Date.parse(row.checked)+recheckDays*dayMs);const iso=date.toISOString().slice(0,10);return dateBounds(iso,'day')?iso:'';
}
export function freshness(row,today){
 const valid=d=>dateBounds(d,'day')!==null;
 if(!valid(today)||!valid(row?.checked)||row.checked>today)return 'unknown';
 return (Date.parse(today)-Date.parse(row.checked))/dayMs>=recheckDays?'stale':'recent';
}
export function releasePlannerOptions(query={},records=releaseAnnouncements){
 const years=[...new Set(records.map(r=>dateBounds(r.date,r.precision)?.start.slice(0,4)).filter(Boolean))].sort();
 const regions=[...new Set(records.map(r=>r.region).filter(r=>typeof r==='string'&&r.length))].sort();
 return {regions,region:regions.includes(query.region)?query.region:'',year:years.includes(query.year)?query.year:'',precision:['day','month'].includes(query.precision)?query.precision:'',evidence:['page','indexed'].includes(query.evidence)?query.evidence:'',years};
}
export const horizonChoices=Object.freeze([['30','Next 30 UTC days'],['90','Next 90 UTC days'],['365','Next 365 UTC days']]);
export function releaseHorizon(value){return horizonChoices.some(([id])=>id===value)?value:'';}
// Inclusive calendar-day overlap; month-only schedules are not assigned an invented day.
export function withinReleaseHorizon(row,today,horizon){
 if(!horizon)return true;
 const b=dateBounds(row?.date,row?.precision);if(!b||!dateBounds(today,'day')||!releaseHorizon(horizon))return false;
 const start=Date.parse(today),end=start+(Number(horizon)-1)*dayMs;
 return Date.parse(b.end)>=start&&Date.parse(b.start)<=end;
}
export const releaseNeedsReview=(row,today)=>row?.scheduleConflict===true||freshness(row,today)!=='recent'||row?.state==='unknown';
export function plannerRows(today,view,universe,query={},records=releaseAnnouncements){
 const options=releasePlannerOptions(query,records);
 // A passed schedule can also have stale source evidence; preserve both dimensions.
 const rows=(view==='recheck'?releaseRows(today,'all',records).filter(r=>releaseNeedsReview(r,today)):releaseRows(today,view,records));
 return rows.filter(r=>(!universe||r.guide===universe)&&(!options.year||r.date.slice(0,4)===options.year)&&(!options.precision||r.precision===options.precision)&&(!options.evidence||r.evidence===options.evidence)&&(!options.region||r.region===options.region)&&withinReleaseHorizon(r,today,releaseHorizon(query.horizon)));
}
export function calendarEligible(row,today){
 return row?.scheduleConflict!==true&&row?.precision==='day'&&dateBounds(row.date,'day')!==null&&freshness(row,today)==='recent'&&['announced','scheduled-window'].includes(releaseState(row,today));
}
const escapeText=s=>String(s).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
// RFC 5545 lines fold by UTF-8 octets; continuation space counts towards the limit.
export function foldCalendarLine(line){
 const encoder=new TextEncoder();let result='',count=0;
 for(const c of line){const n=encoder.encode(c).length;if(count+n>75){result+='\r\n ';count=1;}result+=c;count+=n;}
 return result;
}
function calendarEvent(r,now){
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const next=new Date(r.date);next.setUTCDate(next.getUTCDate()+1);
 const compact=s=>s.replace(/-/g,'');
 return ['BEGIN:VEVENT',`UID:${r.id}@cineorder.top`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${compact(r.date)}`,`DTEND;VALUE=DATE:${compact(next.toISOString().slice(0,10))}`,'STATUS:TENTATIVE','TRANSP:TRANSPARENT',`SUMMARY:${escapeText(r.title+' — announced schedule')}`,`DESCRIPTION:${escapeText('Selected schedule reference only. '+r.region+'. Availability not verified. Source checked '+r.checked+'. '+r.publisher+': '+r.source+' . Dates may change; this file does not update automatically.')}`,'END:VEVENT'];
}

function calendarDocument(rows,now){
 if(!rows.length)return null;
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cineorder.Top//Release schedule preview//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',...rows.flatMap(r=>calendarEvent(r,now)),'END:VCALENDAR'].map(foldCalendarLine).join('\r\n')+'\r\n';
}
const validNow=now=>now instanceof Date&&Number.isFinite(now.getTime());
export function releaseCalendar(id,now=new Date(),records=releaseAnnouncements){
 if(!validNow(now))return null;
 const row=records.find(r=>r.id===id),today=now.toISOString().slice(0,10);
 return calendarEligible(row,today)?calendarDocument([row],now):null;
}
export function calendarSelection(today,query={},records=releaseAnnouncements){
 const universe=records.some(r=>r.guide===query.universe)?query.universe:'';
 const view=['all','passed','recheck'].includes(query.view)?query.view:'upcoming';
 return plannerRows(today,view,universe,query,records).filter(r=>calendarEligible(r,today));
}
export function releaseCalendarBatch(query={},now=new Date(),records=releaseAnnouncements){
 if(!validNow(now))return null;
 return calendarDocument(calendarSelection(now.toISOString().slice(0,10),query,records),now);
}
export function releaseOverview(rows,today){
 return {total:rows.length,eligible:rows.filter(r=>calendarEligible(r,today)).length,recheck:rows.filter(r=>releaseNeedsReview(r,today)).length,month:rows.filter(r=>r.precision==='month').length,passed:rows.filter(r=>r.state==='date-passed').length};
}
export function batchCalendarHref(view,universe,query={},records=releaseAnnouncements){
 const p=new URLSearchParams(),options=releasePlannerOptions(query,records);
 if(['all','passed','recheck'].includes(view))p.set('view',view);
 if(records.some(r=>r.guide===universe))p.set('universe',universe);
 for(const k of ['year','precision','evidence','region'])if(options[k])p.set(k,options[k]);
 if(releaseHorizon(query.horizon))p.set('horizon',query.horizon);
 return '/release-calendar.ics'+(p.size?'?'+p.toString():'');
}

// Relative schedule position is a calendar calculation, never a prediction of availability.
export function scheduleDistance(row,today){
 const bounds=dateBounds(row?.date,row?.precision);
 if(row?.scheduleConflict===true||!bounds||!dateBounds(today,'day')||freshness(row,today)!=='recent')return '';
 const days=(Date.parse(bounds.start)-Date.parse(today))/dayMs;
 if(today>bounds.end)return '';
 if(row.precision==='month')return today>=bounds.start?'Within announced month':'Announced month begins in '+days+' UTC days';
 return days===0?'Announced date is today (UTC)':days+' UTC '+(days===1?'day':'days')+' until announced date';
}

// Exact announced-date groupings, excluding stale or month-only references. No regional release claim.
export function sharedScheduleDays(rows,today){
 const groups=new Map();for(const row of rows){if(!calendarEligible(row,today))continue;if(!groups.has(row.date))groups.set(row.date,[]);groups.get(row.date).push(row);}
 return [...groups].filter(([,entries])=>entries.length>1).sort(([a],[b])=>a.localeCompare(b)).map(([date,entries])=>({date,entries}));
}

// Review urgency is independent of release chronology and availability.
export function reviewQueue(rows,today){
 return rows.map(row=>({row,due:sourceReviewDue(row,today),state:row.scheduleConflict===true?'conflict':freshness(row,today)})).sort((a,b)=>({conflict:0,unknown:1,stale:2,recent:3}[a.state]-{conflict:0,unknown:1,stale:2,recent:3}[b.state])||a.due.localeCompare(b.due)||a.row.id.localeCompare(b.row.id));
}
