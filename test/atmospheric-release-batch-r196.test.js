import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {releaseAnnouncements} from '../src/release-radar.js';
import {releaseCalendarBatch,calendarSelection,releaseOverview,plannerRows,batchCalendarHref} from '../src/release-planner.js';
import {detailPreviewDescription} from '../src/browse-preferences.js';
import {renderRoute,local,titles} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import worker from '../src/worker.js';
const now=new Date('2026-12-14T12:00:00Z'),today='2026-12-14';
test('R196 selected calendar combines eligible records with distinct UIDs',()=>{
 const q={view:'all',year:'2026'},text=releaseCalendarBatch(q,now);
 assert.equal(calendarSelection(today,q).length,2);assert.equal(text.match(/BEGIN:VCALENDAR/g).length,1);assert.equal(text.match(/BEGIN:VEVENT/g).length,2);assert.equal(new Set(text.match(/^UID:.*$/gm)).size,2);assert.equal(text.match(/STATUS:TENTATIVE/g).length,2);assert.doesNotMatch(text,/BEGIN:VALARM|Shrek/);
 assert.equal(releaseCalendarBatch({year:'2027',precision:'month'},now),null);assert.equal(releaseCalendarBatch({},new Date('2027-01-12')),null);assert.equal(releaseCalendarBatch({},new Date('bad')),null);
 assert.equal(calendarSelection(today,{universe:'dune'}).length,1);
});
test('R196 summary independently reports stale passed dates and month precision',()=>{
 assert.deepEqual(releaseOverview(plannerRows(today,'all',''),today),{total:6,eligible:4,recheck:1,month:1,passed:0});
 const later='2027-01-12';assert.deepEqual(releaseOverview(plannerRows(later,'all',''),later),{total:6,eligible:0,recheck:6,month:1,passed:2});
 assert.equal(batchCalendarHref('all','dune',{year:'2026',evidence:'indexed',q:'private'}),'/release-calendar.ics?view=all&universe=dune&year=2026&evidence=indexed');
});
test('R196 calendar HTTP selection is read only, filtered, noindex and no-store',async()=>{
 const url='https://staging.invalid/release-calendar.ics?universe=dune&year=2026';const r=await worker.fetch(new Request(url));const expected=releaseCalendarBatch({universe:'dune',year:'2026'});assert.equal(r.status,expected?200:404);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.match(r.headers.get('content-security-policy'),/default-src 'none'/);if(expected){assert.match(await r.text(),/UID:radar-dune-three@cineorder.top/);assert.match(r.headers.get('content-disposition'),/attachment/);}assert.equal(await (await worker.fetch(new Request(url,{method:'HEAD'}))).text(),'');assert.equal((await worker.fetch(new Request(url,{method:'POST'}))).status,405);assert.equal((await worker.fetch(new Request('https://staging.invalid/release-calendar.ics?precision=month'))).status,404);
});
test('R196 filtered release overview is accessible and only eligible exports are linked',()=>{
 const {html}=renderRoute('/release-radar',{view:'all',year:'2027',precision:'month'});assert.match(html,/aria-label="Filtered release overview"/);assert.match(html,/No eligible exact dates in this selection/);assert.doesNotMatch(html,/href="\/release-calendar\.ics/);
});
test('R196 route metadata is bounded, route specific, spoiler neutral and noindex',()=>{
 const {g,e}=titles[0],ep=episodes[0];const a=detailPreviewDescription(g,e);assert.match(a,/1977/);assert.match(a,/Star Wars/);assert.ok(a.length<=180);const h=renderRoute('/title/'+e.id,{q:'PRIVATE-QUERY'}).html;assert.match(h,/name="description" content="A New Hope \(1977\)/);assert.match(h,/name="robots" content="noindex,nofollow"/);assert.doesNotMatch(h,/PRIVATE-QUERY|rel="canonical"/);const parent=titles.find(t=>t.e.id===ep.parentId);assert.ok(detailPreviewDescription(parent.g,parent.e,ep).includes(ep.label));assert.match(renderRoute('/episode/'+ep.id).html,/Episode reference in Star Wars/);
});
test('R196 researched expansion is a quarantined proposal, not a published catalogue mutation',()=>{
 const p=JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R196-PIXAR-CANDIDATES.json',import.meta.url)));assert.equal(p.status,'research-only');assert.equal(p.publicationAuthorized,false);assert.equal(p.commercialClearance,false);assert.equal(p.scopeApproved,false);assert.equal(p.groups.length,6);assert.equal(p.groups.flatMap(g=>g.titles).length,16);assert.equal(p.releaseCandidates.length,1);assert.equal(p.releaseCandidates[0].publicationAuthorized,false);assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(releaseAnnouncements.length,6);for(const group of p.groups){assert.ok(group.titles.every((t,i)=>!i||t.year>=group.titles[i-1].year));assert.ok(!local.some(g=>g.name===group.proposedGuide));}
});
