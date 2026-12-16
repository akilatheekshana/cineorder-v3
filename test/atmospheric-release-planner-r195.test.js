import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseAnnouncements} from '../src/release-radar.js';
import {freshness,releasePlannerOptions,plannerRows,calendarEligible,foldCalendarLine,releaseCalendar} from '../src/release-planner.js';
import {renderRoute} from '../src/site.js';
import {previewDescription} from '../src/browse-preferences.js';
import worker from '../src/worker.js';
const now=new Date('2026-12-14T12:00:00Z'),today='2026-12-14';
const first=releaseAnnouncements[0],shrek=releaseAnnouncements.find(x=>x.id==='radar-shrek-five'),month={...shrek,date:'2027-06',precision:'month'};
test('release planner filters compose without altering original records',()=>{
 const before=JSON.stringify(releaseAnnouncements);
 assert.deepEqual(plannerRows(today,'all','',{year:'2027',precision:'day',evidence:'page'}).map(r=>r.id),['radar-supernova',shrek.id]);
 assert.equal(plannerRows(today,'all','marvel',{year:'2027'}).length,0);
 assert.equal(JSON.stringify(releaseAnnouncements),before);
 assert.deepEqual(releasePlannerOptions({year:'<script>',precision:'bad',evidence:'bad'}),{regions:['North America',"Territory not specified by DreamWorks' franchise listing","Territory not specified by Legendary's listing",'US-facing studio listing','United States (Disney US movie listing)'].sort(),region:'',year:'',precision:'',evidence:'',years:['2026','2027','2028']});
});
test('source freshness is independent of elapsed dates; stale past dates join recheck',()=>{
 assert.equal(freshness(first,today),'recent');assert.equal(freshness(first,'2027-01-11'),'stale');assert.equal(freshness(first,'2026-12-11'),'unknown');assert.equal(freshness(first,'bad'),'unknown');
 assert.ok(plannerRows('2027-01-11','passed','').some(r=>r.id===first.id));assert.ok(plannerRows('2027-01-11','recheck','').some(r=>r.id===first.id));
});
test('calendar export is restricted to exact recently checked not-passed dates',()=>{
 assert.equal(calendarEligible(first,today),true);assert.equal(calendarEligible(month,today),false);assert.equal(calendarEligible(first,'2026-12-19'),false);assert.equal(calendarEligible(first,'2027-01-11'),false);
 assert.equal(releaseCalendar(shrek.id,new Date('2026-12-16T12:00:00Z'))?.includes('UID:radar-shrek-five@cineorder.top'),true);assert.equal(releaseCalendar(month.id,now,[month]),null);assert.equal(releaseCalendar('missing',now),null);assert.equal(releaseCalendar(first.id,new Date('bad')),null);
 const text=releaseCalendar(first.id,now);assert.match(text,/DTSTART;VALUE=DATE:20261218\r\nDTEND;VALUE=DATE:20261219/);assert.match(text,/DTSTAMP:20261214T120000Z/);assert.match(text,/STATUS:TENTATIVE/);assert.match(text,/TRANSP:TRANSPARENT/);assert.doesNotMatch(text,/BEGIN:VALARM/);assert.match(text.replace(/\r\n /g,''),/Availability not verified/);
});
test('calendar text folding respects UTF-8 and prevents injected property lines',()=>{
 const s='SUMMARY:'+'🎬'.repeat(40),folded=foldCalendarLine(s);assert.equal(folded.replace(/\r\n /g,''),s);assert.ok(folded.split('\r\n').every(x=>Buffer.byteLength(x)<=75));
 const records=[{...first,title:'Title\r\nATTENDEE:evil,;\\'}];const text=releaseCalendar(first.id,now,records);assert.doesNotMatch(text,/\r\nATTENDEE:/);assert.match(text.replace(/\r\n /g,''),/Title\\nATTENDEE:evil\\,\\;\\\\/);
});
test('release navigation retains exact-date filters and calendar link',()=>{
 const {html}=renderRoute('/release-radar',{view:'all',year:'2027',precision:'day',evidence:'page'});
 assert.match(html,/2 of 6 recorded announcements/);assert.match(html,/Shrek 5/);assert.doesNotMatch(html,/Avengers: Doomsday/);assert.match(html,/name="year"/);assert.match(html,/year=2027&amp;precision=day&amp;evidence=page/);assert.match(html,/Clear schedule filters/);assert.match(html,/href="\/release-calendar\//);
});
test('calendar endpoint keeps staging security, no caching, HEAD and method checks',async()=>{
 const date=new Date(),expected=releaseCalendar(first.id,date);const url='https://staging.invalid/release-calendar/'+first.id+'.ics';
 const res=await worker.fetch(new Request(url));assert.equal(res.status,expected?200:404);assert.equal(res.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(res.headers.get('Cache-Control'),'no-store');assert.match(res.headers.get('Content-Security-Policy'),/default-src 'none'/);
 if(expected){assert.match(res.headers.get('Content-Type'),/^text\/calendar/);assert.match(res.headers.get('Content-Disposition'),/^attachment/);assert.match(await res.text(),/BEGIN:VCALENDAR/);}
 const head=await worker.fetch(new Request(url,{method:'HEAD'}));assert.equal(await head.text(),'');assert.equal((await worker.fetch(new Request(url,{method:'POST'}))).status,405);
 for(const id of ['missing'])assert.equal((await worker.fetch(new Request('https://staging.invalid/release-calendar/'+id+'.ics'))).status,404);
});
test('coverage SEO descriptions are contextual without activation or query reflection',()=>{
 assert.match(previewDescription('Catalogue coverage'),/Field presence is not factual verification/);assert.match(previewDescription('Star Wars catalogue coverage',{name:'Star Wars'}),/Unfilled fields may not apply/);
 const {html}=renderRoute('/catalogue-coverage',{q:'PRIVATE-QUERY'});assert.match(html,/name="robots" content="noindex,nofollow"/);assert.doesNotMatch(html,/PRIVATE-QUERY|rel="canonical"/);
});
