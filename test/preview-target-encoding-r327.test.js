import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import {hasMalformedTargetEncoding,REQUEST_TARGET_LIMITS} from '../src/request-budget.js';
import {auditPreviewSecurity,securityCases} from '../scripts/preview-security-audit.js';
const origin='https://staging.invalid';
const request=(path,method='GET')=>worker.fetch(new Request(origin+path,{method}));
const malformed=['/search?q=%ZZ','/search?q=%C0%AF','/route-checklist.txt?universe=%E2%82','/release-calendar.ics?region=%ED%A0%80','/title/%FF'];
test('R327 malformed serialized target escapes and UTF-8 are rejected before decoding scalar parameters',()=>{
 for(const path of [...malformed,'/search?q=%','/search?q=%1','/search?%GG=x','/search?unused=%F4%90%80%80','/title/%E2%28%A1'])assert.equal(hasMalformedTargetEncoding(new URL(origin+path)),true,path);
 for(const path of ['/search?q=100%25','/search?q=%E2%82%AC','/search?q=%F0%9F%8E%AC','/search?q=Star+Wars','/search?q=a%26b%3Dc','/title/star-wars-1','/search?q=%25ZZ','/search?q=%EF%BF%BD'])assert.equal(hasMalformedTargetEncoding(new URL(origin+path)),false,path);
});
test('R327 malformed document and download requests fail with stable non-reflective errors and preserved response protections',async()=>{
 for(const path of malformed)for(const method of ['GET','HEAD','POST']){const r=await request(path,method);assert.equal(r.status,method==='POST'?405:400,path);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(r.headers.get('Cross-Origin-Resource-Policy'),'same-origin');assert.equal(r.headers.has('content-disposition'),false);assert.equal(r.headers.has('location'),false);assert.equal(await r.text(),method==='HEAD'?'':method==='POST'?'Method not allowed':'Malformed request target encoding');}
 const huge='/search?q=%ZZ'+'x'.repeat(REQUEST_TARGET_LIMITS.query);assert.equal((await request(huge)).status,414);assert.equal((await request(huge,'POST')).status,405);
 const duplicate=await request('/search?q=a&%71=b');assert.equal(duplicate.status,400);assert.equal(await duplicate.text(),'Ambiguous query parameters');
 for(const path of ['/search?q=100%25','/search?q=%E2%82%AC','/search?q=%F0%9F%8E%AC','/search?q=a%26b%3Dc','/search?q=%25ZZ','/route-checklist.txt?universe=star-wars'])assert.equal((await request(path)).status,200,path);
});
test('R327 offline security inventory covers malformed paths and queries in documents and downloads',async()=>{
 const cases=securityCases().filter(c=>malformed.includes(c.path));assert.equal(cases.length,malformed.length);assert.ok(cases.every(c=>c.statuses.length===1&&c.statuses[0]===400));const r=await auditPreviewSecurity(cases);assert.equal(r.status,'offline-checks-passed');assert.equal(r.requests,35);assert.deepEqual(r.failures,[]);
});
