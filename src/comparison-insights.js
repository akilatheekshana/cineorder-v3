// Compare only existing labels and individual runtimes; no identity or availability inference.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const labels=v=>[...new Set((Array.isArray(v)?v:typeof v==='string'?[v]:[]).filter(x=>typeof x==='string'&&x.trim()))];
export function labelComparison(a,b){
 const first=labels(a),second=labels(b);
 return {first,second,comparable:!!first.length&&!!second.length,shared:first.filter(x=>second.includes(x)),firstOnly:first.filter(x=>!second.includes(x)),secondOnly:second.filter(x=>!first.includes(x))};
}
export function comparisonInsights(facts,details){
 if(facts.length!==2||facts[0].id===facts[1].id)return null;
 const [a,b]=facts,first=details[a.id]||{},second=details[b.id]||{};
 const runtime=f=>!f.season&&Number.isInteger(f.runtime)&&f.runtime>0&&f.runtime<=1440?f.runtime:null;
 const minutes=[runtime(a),runtime(b)];
 return {minutes,delta:minutes.every(n=>n!==null)?Math.abs(minutes[0]-minutes[1]):null,labels:[['Genres',labelComparison(first.genres,second.genres)],['Selected cast',labelComparison(first.cast,second.cast)],['Director listing',labelComparison(first.director,second.director)]]};
}
export function comparisonInsightsPanel(facts,details){
 const result=comparisonInsights(facts,details);if(!result)return '';
 const max=Math.max(1,...result.minutes.filter(n=>n!==null));
 const runtime=result.minutes.map((n,i)=>'<li><strong>'+esc(facts[i].title)+'</strong><p>'+(n===null?(facts[i].season?'Season total excluded':'Runtime not populated') :n+' min (source listing)')+'</p>'+(n===null?'':'<meter min="0" max="'+max+'" value="'+n+'" aria-label="'+esc(facts[i].title+' listed runtime in minutes')+'"></meter>')+'</li>').join('');
 const list=(name,values)=>'<dt>'+esc(name)+'</dt><dd>'+(values.length?esc(values.join(', ')):'None in these listings')+'</dd>';
 const groups=result.labels.map(([name,r])=>'<article class="tile comparison-label-card"><h3>'+name+'</h3>'+(r.comparable?'<dl class="title-facts">'+list('Exact shared labels',r.shared)+list('Only in first listing',r.firstOnly)+list('Only in second listing',r.secondOnly)+'</dl>':'<p>Cannot compare both listings: at least one field is not populated.</p><dl class="title-facts">'+list('First listing',r.first)+list('Second listing',r.second)+'</dl>')+'</article>').join('');
 return '<section class="comparison-insights" aria-labelledby="comparison-insights-heading"><h2 id="comparison-insights-heading">Runtime and listed-label comparison</h2><section class="tile comparison-runtime"><h3>Individual runtime</h3><ul>'+runtime+'</ul><p>'+(result.delta===null?'Runtime difference not established.':result.delta+' minute difference between the two listed runtimes.')+'</p><p class="muted">Individual listed durations may describe different editions; season totals and missing durations are never estimated.</p></section><p>Compare exact source-listed labels only. Matching names do not prove a shared identity or role, and a label absent from one selected list does not establish that it is absent from the actual production. Genre wording can differ by source.</p><div class="comparison-grid">'+groups+'</div></section>';
}
