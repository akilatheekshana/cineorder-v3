import {comparisonInsightsPanel} from "./comparison-insights.js";
// Read-only catalogue comparison. Only known title IDs are accepted; no personal data or external requests.
import {detailFlags,detailFields} from './detail-coverage.js';
export function comparisonSelection(titles,query={}){
 const known=new Map(titles.map(t=>[t.e.id,t]));
 const pick=id=>typeof id==='string'&&known.has(id)?id:'';
 const a=pick(query.a),b=pick(query.b);
 return {a,b,duplicate:!!a&&a===b,items:[...new Set([a,b].filter(Boolean))].map(id=>known.get(id))};
}
export function comparisonFacts(item,details,episodesFor){
 const {g,e}=item,d=details[e.id]||{},flags=detailFlags(d),season=/season/i.test(e.kind),runtime=!season&&Number.isInteger(d.runtime)&&d.runtime>0?d.runtime:null;
 return {id:e.id,title:e.title,universe:g.name,guide:g.id,kind:e.kind,year:e.year,date:d.date||'',dateLabel:d.dateLabel||'',runtime,season,episodes:episodesFor(e.id).length,rating:d.rating||'',language:d.language||'',filled:detailFields.filter(([k])=>flags[k]).length,slots:detailFields.length};
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,text)=>'<a href="'+esc(href)+'">'+esc(text)+'</a>';
export function comparisonPage(titles,details,episodesFor,query={}){
 const s=comparisonSelection(titles,query),groups=new Map();
 for(const item of titles){if(!groups.has(item.g.name))groups.set(item.g.name,[]);groups.get(item.g.name).push(item.e);}
 const select=(name,label,value)=>'<label>'+label+' <select name="'+name+'"><option value="">Choose a title</option>'+[...groups].sort(([a],[b])=>a.localeCompare(b,'en')).map(([g,entries])=>'<optgroup label="'+esc(g)+'">'+entries.map(e=>'<option value="'+esc(e.id)+'"'+(value===e.id?' selected':'')+'>'+esc(e.title+' ('+e.year+') — '+e.kind)+'</option>').join('')+'</optgroup>').join('')+'</select></label>';
 const cards=s.items.map(item=>{const f=comparisonFacts(item,details,episodesFor),fields=[['Universe',f.universe],['Format (inherited)',f.kind],['Year (inherited)',f.year],['Date (source listing)',f.date?f.date+(f.dateLabel?' — '+f.dateLabel:''):'Not populated'],['Individual runtime',f.season?'Season total excluded':f.runtime?f.runtime+' min (source listing)':'Not populated'],['Listed episodes',f.season?f.episodes:'Not a season'],['Age rating (source listing)',f.rating||'Not populated'],['Original language (source listing)',f.language||'Not populated'],['Detailed fields populated',f.filled+' / '+f.slots+' — not verification']];
 return '<article class="tile comparison-card"><h2>'+link('/title/'+f.id,f.title)+'</h2><dl class="title-facts">'+fields.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><p>'+link('/catalogue-coverage/'+f.guide+'/'+f.id,'Field coverage')+' · '+link('/title/'+f.id+'#detail-sources','Title sources')+'</p></article>';});
 const facts=s.items.map(t=>comparisonFacts(t,details,episodesFor));
 const total=facts.length===2&&facts.every(f=>f.runtime!==null)?'<p class="notice">Combined listed runtime: '+(facts[0].runtime+facts[1].runtime)+' min, excluding breaks. Not a continuity or availability recommendation.</p>':'';
 return '<h1>Compare titles</h1><p>Compare two local catalogue entries without revealing story summaries. Source-listed facts may be incomplete or territory-specific. No viewing order, availability, rights clearance or rating equivalence is inferred.</p><form class="comparison-form" action="/compare" method="get">'+select('a','First title',s.a)+select('b','Second title',s.b)+'<button type="submit">Compare</button></form><p>'+link('/compare','Clear comparison')+' · '+link('/search','Find more titles')+'</p>'+(s.duplicate?'<p role="status">Choose two distinct titles.</p>':s.items.length<2?'<p role="status">Choose two catalogue titles to compare.</p>':'')+total+'<div class="comparison-grid">'+cards.join('')+'</div>'+comparisonInsightsPanel(facts,details);
}
