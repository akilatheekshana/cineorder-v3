import test from 'node:test';
import assert from 'node:assert/strict';
import {releaseRows,releaseMonthGroups,releaseDateLabel} from '../src/release-radar.js';
import {renderRoute} from '../src/site.js';
test('R164 groups announced dates chronologically without changing schedule records',()=>{
 const rows=releaseRows('2026-12-12','all'),snapshot=JSON.stringify(rows),groups=releaseMonthGroups([...rows].reverse());
 assert.deepEqual(groups.map(g=>g.month),['2026-12','2027-03','2027-05','2027-06','2028-03']);
 assert.equal(groups.reduce((n,g)=>n+g.entries.length,0),rows.length);
 assert.equal(JSON.stringify(rows),snapshot);
 assert.equal(releaseDateLabel(groups.find(g=>g.month==='2027-06').entries.find(r=>r.id==='radar-shrek-five')),'June 30, 2027');
 assert.deepEqual(releaseMonthGroups([{date:'invalid',precision:'day'}]).map(g=>g.label),['Date not established']);
});
test('R164 full radar has semantic month headings, intact references, and result count',()=>{
 const html=renderRoute('/release-radar',{view:'all'}).html;
 assert.match(html,/6 of 6 recorded announcements shown/);
 for(const month of ['2026-12','2027-03','2027-05','2027-06','2028-03'])assert.match(html,new RegExp('aria-labelledby="release-month-'+month+'"><h3 id="release-month-'+month+'"'));
 assert.match(html,/<h4>Shrek 5<\/h4>/);assert.match(html,/datetime="2027-06-30">June 30, 2027<\/time>/);
 assert.match(html,/Availability not verified/);assert.match(html,/Commercial rights review remains open/);
 assert.doesNotMatch(renderRoute('/').html,/id="release-month-/);
});
