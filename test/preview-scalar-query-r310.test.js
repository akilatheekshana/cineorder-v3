import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import {hasAmbiguousQuery,REQUEST_TARGET_LIMITS} from '../src/request-budget.js';
import {auditPreviewSecurity,securityCases} from '../scripts/preview-security-audit.js';
const origin='https://staging.invalid';
const request=(path,method='GET')=>worker.fetch(new Request(origin+path,{method}));
test('R310 all consumed scalar keys reject duplicate decoded names, while distinct and unknown keys retain behavior',()=>{
 const keys=['start','end','budget','breakMinutes','expand','host','role','credit','a','b','q','order','type','year','universe','genre','runtime','season','episode','page','mode','view','sort','name','status','precision','evidence','region','horizon'];
 for(const key of keys){const encoded='%'+key.charCodeAt(0).toString(16)+key.slice(1);assert.equal(hasAmbiguousQuery(new URLSearchParams(key+'=x&'+encoded+'=y')),true,key);}
 for(const value of ['q=a&year=2026','q=a%26q%3Db','q=a&Q=b','unused=1&unused=2','q=',''])assert.equal(hasAmbiguousQuery(new URLSearchParams(value)),false,value);
});
test('R310 ambiguous rendered and download requests fail closed with all preview protections and no reflected input',async()=>{
 const paths=['/search?q=first&q=second','/search?q=&%71=second','/watch-orders/star-wars?mode=release&mode=chronological','/route-checklist.txt?universe=star-wars&universe=dune','/release-calendar.ics?region=US&region=UK','/series-checklist/star-wars-cw1.txt?start=1&start=2'];
 for(const path of paths)for(const method of ['GET','HEAD','POST']){const r=await request(path,method);assert.equal(r.status,method==='POST'?405:400,path);assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(r.headers.get('Cross-Origin-Resource-Policy'),'same-origin');assert.equal(r.headers.has('content-disposition'),false);assert.equal(r.headers.has('location'),false);assert.equal(await r.text(),method==='HEAD'?'':method==='POST'?'Method not allowed':'Ambiguous query parameters');}
 const huge='/search?q='+('x'.repeat(REQUEST_TARGET_LIMITS.query))+'&q=y';assert.equal((await request(huge)).status,414);assert.equal((await request(huge,'POST')).status,405);
 for(const path of ['/search?q=Star+Wars&year=1977','/search?q=Star+Wars&unused=a&unused=b','/route-checklist.txt?universe=star-wars&mode=release','/health','/robots.txt'])assert.equal((await request(path)).status,200,path);
});
test('R310 offline security inventory includes duplicate query responses across document and downloads',async()=>{
 const paths=['/search?q=a&%71=b','/route-checklist.txt?universe=star-wars&universe=dune','/release-calendar.ics?region=US&region=UK'];const cases=securityCases().filter(c=>paths.includes(c.path));assert.ok(cases.every(c=>c.statuses.length===1&&c.statuses[0]===400));assert.equal(cases.length,3);const r=await auditPreviewSecurity(cases);assert.equal(r.status,'offline-checks-passed');assert.equal(r.requests,21);assert.deepEqual(r.failures,[]);
});
