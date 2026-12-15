import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogueBreadcrumbs,renderRoute,local,titles} from '../src/site.js';
import worker from '../src/worker.js';
const nav=html=>/<nav class="catalogue-breadcrumbs" aria-label="Breadcrumb">[\s\S]*?<\/nav>/.exec(html)?.[0];
test('R302 coverage, watch-order and comparison hierarchies have real parent routes',()=>{
 const paths=['/catalogue-coverage',...local.flatMap(g=>['/catalogue-coverage/'+g.id,'/watch-orders/'+g.id,'/order-comparison/'+g.id]),...titles.map(({g,e})=>'/catalogue-coverage/'+g.id+'/'+e.id)];
 const parents=new Set();for(const path of paths){const trail=catalogueBreadcrumbs(path);assert.equal(trail.at(-1)[0],path);assert.equal(new Set(trail.map(x=>x[0])).size,trail.length);for(const [p,l] of trail.slice(0,-1)){assert.ok(l);parents.add(p);}}
 for(const p of parents)assert.equal(renderRoute(p).status,200,p);
 assert.deepEqual(catalogueBreadcrumbs('/catalogue-coverage/star-wars/avatar-1'),[]);
});
test('R302 discovery detail trails use their actual directory and exclude unknown routes',()=>{
 for(const [path,parent] of [['/movies/star-wars','/movies'],['/genres/action','/genres'],['/catalogue-years/1977','/catalogue-years'],['/film-journeys/worlds-beyond-earth','/film-journeys'],['/release-radar/records','/release-radar'],['/release-radar/radar-dune-three','/release-radar/records']]){const trail=catalogueBreadcrumbs(path);assert.equal(trail.at(-1)[0],path);assert.equal(trail.at(-2)[0],parent);assert.equal(renderRoute(parent).status,200);const page=renderRoute(path);assert.equal(page.status,200,path);const markup=nav(page.html);assert.ok(markup,path);assert.match(markup,/<span aria-current="page">[^<]+<\/span>/);assert.ok(!markup.includes('href="'+path+'"'));}
 for(const path of ['/movies/not-listed','/genres/not-listed','/catalogue-years/9999','/editorial/not-listed','/release-radar/not-listed','/watchlist','/data-vault'])assert.deepEqual(catalogueBreadcrumbs(path),[]);
});
test('R302 query variants and aliases keep their hierarchy and preview protections',async()=>{
 const path='/catalogue-coverage/star-wars';assert.equal(nav(renderRoute(path).html),nav(renderRoute(path+'/').html));assert.equal(nav(renderRoute(path,{type:'summary'}).html),nav(renderRoute(path).html));
 for(const path of ['/editorial','/film-journeys','/release-radar/records']){const response=await worker.fetch(new Request('https://staging.invalid'+path));assert.equal(response.status,200);assert.equal(response.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(response.headers.get('Cache-Control'),'no-store');assert.doesNotMatch(await response.text(),/rel="canonical"|application\/ld\+json/);}
 assert.equal((await worker.fetch(new Request('https://staging.invalid/sitemap.xml'))).status,404);
});
