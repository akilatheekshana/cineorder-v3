// Catalogue navigation only: no user state, external requests or new factual claims.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function discoverySections(counts){return [
 {heading:'Browse the catalogue',items:[
  ['/universes','Universe guides',counts.guides+' local guides','Start with a franchise and compare its selected viewing orders.'],
  ['/movies','Movies',counts.films+' films','Choose a film by universe, format, genre, year or listed runtime.'],
  ['/series','Television series',counts.series+' series groups','Explore selected seasons and numbered episode records.'],
  ['/catalogue-years','Catalogue years',counts.years+' represented years','Explore films and seasons by their inherited catalogue year.']]},
 {heading:'Plan your next viewing',items:[
  ['/watch-orders','Watch-order studio','Viewing routes','Compare release, story, film-only and custom routes where supported.'],
  ['/compare','Compare two titles','Side by side','Compare source-listed facts without exposing story summaries.'],
  ['/release-radar','Release radar',counts.schedules+' schedule references','Review selected announcements and the dates their sources were checked.'],
  ['/watchlist','My watchlist','Local progress','Plan your next session using viewing progress stored on this device.']]},
 {heading:'Explore credits and evidence',items:[
  ['/credits','Cast and director credits',counts.credits+' credit labels','Find existing credit labels without assuming matching names prove identity.'],
  ['/source-directory','Source directory',counts.sourceRecords+' referenced records','Browse record-level reference hosts and their review status.'],
  ['/catalogue-coverage','Catalogue coverage','Metadata review','See populated and unfilled fields; field presence is not factual verification.']]}
 ];}
// Keep the original eleven core destinations; add the later tools to one complete directory.
export function allDiscoverySections(counts={}){
 const [browse,plan,evidence]=discoverySections(counts);
 return [
  {heading:browse.heading,items:[...browse.items,['/title-directory','A–Z catalogue directory','All titles and seasons','Browse original title labels by initial, universe and format.']]},
  {heading:'Find viewing inspiration',items:[
   ['/genres','Movie genre explorer','Curated groups','Explore exact listed genre labels with optional filters.'],
   ['/film-connections','Film connections','Shared labels','Find other films with overlapping source-listed labels.'],
   ['/film-journeys','Curated film journeys','Original editorial','Explore cross-universe movie projects.'],
   ['/editorial','Viewing library','Original editorial','Read practical guides to routes, runtimes and local progress.']]},
  {heading:plan.heading,items:[...plan.items.filter(i=>i[0]!=='/watchlist'),
   ['/order-comparison','Compare viewing routes','Side by side','Compare membership and absolute positions in existing viewing orders.'],
   ['/route-planner','Plan viewing sessions','Time budgets','Split a selected public route into sessions and download a blank checklist.'],
   ['/universe-effort','Compare universe viewing effort','Known subtotals','Compare listed durations and unresolved groups using the same settings.'],
   ['/release-radar/records','Recorded release announcements','Reference archive','Review passed, tentative and overdue announcement references.']]},
  {heading:'Manage your local progress',items:[plan.items.find(i=>i[0]==='/watchlist'),['/data-vault','Progress data vault','Local backup','Manage backups, restore previews and recovery in this browser.']]},
  {heading:evidence.heading,items:[...evidence.items,
   ['/episode-explorer','Episode metadata explorer','Field presence','Filter individual episode records and documented unresolved fields.'],
   ['/title-evidence','Title evidence matrix','Field mappings','Compare field presence and existing source mappings without inferring verification.'],
   ['/catalogue-scope','Catalogue scope directory','Scope statements','Compare selected formats, episode counts and chronology context.'],
   ['/editorial-standards','Editorial standards and corrections','Review guidance','Read inclusion and evidence standards; prepare a private correction report.']]}
 ];
}
// The dock shares the catalogue directory, excluding destinations with their own dock link.
export function discoveryDockPaths(){return [...new Set(['/discover','/search',...allDiscoverySections().flatMap(s=>s.items.map(i=>i[0])).filter(p=>!['/universes','/watchlist','/data-vault'].includes(p))])];}
export function discoveryHub(counts,search){
 const sections=allDiscoverySections(counts);
 return '<section class="discovery-intro"><h1>Find your next cinematic journey</h1><p>Choose how to explore the selected local catalogue. Viewing suggestions and recorded metadata do not establish complete coverage or release availability.</p>'+search+'<p>'+sections.reduce((n,s)=>n+s.items.length,0)+' destinations across '+sections.length+' groups.</p><nav class="az-nav" aria-label="Discovery groups">'+sections.map((s,i)=>'<a href="#discover-section-'+i+'">'+esc(s.heading)+'</a>').join('')+'</nav></section>'+sections.map((section,i)=>'<section class="discover-section az-section" aria-labelledby="discover-section-'+i+'"><h2 id="discover-section-'+i+'">'+esc(section.heading)+'</h2><div class="discover-grid">'+section.items.map(([href,title,stat,description])=>'<article class="tile discover-card"><p class="eyebrow">'+esc(stat)+'</p><h3><a href="'+esc(href)+'">'+esc(title)+'</a></h3><p>'+esc(description)+'</p></article>').join('')+'</div></section>').join('');
}
export function discoveryShortcut(counts){
 const items=discoverySections(counts)[0].items.slice(1);
 return '<section class="discover-shortcut" aria-labelledby="discover-shortcut-heading"><h2 id="discover-shortcut-heading">Explore your way</h2><p>Start with a format or a year, or open the discovery hub for viewing tools, credits and source references.</p><ul>'+items.map(([href,title,stat])=>'<li><a href="'+esc(href)+'"><strong>'+esc(title)+'</strong><span>'+esc(stat)+'</span></a></li>').join('')+'<li><a href="/discover"><strong>All discovery tools</strong><span>Find your next viewing route</span></a></li></ul></section>';
}
