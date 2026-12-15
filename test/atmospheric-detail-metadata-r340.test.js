import test from 'node:test';
import assert from 'node:assert/strict';
import {detailPreviewDescription} from '../src/browse-preferences.js';
import {titles,renderRoute} from '../src/site.js';
import {episodes,details} from '../src/editorial.js';
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
test('R340 descriptions use only recorded route-owned labels, without partial optional facts or story summaries',()=>{
 const g={name:'Example universe'},e={title:'Example film',year:2001,kind:'Film'},facts={genres:['Adventure','Science fiction'],summary:'PRIVATE-SPOILER'};
 const title=detailPreviewDescription(g,e,null,facts,2);assert.match(title,/2 listed episodes\./);assert.match(title,/Listed genres: Adventure, Science fiction\./);assert.doesNotMatch(title,/PRIVATE-SPOILER/);
 const ep=detailPreviewDescription(g,e,{label:'Episode 4',name:'A recorded name'},facts,2);assert.match(ep,/Listed episode name: A recorded name\./);assert.doesNotMatch(ep,/listed episodes|Adventure|PRIVATE-SPOILER/);
 assert.doesNotMatch(detailPreviewDescription(g,e,{label:'Episode 4',name:'x'.repeat(500)},facts),/Listed episode name/);
 assert.doesNotMatch(detailPreviewDescription(g,e,null,{genres:['x'.repeat(500)]}),/Listed genres/);
 assert.doesNotMatch(detailPreviewDescription(g,e,null,{},0),/Listed genres|listed episodes/);
});
test('R340 all rendered title and episode descriptions match recorded data, remain unique and preserve preview indexing gates',()=>{
 const descriptions=new Set(),byId=new Map(titles.map(t=>[t.e.id,t])),counts=new Map();for(const ep of episodes)counts.set(ep.parentId,(counts.get(ep.parentId)||0)+1);let genre=0,named=0,listed=0;
 const check=(path,expected)=>{assert.ok(Array.from(expected).length<=180,path);assert.ok(!descriptions.has(expected),path);descriptions.add(expected);const h=renderRoute(path,{q:'PRIVATE-QUERY-R340'}).html,head=h.split('</head>')[0];assert.ok(head.includes('name="description" content="'+esc(expected)+'"'),path);assert.match(head,/name="robots" content="noindex,nofollow"/);assert.doesNotMatch(head,/PRIVATE-QUERY-R340|rel="canonical"|application\/ld\+json/);};
 for(const {g,e} of titles){const d=detailPreviewDescription(g,e,null,details[e.id],counts.get(e.id)||0);check('/title/'+e.id,d);if(d.includes('Listed genres'))genre++;if(d.includes(' listed episode'))listed++;}
 for(const ep of episodes){const {g,e}=byId.get(ep.parentId),d=detailPreviewDescription(g,e,ep);check('/episode/'+ep.id,d);if(d.includes('Listed episode name:'))named++;}
 assert.equal(descriptions.size,titles.length+episodes.length);assert.ok(genre>200);assert.ok(listed>60);assert.ok(named>700);
});
