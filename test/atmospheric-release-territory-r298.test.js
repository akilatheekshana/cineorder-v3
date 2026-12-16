import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseAnnouncements} from '../src/release-radar.js';
import {releasePlannerOptions,plannerRows,calendarSelection,releaseCalendarBatch,batchCalendarHref,calendarEligible} from '../src/release-planner.js';
import {releaseRadarHref} from '../src/discovery-controls.js';
import {archiveSelection} from '../src/release-records.js';
import worker from '../src/worker.js';
const today='2026-12-14',now=new Date(today+'T12:00:00Z');
test('R298 exact territory filtering intersects with existing planner and archive filters without inventing geographic coverage',()=>{
 const before=JSON.stringify(releaseAnnouncements),options=releasePlannerOptions();
 assert.equal(options.regions.length,5);
 const shrek=releaseAnnouncements.find(r=>r.id==='radar-shrek-five');
 assert.equal(shrek.region,"Territory not specified by DreamWorks' franchise listing");
 assert.deepEqual(plannerRows(today,'all','',{region:shrek.region}).map(r=>r.id),[shrek.id]);
 for(const region of options.regions){const query={region,view:'all'};const expected=releaseAnnouncements.filter(r=>r.region===region);assert.deepEqual(new Set(plannerRows(today,'all','',query).map(r=>r.id)),new Set(expected.map(r=>r.id)));assert.deepEqual(new Set(archiveSelection(releaseAnnouncements,today,query).rows.map(r=>r.id)),new Set(expected.map(r=>r.id)));assert.deepEqual(calendarSelection(today,query).map(r=>r.id),plannerRows(today,'all','',query).filter(r=>calendarEligible(r,today)).map(r=>r.id));}
 assert.deepEqual(plannerRows(today,'all','',{region:'North America',horizon:'30'}).map(r=>r.id),['radar-dune-three']);assert.equal(plannerRows(today,'all','dune',{region:'US-facing studio listing'}).length,0);assert.equal(releasePlannerOptions({region:'Sri Lanka'}).region,'');assert.equal(JSON.stringify(releaseAnnouncements),before);
});
test('R298 region survives navigation and calendar links without changing eligibility',()=>{
 const q={view:'all',region:'North America',horizon:'30'};for(const href of [releaseRadarHref('all','',q),batchCalendarHref('all','',q)]){const p=new URL(href,'https://staging.invalid').searchParams;assert.equal(p.get('region'),q.region);assert.equal(p.get('horizon'),'30');}const ics=releaseCalendarBatch(q,now);assert.match(ics,/UID:radar-dune-three@cineorder.top/);assert.doesNotMatch(ics,/UID:radar-doomsday/);assert.equal(releaseCalendarBatch({...q,precision:'month'},now),null);assert.equal(releaseCalendarBatch(q,new Date('2027-02-01')),null);
});
test('R298 GET radar, archive and calendar retain protection and the same recorded territory scope',async()=>{
 const region='North America',q=new URLSearchParams({view:'all',region});for(const path of ['/release-radar','/release-radar/records']){const res=await worker.fetch(new Request('https://staging.invalid'+path+'?'+q));const html=await res.text();assert.equal(res.status,200);assert.equal(res.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(res.headers.get('Cache-Control'),'no-store');assert.match(html,/name="region"/);assert.match(html,/value="North America" selected/);assert.match(html,/not local availability/);assert.doesNotMatch(html,/Avengers: Doomsday/);if(path==='/release-radar')assert.match(html,/view=passed&amp;region=North\+America/);}
 const actual=releaseCalendarBatch({view:'all',region}),res=await worker.fetch(new Request('https://staging.invalid/release-calendar.ics?'+q));assert.equal(res.status,actual?200:404);if(actual)assert.match(await res.text(),/UID:radar-dune-three@cineorder.top/);assert.equal(res.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal((await worker.fetch(new Request('https://staging.invalid/release-calendar.ics?'+q,{method:'POST'}))).status,405);
});
