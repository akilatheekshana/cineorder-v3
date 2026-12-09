import catalogue from "./catalogue.js";
export const local = catalogue.filter(g => !g.url);
export const titles = local.flatMap(g => g.entries.map(e => ({g,e})));
const byGuide = new Map(local.map(g => [g.id,g]));
const byTitle = new Map(titles.map(t => [t.e.id,t]));
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const norm = value => String(value ?? "").normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const guideHref = g => "/guides/"+encodeURIComponent(g.id)+".html";
const titleHref = e => "/title/"+encodeURIComponent(e.id);
const theme = g => esc(g?.id || "default");
const link = (href,label) => '<a href="'+esc(href)+'">'+esc(label)+'</a>';
const edition = '<span class="eyebrow">V3 / STAGING FOUNDATION</span>';
const note = '<p class="notice">Imported V2 catalogue • titles, dates and story orders await editorial re-verification. This is a development preview, not a complete release.</p>';
function shell(title,body,g){
 return '<!doctype html><html lang="en" data-universe="'+theme(g)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+esc(title)+' | Cineorder.Top</title><link rel="stylesheet" href="/assets/foundation.css"><script defer src="/assets/foundation.js"></script></head><body><a class="skip" href="#main">Skip to content</a><header><div class="wrap head"><a class="brand" href="/">Cineorder.Top</a><nav aria-label="Main navigation"><a href="/universes">Universes</a><a href="/search">Search</a><a href="/watchlist">My watchlist</a><button id="theme" type="button" aria-label="Switch color theme">Theme</button></nav></div></header><main id="main" class="wrap">'+body+'</main><footer class="wrap"><p>Cineorder.Top · V3 development preview · Not for indexing</p></footer></body></html>';
}
function searchForm(q=""){
 return '<form action="/search" method="get" class="search"><label for="q">Search titles and universes</label><div><input id="q" name="q" maxlength="120" value="'+esc(q)+'" placeholder="Movie, series, universe or year"><button type="submit">Search</button></div></form>';
}
function tile(g){
 const href=g.url||guideHref(g);
 return '<article class="tile" data-universe="'+theme(g)+'"><span class="eyebrow">'+esc(g.category)+'</span><h2>'+link(href,g.name)+'</h2><p>'+esc(g.tagline)+'</p><span class="muted">'+(g.url?'External guide':g.entries.length+' entries')+'</span>'+(g.url?'':'<p data-guide-summary="'+esc(g.id)+'" data-title-ids="'+esc(g.entries.map(e=>e.id).join(","))+'"></p>')+'</article>';
}
function row(g,e,i){
 return '<li id="'+esc(e.id)+'" class="entry"><span class="sequence">'+(i+1)+'</span><div><h3>'+link(titleHref(e),e.title)+'</h3><p class="muted">'+esc(e.year)+' · '+esc(e.kind)+'</p></div><label class="watch"><input type="checkbox" data-watch="'+esc(e.id)+'"> Watched<span class="sr-only">: '+esc(e.title)+'</span></label></li>';
}
export function searchCatalogue(query){
 const q=norm(query); if(!q)return [];
 const score=s=>{const x=norm(s);return x===q?100:x.startsWith(q)?70:x.includes(q)?40:0};
 return [...catalogue.map(g=>({label:g.name,meta:g.url?"External guide":"Universe",href:g.url||guideHref(g),rank:score(g.name)})),...titles.map(({g,e})=>({label:e.title,meta:g.name+" · "+e.year+" · "+e.kind,href:titleHref(e),rank:Math.max(score(e.title),score(e.title+" "+e.year+" "+g.name+" "+e.kind))}))].filter(x=>x.rank>0).sort((a,b)=>b.rank-a.rank||a.label.localeCompare(b.label));
}
export function renderRoute(path,query={}){
 if(path==="/"||path==="/index.html")return {status:200,html:shell("Discover cinematic universes",'<section class="hero">'+edition+'<h1>Every universe.<br>One cinematic journey.</h1><p>Discover connected stories, explore watch orders, and track your next adventure.</p><a class="cta" href="/universes">Explore universes</a><div class="stats"><span><strong>27</strong> local universes</span><span><strong>250</strong> entries</span><span><strong>76</strong> TV and animated seasons</span></div></section>'+searchForm()+'<h2>Explore the catalogue</h2><div class="grid">'+catalogue.slice(0,6).map(tile).join("")+'</div><p>'+link("/universes","Browse all universes →")+'</p>'+note)};
 if(path==="/universes"||path==="/universes.html")return {status:200,html:shell("Universes",edition+'<h1>Explore universes</h1><p>27 local guides and one external Marvel destination.</p>'+searchForm()+'<div class="grid">'+catalogue.map(tile).join("")+'</div>'+note)};
 if(path==="/search"){const q=String(query.q||"").slice(0,120), results=searchCatalogue(q);return {status:200,html:shell("Search",edition+'<h1>Find your next story</h1>'+searchForm(q)+(q?'<p>'+results.length+' matches'+(results.length>50?' · Showing first 50':'')+'</p><ul class="results">'+results.slice(0,50).map(x=>'<li>'+link(x.href,x.label)+'<p class="muted">'+esc(x.meta)+'</p></li>').join("")+'</ul>':'<p>Enter a title, universe or year.</p>'))};}
 if(path==="/watchlist"||path==="/watchlist.html")return {status:200,html:shell("My watchlist",edition+'<h1>My watchlist</h1><p>Progress stays in this browser. Staging and production have separate storage origins.</p><p id="storage-note" role="status"></p><div class="grid">'+local.map(tile).join("")+'</div><p class="notice">Backup, import and episode tracking are scheduled for a later development milestone. No existing storage is changed until you mark a title or save a guide.</p>')};
 const m=/^\/guides\/([a-z0-9-]+)(?:\.html)?\/?$/.exec(path);
 if(m){const g=byGuide.get(m[1]);if(g){const chron=query.order==="chronological",entries=chron?g.chron.map(i=>g.entries[i]):g.entries;return {status:200,html:shell(g.name, '<p>'+link("/universes","← All universes")+'</p><section class="hero guide">'+edition+'<h1>'+esc(g.name)+'</h1><p>'+esc(g.tagline)+'</p><p>'+esc(g.scope)+'</p><button type="button" data-save="'+esc(g.id)+'" aria-pressed="false">Save guide</button><p data-guide-summary="'+esc(g.id)+'" data-title-ids="'+esc(g.entries.map(e=>e.id).join(","))+'" aria-live="polite"></p><p id="storage-note" role="status"></p></section><div class="orders"><a '+(!chron?'aria-current="page" ':'')+'href="'+guideHref(g)+'">Release order</a><a '+(chron?'aria-current="page" ':'')+'href="'+guideHref(g)+'?order=chronological">Chronological</a></div><p>'+esc(chron?(g.chronNote||"Inherited editorial story order; overlaps may be approximate."):"Inherited release sequence; seasons grouped by premiere.")+'</p><ol class="entries">'+entries.map((e,i)=>row(g,e,i)).join("")+'</ol>'+note,g)};}}
 const t=/^\/title\/([a-z0-9-]+)\/?$/.exec(path);
 if(t){const item=byTitle.get(t[1]);if(item){const {g,e}=item;return {status:200,html:shell(e.title,'<p>'+link(guideHref(g),"← "+g.name)+'</p><section class="hero guide">'+edition+'<h1>'+esc(e.title)+'</h1><p>'+esc(e.year)+' · '+esc(e.kind)+'</p><label class="watch"><input type="checkbox" data-watch="'+esc(e.id)+'"> Mark as watched</label><p id="storage-note" role="status"></p></section><h2>Title information</h2><dl><dt>Universe</dt><dd>'+link(guideHref(g),g.name)+'</dd><dt>Release year (inherited)</dt><dd>'+esc(e.year)+'</dd><dt>Format (inherited)</dt><dd>'+esc(e.kind)+'</dd><dt>Verification</dt><dd>Pending editorial review</dd></dl><p>Detailed synopsis, cast, runtime, episode information and verified links have not been added yet.</p>'+note,g)};}}
 return {status:404,html:shell("Page not found",'<h1>Page not found</h1><p>This route does not exist in the current staging milestone.</p><p>'+link("/","Return home")+'</p>')};
}
