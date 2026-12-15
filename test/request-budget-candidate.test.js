import test from 'node:test';
import assert from 'node:assert/strict';
import {REQUEST_TARGET_LIMITS, requestTargetWithinBudget} from '../src/request-budget.js';
const origin = 'https://staging.invalid';
const url = path => new URL(path, origin);
test('normal paths, filters and non-ASCII search terms fit the request budget', () => {
  for (const path of ['/', '/title/avatar-2', '/release-calendar.ics?region=North+America&view=all', '/search?q=映画']) {
    assert.equal(requestTargetWithinBudget(url(path)), true);
  }
});
test('path and query bounds are inclusive and independent', () => {
  const p = '/' + 'a'.repeat(REQUEST_TARGET_LIMITS.path - 1);
  const q = '?q=' + 'b'.repeat(REQUEST_TARGET_LIMITS.query - 3);
  assert.equal(requestTargetWithinBudget(url(p + q)), true);
  assert.equal(requestTargetWithinBudget(url(p + 'a')), false);
  assert.equal(requestTargetWithinBudget(url('/' + q + 'b')), false);
});
test('serialized encoded characters and repeated parameters cannot evade the budget', () => {
  assert.equal(requestTargetWithinBudget(url('/' + '%61'.repeat(683))), false);
  assert.equal(requestTargetWithinBudget(url('/search?q=' + '映画'.repeat(500))), false);
  assert.equal(requestTargetWithinBudget(url('/search?' + 'q=x&'.repeat(2048))), false);
});
