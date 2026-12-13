import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
test('R151 media credits provides shared skip target and staging protection',async()=>{
 const response=await worker.fetch(new Request('https://audit.invalid/media-credits'));
 assert.equal(response.status,200);assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow');
 const html=await response.text();assert.match(html,/<a class="skip" href="#main">Skip to content<\/a>/);assert.match(html,/<main id="main" class="wrap" tabindex="-1">/);assert.match(html,/<meta name="robots" content="noindex,nofollow">/);
});
