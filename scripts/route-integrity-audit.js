// Offline route/link inventory. Uses the actual Worker, not production HTTP.
import worker from '../src/worker.js';
import {local,titles} from '../src/site.js';
import {episodes} from '../src/editorial.js';
import {orderModes} from '../src/watch-orders.js';
const origin='https://audit.invalid';
const guideVariants=local.flatMap(g=>[
 ...['release','chronological'].flatMap(order=>['list','grid'].map(view=>'/guides/'+g.id+'.html?order='+order+'&view='+view)),
 ...[...orderModes.map(([mode])=>mode),...(g.routes||[]).map(r=>r.mode),...(g.id==='star-wars'?['clone']:[]),...(g.id==='percy-jackson'?['television']:[])].map(mode=>'/watch-orders/'+g.id+'?mode='+mode),
 '/catalogue-coverage/'+g.id,'/brand-review/universe/'+g.id
]);
const seeds=[ ...guideVariants, ...['grid','list'].flatMap(mode=>['default','name','size'].flatMap(sort=>['','Star Wars','no-such-universe','映画 & <script>'].map(name=>'/universes?mode='+mode+'&sort='+sort+(name?'&name='+encodeURIComponent(name):'')))), '/search?q=Star%20Wars&type=film','/search?q=%E6%98%A0%E7%94%BB%20%26%20%3Cscript%3E&type=film', ...['upcoming','passed','recheck','all'].map(view=>'/release-radar?view='+view), '/brand-review','/catalogue-coverage','/media-credits','/guides/star-wars/clone-wars', ...titles.flatMap(({g,e})=>['/catalogue-coverage/'+g.id+'/'+e.id,'/brand-review/title/'+e.id]), '/', '/universes', '/universes?mode=list', '/watchlist', '/watch-orders', '/search', '/release-radar?view=all', '/data-vault', '/about.html', '/faq.html', '/how-to-watch.html', '/privacy.html', '/terms.html', ...local.map(g=>'/guides/'+g.id+'.html'), ...titles.map(({e})=>'/title/'+e.id), ...episodes.map(e=>'/episode/'+e.id) ];
const decode=s=>s.replace(/&(?:amp|quot|lt|gt|#39);/g,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"})[x]);
const inventory=new Map(),links=new Map(),failures=[];
function fail(route,reason){failures.push({route,reason});}
async function inspect(route){
 if(inventory.has(route))return inventory.get(route);
 const response=await worker.fetch(new Request(origin+route));
 const html=(response.headers.get('content-type')||'').startsWith('text/html'),ids=new Set();
 const result={status:response.status,ids,html};inventory.set(route,result);
 if(response.status!==200){fail(route,'Expected 200; received '+response.status);return result;}
 if(response.headers.get('x-robots-tag')!=='noindex, nofollow'||!response.headers.get('content-security-policy'))fail(route,'Missing staging headers');
 if(!html)return result;
 const body=await response.text();
 if(!body.includes('Cineorder.Top')||body.includes('/review-art/'))fail(route,'Brand or review-art invariant');
 for(const [,id] of body.matchAll(/\sid="([^"]+)"/g)){const value=decode(id);if(ids.has(value))fail(route,'Duplicate ID: '+value);ids.add(value);}
 if(!ids.has('main'))fail(route,'Missing shared main ID');
 for(const [,href] of body.matchAll(/\shref="([^"]+)"/g)){
  if(!href.startsWith('/')&&!href.startsWith('#'))continue;
  const u=new URL(decode(href),origin+route);if(u.origin!==origin)continue;
  const dest=u.pathname+u.search,hash=u.hash.slice(1),key=dest+u.hash;
  if(!links.has(key))links.set(key,{dest,hash,from:route});
 }
 return result;
}
for(const route of seeds)await inspect(route);
// Check the seed pages' outgoing destinations, not an unbounded recursive crawl.
const initialLinks=[...links.values()];
for(const {dest,hash,from} of initialLinks){const r=await inspect(dest);if(hash&&r.status===200&&r.html&&!r.ids.has(decodeURIComponent(hash)))fail(from,'Missing fragment: '+dest+'#'+hash);}
const result={seedRoutes:seeds.length,uniqueDestinations:initialLinks.length,checkedRoutes:inventory.size,failures};
console.log(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
