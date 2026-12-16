import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import app from '../entry.js';
import {searchRehearsal} from '../scripts/search-rehearsal.js';
import {guestReferences,verifyAssets} from '../scripts/guest-resources.js';
const request=(path,init)=>new Request('https://review.invalid'+path,init);
const origin='https://cineorder.top';
test('the archived guest entry loads its complete pinned module graph and serves health offline',()=>{
 const child=spawnSync(process.execPath,['--experimental-vm-modules','--max-old-space-size=256','scripts/guest-runtime.js'],{encoding:'utf8',timeout:30000});
 assert.equal(child.status,0,child.stderr);
 const data=JSON.parse(child.stdout);
 assert.equal(data.modules,169);
 assert.equal(data.edges,247);
 assert.equal(data.externalStaticImports,0);
 assert.equal(data.cloudflareExecution,false);
 assert.equal(data.commercialClearance,false);
});
test('only the offline host receives the overlay and all protections and body survive',async()=>{
 const preview=await searchRehearsal(app,{paths:['/']});
 const get=(path,init)=>preview.fetch(request(path,init));
 const baseline=await app.fetch(new Request(origin+'/')),r=await get('/'),head=await get('/',{method:'HEAD'});
 assert.equal(r.status,200);
 assert.deepEqual([...r.headers],[...head.headers]);
 assert.equal(await head.text(),'');
 assert.equal(r.headers.get('content-security-policy'),baseline.headers.get('content-security-policy'));
 assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');
 const html=await r.text();
 assert.equal(html.split('</head>')[1],(await baseline.text()).split('</head>')[1]);
 assert.ok(html.includes('rel="canonical" href="https://cineorder.top/"'));
 for(const row of preview.resources){
  const asset=await get(row.path);
  assert.equal(asset.status,200);
  const sri='sha384-'+createHash('sha384').update(new Uint8Array(await asset.arrayBuffer())).digest('base64');
  assert.equal(row.integrity,sri);
  if(row.path.startsWith('/assets/'))assert.ok(html.includes(row.path+'" integrity="'+sri+'"'));
 }
 for(const path of ['/search','/watchlist','/?q=sample'])assert.doesNotMatch(await (await get(path)).text(),/rel="canonical"|application\/ld\+json/);
 assert.equal((await get('/account/export')).status,404);
 assert.equal((await get('/',{method:'POST'})).status,405);
 for(const name of ['authorization','cookie'])assert.equal((await get('/',{headers:{[name]:'test'}})).status,403);
 assert.equal((await preview.fetch(new Request(origin+'/'))).status,403);
 const sitemap=await get('/sitemap.xml');
 assert.equal(sitemap.status,200);
 assert.equal(sitemap.headers.get('x-robots-tag'),'noindex, nofollow');
 assert.deepEqual((await sitemap.text()).match(/<loc>.*?<\/loc>/g),['<loc>https://cineorder.top/</loc>']);
});
test('candidate refuses source drift, resource drift, cookies, redirects or missing protections',async()=>{
 let change;
 const preview=await searchRehearsal({fetch:async req=>{
  const r=await app.fetch(req);
  if(change==='bytes')return new Response((await r.text())+' ',{headers:r.headers});
  if(change==='content-security-policy')r.headers.delete(change);
  else if(change)r.headers.set(change,'unexpected');
  return r;
 }},{paths:['/']});
 for(change of ['bytes','content-security-policy','location','set-cookie']){
  for(const path of ['/','/assets/foundation.css']){
   const r=await preview.fetch(request(path));
   assert.equal(r.status,503);
   assert.equal(await r.text(),'');
  }
 }
});
test('unknown references retain their paths without clearance and embedded dependencies fail',async()=>{
 const html=await (await app.fetch(new Request(origin+'/'))).text();
 const refs=guestReferences(),inject=tag=>html.replace('</body>',tag+'</body>');
 const link='<a href="https://unknown.invalid/a?b=1&amp;c=2">Reference</a>';
 refs.inspect('/sample',inject(link+link));
 const row=refs.ledger().find(r=>r.url==='https://unknown.invalid/a?b=1&c=2');
 assert.equal(row.occurrences,2);
 assert.deepEqual(row.renderedPaths,['/sample']);
 assert.deepEqual(row.records,[]);
 assert.equal(row.policyStatus,'unreviewed');
 assert.equal(row.commercialClearance,false);
 for(const tag of ['<iframe></iframe>',"<a href='https://example.org'>","<a href=\"//unknown.invalid\">",'<img src="/external">'])
  assert.throws(()=>refs.inspect('/sample',inject(tag)));
 await assert.rejects(verifyAssets({fetch:async req=>{
  const r=await app.fetch(req);
  return req.url.endsWith('.css')?new Response('@import "other";',{headers:r.headers}):r;
 }}),/dependency/);
});
