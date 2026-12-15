import test from 'node:test';
import assert from 'node:assert/strict';
import {auditSeoRelease} from '../scripts/seo-release-review.js';
import {auditSeoQueries} from '../scripts/seo-query-review.js';
import worker from '../src/worker.js';
const injected=async(req,markup)=>{const res=await worker.fetch(req);return new Response((await res.text()).replace('</head>',markup+'</head>'),{status:res.status,headers:res.headers});};
test('R347 full release review rejects conflicting metadata even when alias HTML is identical',async()=>{
 const options={paths:['/'],legacyPaths:['/index.html']};
 for(const markup of ['<title>Conflict</title>','<meta name="googlebot" content="index,follow">','<meta property="og:image" content="https://example.invalid/image">']){
  const report=await auditSeoRelease({...options,fetcher:req=>injected(req,markup)});
  assert.equal(report.status,'incomplete');assert.ok(report.failures.some(f=>f.path==='/'&&f.reason.includes('protection')));assert.ok(report.failures.some(f=>f.path==='/index.html'));assert.ok(report.aliases.every(a=>a.defaultHtmlEquivalent));assert.equal(report.indexingAuthorized,false);
 }
});
test('R347 query review refuses unauthorized metadata on a sampled variant with unchanged HTTP protections',async()=>{
 const options={linkSeeds:[],formSeeds:['/search']},clean=await auditSeoQueries(options);assert.equal(clean.status,'draft-query-review-ready');assert.ok(clean.uniqueQueryPaths>0);
 const report=await auditSeoQueries({...options,fetcher:req=>new URL(req.url).search?injected(req,'<meta name="description" content="Conflict">'):worker.fetch(req)});
 assert.equal(report.status,'incomplete');assert.ok(report.failures.some(f=>f.path.startsWith('/search?')&&f.reason.includes('markup')));assert.equal(report.canonicalAuthorized,false);assert.equal(report.publicationAuthorized,false);
});
