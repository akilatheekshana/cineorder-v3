import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseAnnouncements,releaseRows} from '../src/release-radar.js';
import {calendarEligible,releaseCalendar,releaseCalendarBatch,reviewQueue,plannerRows,scheduleDistance,releaseOverview} from '../src/release-planner.js';
import {shortlistSnapshot,shortlistText,shortlistCalendar} from '../src/release-shortlist.js';
import {releaseRecordPage,archiveSelection} from '../src/release-records.js';
import {renderRoute,titles} from '../src/site.js';
import {details} from '../src/editorial.js';
import {readFileSync} from 'node:fs';
import {releaseEvidenceReview} from '../scripts/release-evidence-review.js';
const today='2026-12-16',now=new Date(today+'T12:00:00Z'),id='radar-dragon-two',row=releaseAnnouncements.find(r=>r.id===id);
test('corrected live-action announcement remains separate from animated title, old reference and all approval gates',()=>{
 assert.equal(row.date,'2027-05-21');assert.equal(row.checked,today);assert.equal(row.scheduleConflict,true);assert.equal(row.commercialClearance,false);assert.equal(row.availability,'unverified');assert.equal(titles.find(t=>t.e.id==='how-to-train-your-dragon-animated-2').e.year,2014);
 assert.ok(!titles.some(t=>t.e.id===id));assert.equal(releaseAnnouncements.length,6);
 const historical=JSON.parse(readFileSync(new URL('../docs/PHASE05-E2-RELEASE-RADAR-R118.json',import.meta.url))).records;
 const recheck=JSON.parse(readFileSync(new URL('../docs/RELEASE-RECHECK-2026-12-16.json',import.meta.url)));
 assert.equal(historical.find(r=>r.id===id).date,'2027-06-11');assert.equal(releaseEvidenceReview(historical,recheck).changedDate,1);assert.equal(releaseEvidenceReview(releaseAnnouncements,recheck).changedDate,1);assert.equal(releaseEvidenceReview(releaseAnnouncements,recheck).precisionCandidates,0);
});
test('conflicting date surfaced consistently and held out of every calendar download path',()=>{
 assert.equal(calendarEligible(row,today),false);assert.equal(scheduleDistance(row,today),'');assert.equal(releaseCalendar(id,now),null);assert.doesNotMatch(releaseCalendarBatch({view:'all'},now)??'',new RegExp(id));assert.equal(reviewQueue(plannerRows(today,'recheck',''),today)[0].row.id,id);assert.ok(releaseRows(today,'recheck').some(r=>r.id===id));
 assert.equal(releaseOverview([row],today).recheck,1);assert.equal(archiveSelection([row],today).counts.review,1);
 const snapshot=shortlistSnapshot([row],today),text=shortlistText(snapshot,[id]);assert.match(text,/May 21, 2027/);assert.match(text,/Publisher schedule conflict/);assert.ok(text.includes(row.conflictingSource));assert.equal(shortlistCalendar(snapshot,[id],now),null);
 const html=releaseRecordPage([row],id,today);assert.match(html,/May 21, 2027/);assert.match(html,/June 11, 2027/);assert.ok(html.includes(row.conflictingSource));assert.doesNotMatch(html,/Download tentative calendar entry/);
 const all=renderRoute('/release-radar',{view:'all'}).html;assert.match(all,/datetime="2027-05-21"/);assert.match(all,/Publisher schedule conflict/);
});
test('story editorial updates are substantive and retain factual counts and runtime qualifiers',()=>{
 assert.match(details['star-wars-cw1'].summary,/Anakin and Ahsoka/);assert.match(details['star-wars-cw1'].summary,/22-episode/);
 assert.match(details['fast-and-furious-turbo'].summary,/dialogue-free/);assert.match(details['fast-and-furious-turbo'].summary,/6 minutes 10 seconds/);
 assert.match(details['fast-and-furious-bandoleros'].summary,/Dominican Republic/);assert.match(details['fast-and-furious-bandoleros'].summary,/20 minutes 20 seconds/);
 assert.equal(details['fast-and-furious-turbo'].runtime,6);assert.equal(details['fast-and-furious-bandoleros'].runtime,20);
});
test('DreamWorks exact Shrek date replaces month precision without a regional or availability claim',()=>{
 const shrek=releaseAnnouncements.find(r=>r.id==='radar-shrek-five');
 const historical=JSON.parse(readFileSync(new URL('../docs/PHASE05-E2-RELEASE-RADAR-R118.json',import.meta.url))).records.find(r=>r.id===shrek.id);
 const research=JSON.parse(readFileSync(new URL('../docs/RELEASE-RECHECK-2026-12-16.json',import.meta.url))).records.find(r=>r.id===shrek.id);
 assert.equal(historical.date,'2027-06');assert.equal(historical.precision,'month');assert.equal(research.precisionCandidate.date,shrek.date);
 assert.equal(research.precisionCandidate.source,shrek.source);assert.equal(shrek.date,'2027-06-30');assert.equal(shrek.precision,'day');
 assert.equal(shrek.publisher,'DreamWorks Animation');assert.match(shrek.region,/Territory not specified/);assert.equal(shrek.availability,'unverified');assert.equal(shrek.commercialClearance,false);
 assert.equal(calendarEligible(shrek,today),true);
 const event=releaseCalendar(shrek.id,now);assert.match(event,/DTSTART;VALUE=DATE:20270630/);assert.match(event,/STATUS:TENTATIVE/);assert.match(event,/Availability not verified/);
 assert.match(renderRoute('/release-radar',{view:'all'}).html,/datetime="2027-06-30">June 30, 2027/);
 assert.equal(calendarEligible({...shrek,date:'2027-06',precision:'month'},today),false);
});

test('release review flags publisher disagreements even with matching dates and distinguishes adopted day precision',()=>{
 const recheck=JSON.parse(readFileSync(new URL('../docs/RELEASE-RECHECK-2026-12-16.json',import.meta.url)));
 const review=releaseEvidenceReview(releaseAnnouncements,recheck);
 assert.deepEqual(review.conflicts,['radar-dragon-two']);
 assert.ok(review.requiresReview.includes('radar-dragon-two'));
 const shrek=review.rows.find(row=>row.id==='radar-shrek-five');
 assert.equal(shrek.precisionMatched,true);assert.deepEqual(shrek.reviewReasons,[]);
 assert.equal(shrek.publicationAuthorized,false);
 const row=recheck.records.find(row=>row.id==='radar-dragon-two');
 for(const patch of [{conflictingSource:'http://example.invalid'},{corroboration:['javascript:void(0)']},{previousDate:row.date}]){
  assert.throws(()=>releaseEvidenceReview(releaseAnnouncements,{...recheck,records:[{...row,...patch}]}));
 }
});
