import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPrivateDashboard} from '../scripts/offline-admin-dashboard.js';
const model={mode:'offline-only',role:'auditor',publicationAuthorized:false,authActivated:false,catalogue:{guides:40,titles:328,episodes:910},counts:{draft:1,reviewed:0,approved:1,rejected:0},permissions:['dashboard','record'],history:[],proposals:[{proposal_id:'p-draft',state:'draft',version:1,change:{entityId:'star-wars-1',field:'summary',previous:{presence:'present',valueJSON:JSON.stringify('Existing & safe')},proposed:'<script>alert(1)</script>',reason:'Reason & detail',creator:'editor-a'},evidence:{sourceIds:['source-1','<img>'],rightsClearance:false,publicationAuthorized:false}},{proposal_id:'p-approved',state:'approved',version:3,change:{entityId:'other-title',field:'genres',previous:{presence:'unknown',valueJSON:null},proposed:['Drama','Adventure'],reason:'Synthetic review',creator:'editor-b'},evidence:{sourceIds:['source-2'],reviewer:'reviewer-a',reviewNote:'Reviewed only',approver:'owner-a',approvalNote:'Offline approval only',rightsClearance:false,publicationAuthorized:false}}]};
test('R167 dashboard displays exact review values, source references, decisions and blocked publication without executable markup',()=>{
 const before=JSON.stringify(model),html=renderPrivateDashboard(model);
 for(const text of ['Cineorder.Top','2 of 2 proposals shown','Existing &amp; safe','&lt;script&gt;alert(1)&lt;/script&gt;','&lt;img&gt;','[&quot;Drama&quot;,&quot;Adventure&quot;]','Not recorded (unknown)','reviewer-a','Offline approval only','Approved offline — publication blocked','not verification of the proposed value'])assert.ok(html.includes(text),text);
 assert.doesNotMatch(html,/<(?:script|iframe|form|img|a\s)\b|https?:\/\//i);
 assert.equal(JSON.stringify(model),before);
});
test('R167 dashboard filters only the visible queue and handles empty results without mutating totals',()=>{
 const filtered=renderPrivateDashboard(model,{state:'draft'});assert.match(filtered,/1 of 2 proposals shown/);assert.match(filtered,/p-draft/);assert.doesNotMatch(filtered,/p-approved|other-title/);
 assert.match(renderPrivateDashboard(model,{state:'rejected'}),/No matching proposals/);
 for(const options of [{state:'all'},{state:'<script>'},{publish:true},null,[]])assert.throws(()=>renderPrivateDashboard(model,options),/Invalid offline dashboard filter/);
 assert.throws(()=>renderPrivateDashboard({...model,publicationAuthorized:true}),/Offline dashboard model required/);
});

test('R168 review filtering and pagination preserve full totals and show exact array boundaries',()=>{
 const proposals=Array.from({length:52},(_,i)=>({...model.proposals[0],proposal_id:'p-'+i,change:{...model.proposals[0].change,entityId:'title-'+i,creator:i%2?'EDITOR-A':'editor-b'}}));
 const m={...model,baseRevision:'review:baseline',proposals,counts:{draft:52,reviewed:0,approved:0,rejected:0},history:Array.from({length:21},(_,i)=>({action:'create',actor_ref:'editor-a',target_ref:'event-'+i,occurred_at:'2026-12-13'}))};
 const before=JSON.stringify(m),html=renderPrivateDashboard(m,{state:'draft',field:'summary',query:'editor-a',page:2});
 assert.match(html,/1 of 52 proposals shown/);assert.match(html,/26 matching proposals · Page 2 of 2/);assert.match(html,/title-51/);assert.doesNotMatch(html,/<h3>title-1 ·/);
 assert.match(html,/Catalogue revision: review:baseline/);assert.match(html,/Showing 20 of 21 events/);assert.match(html,/Proposal event-20/);assert.doesNotMatch(html,/Proposal event-0</);
 assert.equal(JSON.stringify(m),before);
 assert.throws(()=>renderPrivateDashboard(m,{page:4}),/page out of range/);
 for(const opts of [{page:0},{page:1.5},{field:'id'},{query:'x'.repeat(161)},{query:2}])assert.throws(()=>renderPrivateDashboard(m,opts),/Invalid offline dashboard filter/);
 const exact=renderPrivateDashboard({...model,proposals:[{...model.proposals[1],change:{...model.proposals[1].change,proposed:['A, B','C']}}]});
 assert.match(exact,/\[&quot;A, B&quot;,&quot;C&quot;\]/);
});
