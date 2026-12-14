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
export function discoveryHub(counts,search){
 return '<section class="discovery-intro"><h1>Find your next cinematic journey</h1><p>Choose how to explore the selected local catalogue. Viewing suggestions and recorded metadata do not establish complete coverage or release availability.</p>'+search+'</section>'+discoverySections(counts).map((section,i)=>'<section class="discover-section" aria-labelledby="discover-section-'+i+'"><h2 id="discover-section-'+i+'">'+esc(section.heading)+'</h2><div class="discover-grid">'+section.items.map(([href,title,stat,description])=>'<article class="tile discover-card"><p class="eyebrow">'+esc(stat)+'</p><h3><a href="'+esc(href)+'">'+esc(title)+'</a></h3><p>'+esc(description)+'</p></article>').join('')+'</div></section>').join('');
}
export function discoveryShortcut(counts){
 const items=discoverySections(counts)[0].items.slice(1);
 return '<section class="discover-shortcut" aria-labelledby="discover-shortcut-heading"><h2 id="discover-shortcut-heading">Explore your way</h2><p>Start with a format or a year, or open the discovery hub for viewing tools, credits and source references.</p><ul>'+items.map(([href,title,stat])=>'<li><a href="'+esc(href)+'"><strong>'+esc(title)+'</strong><span>'+esc(stat)+'</span></a></li>').join('')+'<li><a href="/discover"><strong>All discovery tools</strong><span>Find your next viewing route</span></a></li></ul></section>';
}
