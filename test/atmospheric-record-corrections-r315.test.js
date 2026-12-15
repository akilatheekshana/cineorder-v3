import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {renderRoute,titles} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import {feedbackDraftMarkup,setupFeedbackDraft,buildFeedbackDraft} from '../src/feedback-draft.js';
import client from '../src/foundation-client.js';
import worker from '../src/worker.js';
const section=html=>/<section class="tile" id="feedback-draft">[\s\S]*?<\/section>/.exec(html)?.[0];
test('R315 every listed title and episode receives one prefilled local correction composer with canonical record path',()=>{
 const paths=[...titles.map(({e})=>'/title/'+e.id),...episodes.map(e=>'/episode/'+e.id)];
 for(const path of paths){const page=renderRoute(path),html=page.html,form=section(html);assert.equal(page.status,200,path);assert.ok(form,path);assert.equal((html.match(/id="feedback-draft"/g)||[]).length,1,path);assert.match(html,/<summary>Prepare a correction for this record<\/summary>/);assert.ok(form.includes('id="feedback-page" type="text" maxlength="160" autocomplete="off" placeholder="/title/example" value="'+path+'"'),path);assert.match(form,/id="feedback-fields" disabled/);assert.doesNotMatch(form,/<form\b|type="submit"|<script|https?:\/\//);}
 for(const path of ['/title/star-wars-1','/episode/star-wars-cw1-ep1'])assert.equal(section(renderRoute(path+'/',{q:'PRIVATE-QUERY'}).html),section(renderRoute(path).html));
 const about=section(renderRoute('/about.html').html);assert.ok(about);assert.doesNotMatch(about,/placeholder="\/title\/example" value=/);
 for(const path of ['/watchlist','/data-vault','/title/not-listed','/episode/not-listed','/search'])assert.equal(section(renderRoute(path).html),undefined);
 for(const path of ['/title/../private','/episode/x?secret=1','/title/x"','//evil.invalid','/title/x#private','/title/'])assert.throws(()=>feedbackDraftMarkup(path),/Invalid record feedback context/);
});
test('R315 prefilled context remains editable and local drafts require explicit review and download',()=>{
 class E{constructor(){this.value='';this.listeners={};this.disabled=true;this.hidden=true;this.textContent='';}addEventListener(k,f){this.listeners[k]=f;}focus(){}}
 const ids=['fields','category','page','issue','expected','evidence','create','clear','output','preview','download','download-json','status'],nodes=new Map(ids.map(k=>[k,new E()])),doc={querySelector:s=>nodes.get(s.replace('#feedback-',''))},calls=[];
 nodes.get('page').value='/episode/star-wars-cw1-ep1';setupFeedbackDraft(doc,(...v)=>calls.push(v),buildFeedbackDraft);
 assert.equal(nodes.get('page').value,'/episode/star-wars-cw1-ep1');assert.equal(nodes.get('fields').disabled,false);assert.equal(calls.length,0);
 nodes.get('category').value='catalogue';nodes.get('issue').value='Synthetic correction report';nodes.get('create').listeners.click();assert.match(nodes.get('preview').value,/Affected page: \/episode\/star-wars-cw1-ep1/);assert.equal(calls.length,0);
 nodes.get('download-json').listeners.click();assert.equal(JSON.parse(calls[0][0]).page,'/episode/star-wars-cw1-ep1');assert.equal(JSON.parse(calls[0][0]).status,'local-draft-not-submitted');
 nodes.get('page').value='/title/star-wars-1';nodes.get('page').listeners.input();nodes.get('download-json').listeners.click();assert.equal(calls.length,1);assert.equal(nodes.get('output').hidden,true);new vm.Script(client);
});
test('R315 corrections are not submitted to a server and indexing protections stay active',async()=>{
 const response=await worker.fetch(new Request('https://staging.invalid/title/star-wars-1?q=PRIVATE-QUERY'));const html=await response.text();assert.equal(response.status,200);assert.ok(section(html));assert.doesNotMatch(section(html),/PRIVATE-QUERY/);assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(response.headers.get('Cache-Control'),'no-store');assert.doesNotMatch(html,/rel="canonical"|application\/ld\+json/);
 assert.equal((await worker.fetch(new Request('https://staging.invalid/api/feedback'))).status,404);assert.equal((await worker.fetch(new Request('https://staging.invalid/api/feedback',{method:'POST'}))).status,405);
});
