import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {releaseAnnouncements} from '../src/release-radar.js';
import {plannerRows,withinReleaseHorizon,releaseHorizon,calendarSelection,batchCalendarHref,releaseCalendarBatch} from '../src/release-planner.js';
import {releaseRadarHref} from '../src/discovery-controls.js';
import {releaseEvidenceReview} from '../scripts/release-evidence-review.js';
import worker from '../src/worker.js';
const today='2026-12-14',now=new Date(today+'T12:00:00Z');
test('R204 planning windows include exactly the specified UTC day count and month overlap',()=>{
 const row=(date,precision='day')=>({date,precision});assert.equal(withinReleaseHorizon(row('2027-01-12'),today,'30'),true);assert.equal(withinReleaseHorizon(row('2027-01-13'),today,'30'),false);assert.equal(withinReleaseHorizon(row('2026-12-13'),today,'30'),false);assert.equal(withinReleaseHorizon(row('2026-12','month'),today,'30'),true);assert.equal(withinReleaseHorizon(row('2027-01','month'),today,'30'),true);assert.equal(withinReleaseHorizon(row('2027-02','month'),today,'30'),false);assert.equal(withinReleaseHorizon(row('2026-12-14'),'bad','30'),false);assert.equal(releaseHorizon('<bad>'),'');
});
test('R204 filters and batch calendar share the same horizon without extending freshness',()=>{
 const query={view:'all',horizon:'30'};assert.deepEqual(plannerRows(today,'all','',query).map(r=>r.id),['radar-doomsday','radar-dune-three']);assert.equal(calendarSelection(today,query).length,2);assert.equal(releaseCalendarBatch({...query,precision:'month'},now),null);assert.equal(calendarSelection('2027-01-12',query).length,0);assert.equal(batchCalendarHref('all','dune',query),'/release-calendar.ics?view=all&universe=dune&horizon=30');assert.equal(releaseRadarHref('all','dune',query),'/release-radar?view=all&universe=dune&horizon=30');
});
test('R204 planning window is reflected in navigation and exports with all staging protections',async()=>{
 const res=await worker.fetch(new Request('https://staging.invalid/release-radar?view=all&horizon=30'));const h=await res.text();assert.equal(res.status,200);assert.equal(res.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(res.headers.get('Cache-Control'),'no-store');assert.match(h,/name="horizon"/);assert.match(h,/value="30" selected/);assert.match(h,/view=passed&amp;horizon=30/);assert.match(h,/Month-only records are included if their announced month overlaps/);const actual=releaseCalendarBatch({view:'all',horizon:'30'});const cal=await worker.fetch(new Request('https://staging.invalid/release-calendar.ics?view=all&horizon=30'));assert.equal(cal.status,actual?200:404);assert.equal(cal.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal((await worker.fetch(new Request('https://staging.invalid/release-calendar.ics?view=all&horizon=30',{method:'POST'}))).status,405);
});
test('R204 research comparison retains the immutable public source, precision and freshness gates',()=>{
 const snapshot=JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R200-RELEASE-RECHECK.json',import.meta.url),'utf8')),historical=JSON.parse(readFileSync(new URL('../docs/PHASE05-E2-RELEASE-RADAR-R118.json',import.meta.url),'utf8')).records,before=JSON.stringify(historical);const r=releaseEvidenceReview(historical,snapshot);assert.equal(r.reviewed,6);assert.equal(r.sameDate,6);assert.equal(r.changedDate,0);assert.equal(r.precisionCandidates,1);assert.equal(r.rows.find(x=>x.id==='radar-shrek-five').recordedDate,'2027-06');assert.equal(r.rows.find(x=>x.id==='radar-shrek-five').precisionCandidate.date,'2027-06-30');assert.equal(r.publicationAuthorized,false);assert.deepEqual(r.missing,[]);assert.equal(JSON.stringify(historical),before);assert.throws(()=>releaseEvidenceReview(historical,{...snapshot,publicationAuthorized:true}),/gate mismatch/);assert.throws(()=>releaseEvidenceReview(historical,{...snapshot,records:[...snapshot.records,snapshot.records[0]]}),/Invalid recheck/);
});
