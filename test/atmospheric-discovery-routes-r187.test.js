import test from 'node:test';
import assert from 'node:assert/strict';
import catalogue from '../src/catalogue.js';
import worker from '../src/worker.js';
const get=async path=>{const response=await worker.fetch(new Request('https://fixture.invalid'+path));assert.equal(response.status,200);return response.text();};
test('guide filters preserve original sequence and full progress membership',async()=>{
 const guide=catalogue.find(g=>g.id==='star-wars');
 const html=await get('/guides/star-wars.html?type=season&q=clone%20wars');
 assert.match(html,/7 of 43 entries/);assert.match(html,/id="star-wars-cw1" class="entry title-card" value="8"/);assert.doesNotMatch(html,/id="star-wars-cw-film" class="entry title-card"/);
 assert.ok(html.includes('data-title-ids="'+guide.entries.map(e=>e.id).join(',')+'"'));
 assert.match(html,/order=chronological&amp;view=list&amp;q=clone%20wars&amp;type=season/);
 const empty=await get('/guides/star-wars.html?view=grid&q=no-such-title');assert.match(empty,/No titles match these filters/);assert.match(empty,/order=release&amp;view=grid#title-browser">Clear title filters/);
});
test('release universe filter composes with status and retains source safeguards',async()=>{
 const html=await get('/release-radar?view=all&universe=monsterverse');
 assert.match(html,/1 of 6 recorded announcements shown/);assert.match(html,/Godzilla x Kong: Supernova/);assert.doesNotMatch(html,/<h[34]>Shrek 5<\/h[34]>/);
 assert.match(html,/view=passed&amp;universe=monsterverse/);assert.match(html,/Availability not verified/);assert.match(html,/Commercial rights review remains open/);
 assert.match(await get('/release-radar?view=all&universe=unknown'),/6 of 6 recorded announcements shown/);
});
test('home release preview does not render release filter controls',async()=>{
 const html=await get('/');assert.doesNotMatch(html,/aria-label="Release radar filter"/);assert.doesNotMatch(html,/name="universe"><option value="" selected>All universes<\/option>/);
});
