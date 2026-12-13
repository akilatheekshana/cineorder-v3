import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPrivateDashboard} from '../scripts/offline-admin-dashboard.js';
const model={mode:'offline-only',role:'auditor',publicationAuthorized:false,authActivated:false,catalogue:{guides:40,titles:328,episodes:910},counts:{draft:1,reviewed:0,approved:1,rejected:0},permissions:['dashboard','record'],history:[],proposals:[{proposal_id:'p-draft',state:'draft',version:1,change:{entityId:'star-wars-1',field:'summary',previous:{presence:'present',valueJSON:JSON.stringify('Existing & safe')},proposed:'<script>alert(1)</script>',reason:'Reason & detail',creator:'editor-a'},evidence:{sourceIds:['source-1','<img>'],rightsClearance:false,publicationAuthorized:false}},{proposal_id:'p-approved',state:'approved',version:3,change:{entityId:'other-title',field:'genres',previous:{presence:'unknown',valueJSON:null},proposed:['Drama','Adventure'],reason:'Synthetic review',creator:'editor-b'},evidence:{sourceIds:['source-2'],reviewer:'reviewer-a',reviewNote:'Reviewed only',approver:'owner-a',approvalNote:'Offline approval only',rightsClearance:false,publicationAuthorized:false}}]};
test('R167 dashboard displays exact review values, source references, decisions and blocked publication without executable markup',()=>{
 const before=JSON.stringify(model),html=renderPrivateDashboard(model);
 for(const text of ['Cineorder.Top','2 of 2 proposals shown','Existing &amp; safe','&lt;script&gt;alert(1)&lt;/script&gt;','&lt;img&gt;','Drama, Adventure','Not recorded (unknown)','reviewer-a','Offline approval only','Approved offline — publication blocked','not verification of the proposed value'])assert.ok(html.includes(text),text);
 assert.doesNotMatch(html,/<(?:script|iframe|form|img|a\s)\b|https?:\/\//i);
 assert.equal(JSON.stringify(model),before);
});
test('R167 dashboard filters only the visible queue and handles empty results without mutating totals',()=>{
 const filtered=renderPrivateDashboard(model,{state:'draft'});assert.match(filtered,/1 of 2 proposals shown/);assert.match(filtered,/p-draft/);assert.doesNotMatch(filtered,/p-approved|other-title/);
 assert.match(renderPrivateDashboard(model,{state:'rejected'}),/No matching proposals/);
 for(const options of [{state:'all'},{state:'<script>'},{publish:true},null,[]])assert.throws(()=>renderPrivateDashboard(model,options),/Invalid offline dashboard filter/);
 assert.throws(()=>renderPrivateDashboard({...model,publicationAuthorized:true}),/Offline dashboard model required/);
});
