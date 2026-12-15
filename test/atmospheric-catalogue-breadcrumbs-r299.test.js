import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogueBreadcrumbs,renderRoute,local,titles,series} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import worker from '../src/worker.js';
const nav=html=>/<nav class="catalogue-breadcrumbs" aria-label="Breadcrumb">[\s\S]*?<\/nav>/.exec(html)?.[0];
test('R299 every local guide, title, series and episode has a distinct valid navigation hierarchy',()=>{
 const paths=[...local.map(g=>'/guides/'+g.id+'.html'),...titles.map(t=>'/title/'+t.e.id),...series.map(s=>'/series/'+s.id),...episodes.map(e=>'/episode/'+e.id)],known=new Set(['/', '/universes',...paths]);
 for(const path of paths){const trail=catalogueBreadcrumbs(path);assert.deepEqual(trail[0],['/','Home']);assert.deepEqual(trail[1],['/universes','Universes']);assert.equal(trail.at(-1)[0],path);assert.equal(new Set(trail.map(r=>r[0])).size,trail.length);assert.ok(trail.every(([p,l])=>known.has(p)&&typeof l==='string'&&l.length));}
 for(const e of episodes){const t=catalogueBreadcrumbs('/episode/'+e.id);assert.equal(t.at(-2)[0],'/title/'+e.parentId);assert.equal(t.at(-1)[1],e.label);}
});
test('R299 rendered breadcrumb current item is not a link and aliases keep equivalent HTML',()=>{
 for(const [path,alias] of [['/guides/star-wars.html','/guides/star-wars/'],['/title/star-wars-cw1','/title/star-wars-cw1/'],['/episode/'+episodes[0].id,'/episode/'+episodes[0].id+'/']]){const a=renderRoute(path),b=renderRoute(alias);assert.equal(a.html,b.html);const n=nav(a.html);assert.ok(n);assert.equal((n.match(/aria-current="page"/g)||[]).length,1);assert.match(n,/<li><span aria-current="page">[^<]+<\/span><\/li><\/ol><\/nav>$/);assert.ok(!n.includes('href="'+path+'"'));}
 assert.equal(nav(renderRoute('/missing-page').html),undefined);assert.equal(nav(renderRoute('/data-vault').html),undefined);
});
test('R299 preview response retains indexing restrictions and contains no activated SEO metadata',async()=>{
 const r=await worker.fetch(new Request('https://staging.invalid/title/star-wars-cw1'));const h=await r.text();assert.equal(r.status,200);assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');assert.equal(r.headers.get('cache-control'),'no-store');assert.ok(nav(h));assert.doesNotMatch(h,/rel="canonical"|application\/ld\+json/);assert.equal((await worker.fetch(new Request('https://staging.invalid/sitemap.xml'))).status,404);
});
