// Read-only planning over the existing editorial schedule references, not a release feed.
import {dateBounds,releaseState,releaseAnnouncements,releaseRows,recheckDays} from './release-radar.js';
const dayMs=86400000;
export function freshness(row,today){
 const valid=d=>dateBounds(d,'day')!==null;
 if(!valid(today)||!valid(row?.checked)||row.checked>today)return 'unknown';
 return (Date.parse(today)-Date.parse(row.checked))/dayMs>=recheckDays?'stale':'recent';
}
export function releasePlannerOptions(query={},records=releaseAnnouncements){
 const years=[...new Set(records.map(r=>dateBounds(r.date,r.precision)?.start.slice(0,4)).filter(Boolean))].sort();
 return {year:years.includes(query.year)?query.year:'',precision:['day','month'].includes(query.precision)?query.precision:'',evidence:['page','indexed'].includes(query.evidence)?query.evidence:'',years};
}
export function plannerRows(today,view,universe,query={},records=releaseAnnouncements){
 const options=releasePlannerOptions(query,records);
 // A passed schedule can also have stale source evidence; preserve both dimensions.
 const rows=(view==='recheck'?releaseRows(today,'all',records).filter(r=>freshness(r,today)!=='recent'||r.state==='unknown'):releaseRows(today,view,records));
 return rows.filter(r=>(!universe||r.guide===universe)&&(!options.year||r.date.slice(0,4)===options.year)&&(!options.precision||r.precision===options.precision)&&(!options.evidence||r.evidence===options.evidence));
}
export function calendarEligible(row,today){
 return row?.precision==='day'&&dateBounds(row.date,'day')!==null&&freshness(row,today)==='recent'&&['announced','scheduled-window'].includes(releaseState(row,today));
}
const escapeText=s=>String(s).replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
// RFC 5545 lines fold by UTF-8 octets; continuation space counts towards the limit.
export function foldCalendarLine(line){
 const encoder=new TextEncoder();let result='',count=0;
 for(const c of line){const n=encoder.encode(c).length;if(count+n>75){result+='\r\n ';count=1;}result+=c;count+=n;}
 return result;
}
export function releaseCalendar(id,now=new Date(),records=releaseAnnouncements){
 if(!(now instanceof Date)||!Number.isFinite(now.getTime()))return null;
 const today=now.toISOString().slice(0,10),r=records.find(x=>x.id===id);
 if(!calendarEligible(r,today))return null;
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const next=new Date(r.date);next.setUTCDate(next.getUTCDate()+1);
 const compact=s=>s.replace(/-/g,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cineorder.Top//Release schedule preview//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT',`UID:${r.id}@cineorder.top`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${compact(r.date)}`,`DTEND;VALUE=DATE:${compact(next.toISOString().slice(0,10))}`,'STATUS:TENTATIVE','TRANSP:TRANSPARENT',`SUMMARY:${escapeText(r.title+' — announced schedule')}`,`DESCRIPTION:${escapeText('Selected schedule reference only. '+r.region+'. Availability not verified. Source checked '+r.checked+'. '+r.publisher+': '+r.source+' . Dates may change; this file does not update automatically.')}`,'END:VEVENT','END:VCALENDAR'];
 return lines.map(foldCalendarLine).join('\r\n')+'\r\n';
}
