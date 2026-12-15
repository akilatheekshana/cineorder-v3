import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import {REQUEST_TARGET_LIMITS} from '../src/request-budget.js';
const origin = 'https://staging.invalid';
const longPath = '/' + 'a'.repeat(REQUEST_TARGET_LIMITS.path);
const longQuery = '/search?q=' + 'x'.repeat(REQUEST_TARGET_LIMITS.query);
function assertPreviewHeaders(response) {
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.match(response.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
}
test('oversized targets fail closed before routing for GET and HEAD', async () => {
  for (const path of [longPath, longQuery]) {
    for (const method of ['GET', 'HEAD']) {
      const response = await worker.fetch(new Request(origin + path, {method}));
      assert.equal(response.status, 414);
      assertPreviewHeaders(response);
      assert.equal(await response.text(), method === 'HEAD' ? '' : 'Request target too long');
    }
  }
});
test('ordinary GET/HEAD, robots protection, and unsupported methods remain unchanged', async () => {
  for (const method of ['GET', 'HEAD']) {
    const response = await worker.fetch(new Request(origin + '/health', {method}));
    assert.equal(response.status, 200);
    assertPreviewHeaders(response);
    if (method === 'HEAD') assert.equal(await response.text(), '');
  }
  const robots = await worker.fetch(new Request(origin + '/robots.txt'));
  assert.equal(await robots.text(), 'User-agent: *\nDisallow: /\n');
  const response = await worker.fetch(new Request(origin + longQuery, {method:'POST'}));
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'GET, HEAD');
  assertPreviewHeaders(response);
});
