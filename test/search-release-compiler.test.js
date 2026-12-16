import test from 'node:test';
import assert from 'node:assert/strict';
import {compileSearchRelease,renderSearchTags} from '../scripts/compile-search-release.js';
import deployed from '../entry.js';
import preview from '../src/worker.js';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const origin='https://cineorder.top';
test('complete offline page inventory, graph references and sitemap agree without promoting aliases or held pages',async()=>{
 const out=await compileSearchRelease(),paths=new Set(out.pages.map(p=>p.path)),counts={};
 assert.equal(paths.size,1451);
 assert.equal(out.indexingAuthorized,false);
 assert.equal(out.publicationAuthorized,false);
 assert.equal(out.aliases.length,1361);
 for(const a of out.aliases){
  assert.equal(a.redirectAuthorized,false);assert.ok(!paths.has(a.path)&&paths.has(a.preferredPath));
 }
 assert.deepEqual([...out.sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),[...paths].map(p=>origin+p));
 assert.doesNotMatch(out.sitemap.split("<urlset")[1],/lastmod|\?|#|\/watchlist|\/data-vault|\/brand-review|\/search|\/account|\/release-radar/);
 for(const page of out.pages){
  assert.ok(page.tags.includes('<link rel="canonical" href="'+origin+page.path+'">'));
  assert.ok(page.tags.includes('property="og:url" content="'+origin+page.path+'"'));
  assert.doesNotMatch(page.tags,/aggregateRating|datePublished|og:image|sameAs|index,follow/);
  const json=page.tags.match(/<script type="application\/ld\+json">(.*?)<\/script>/);
  if(!json)continue;
  for(const node of JSON.parse(json[1])['@graph']){
   const kind=node['@type'];counts[kind]=(counts[kind]??0)+1;
   if(kind==='BreadcrumbList'){
    assert.equal(node.itemListElement.at(-1).item,origin+page.path);
    assert.equal(node.itemListElement[0].item,origin+'/');
    node.itemListElement.forEach((item,i)=>{assert.equal(item.position,i+1);assert.ok(paths.has(new URL(item.item).pathname));});
   }else{
    assert.equal(node.url,origin+page.path);assert.ok(node.name);
    if(kind==='TVEpisode'){assert.equal(node.partOfSeason['@type'],'TVSeason');assert.ok(node.episodeNumber>0);}
    if(['TVEpisode','TVSeason'].includes(kind))assert.equal(node.partOfSeries['@type'],'TVSeries');
    for(const ref of [node.partOfSeries,node.partOfSeason].filter(Boolean))assert.ok(paths.has(new URL(ref['@id']).pathname));
   }
  }
 }
 assert.deepEqual(counts,{Movie:241,TVSeries:41,TVEpisode:910,TVSeason:83,BreadcrumbList:1450});
});
test('modification dates require matching page bytes and safe dates, restricted routes fail closed',async()=>{
 const paths=['/'],first=await compileSearchRelease({paths});
 const row={path:'/',sourceSha256:first.pages[0].sourceSha256,date:'2026-01-01'};
 const compile=lastModified=>compileSearchRelease({paths,lastModified,today:'2026-12-16'});
 assert.match((await compile([row])).sitemap,/<lastmod>2026-01-01<\/lastmod>/);
 for(const invalid of [[row,row],[{...row,date:'2026-02-30'}],[{...row,date:'2027-01-01'}],[{...row,sourceSha256:'0'.repeat(64)}]])await assert.rejects(compile(invalid));
 for(const path of ['/watchlist','/data-vault','/search','/brand-review','//evil.invalid','/index.html','/?q=private','/account/export'])await assert.rejects(compileSearchRelease({paths:[path]}));
 await assert.rejects(compileSearchRelease({paths,fetcher:()=>new Response('unreviewed')}));
});
test('untrusted title strings cannot terminate structured markup',()=>{
 const title='"><script>alert(1)</script>&',tags=renderSearchTags({path:'/',title,description:title},[{name:title}]);
 assert.equal(tags.match(/<script/g).length,1);assert.equal(tags.match(/<\/script>/g).length,1);
 assert.equal(JSON.parse(tags.split('ld+json">')[1].split('</script>')[0])['@graph'][0].name,title);
});
test('production wrapper retains guest-only protections and staging remains separate',async()=>{
 for(const host of ['cineorder.top','www.cineorder.top']){
  const get=(p,method='GET')=>deployed.fetch(new Request('https://'+host+p,{method}));
  assert.equal((await (await get('/health')).json()).environment,'production');
  assert.equal(await (await get('/health','HEAD')).text(),'');
  assert.equal((await get('/','POST')).status,405);
  for(const path of ['/account/progress','/private-tracking.js','/sitemap.xml'])assert.equal((await get(path)).status,404);
  assert.match(await (await get('/robots.txt')).text(),/Disallow: \//);
  const home=await get('/');assert.equal(home.headers.get('x-robots-tag'),'noindex, nofollow');
  assert.doesNotMatch(await home.text(),/rel="canonical"|application\/ld\+json/);
 }
 assert.equal((await deployed.fetch(new Request('https://other.invalid/'))).status,404);
 assert.equal((await preview.fetch(new Request('https://preview.invalid/health')).json()).environment,'staging');
});
test('reconstruct public rollback modules with exact pins and refuse to overwrite a backup',t=>{
 const dir=mkdtempSync(join(tmpdir(),'cineorder-archive-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
 const output=join(dir,'modules.json');
 const run=()=>spawnSync(process.execPath,['--experimental-vm-modules','scripts/public-worker-archive.js',output],{encoding:'utf8'});
 const first=run();assert.equal(first.status,0,first.stderr);
 const data=JSON.parse(readFileSync(output));
 assert.equal(Object.keys(data.files).length,169);
 assert.equal(data.files['entry.js'],readFileSync('entry.js','utf8'));
 assert.ok(!Object.hasOwn(data.files,'src/private-account-app.js'));
 assert.notEqual(run().status,0);
});
