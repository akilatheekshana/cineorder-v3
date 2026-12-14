// Combine existing field-presence and provenance audits without selecting or verifying facts.
import {detailFields,detailFlags} from './detail-coverage.js';
import {recordEvidence} from './record-evidence.js';
const fields=[['summary','Story overview'],['date','Exact date / schedule'],['runtime','Individual runtime'],...detailFields];
const states={missing:'Not populated',explicit:'Explicit evidence — review required',record:'Record references only',unmapped:'No mapped reference',na:'Not applicable'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
export function evidenceMatrix(titles,details,primaryFlags){
 return titles.map(({g,e})=>{const f=details[e.id]||{},flags={...primaryFlags(e),...detailFlags(f)},audit=new Map(recordEvidence(e,f).rows.map(r=>[r.field,r]));const cells=Object.fromEntries(fields.map(([k])=>{const r=audit.get(k);return [k,k==='runtime'&&/season/i.test(e.kind)?'na':!flags[k]?'missing':r?.claims.length?'explicit':r?.recordReferences.length?'record':'unmapped'];}));return {g,e,cells};});
}
export function matrixSelection(index,query={}){
 const guides=[...new Map(index.map(r=>[r.g.id,r.g.name]))].sort((a,b)=>a[1].localeCompare(b[1],'en')),kinds=[...new Set(index.map(r=>r.e.kind))].sort();
 const universe=guides.some(([id])=>id===query.universe)?query.universe:'',format=kinds.includes(query.name)?query.name:'',field=fields.some(([id])=>id===query.type)?query.type:'',status=Object.hasOwn(states,query.status)?query.status:'',sort=query.sort==='gaps'?'gaps':'name';
 const keys=field?[field]:fields.map(([id])=>id),scoped=index.filter(r=>(!universe||r.g.id===universe)&&(!format||r.e.kind===format)),rows=scoped.filter(r=>!status||keys.some(k=>r.cells[k]===status));
 const gaps=r=>keys.filter(k=>r.cells[k]==='missing').length;
 rows.sort((a,b)=>(sort==='gaps'?gaps(b)-gaps(a):0)||a.e.title.localeCompare(b.e.title,'en')||a.e.id.localeCompare(b.e.id,'en'));
 const counts=Object.fromEntries(Object.keys(states).map(s=>[s,rows.reduce((n,r)=>n+keys.filter(k=>r.cells[k]===s).length,0)])),pages=Math.max(1,Math.ceil(rows.length/20)),n=Number(query.page),page=Number.isSafeInteger(n)?Math.min(pages,Math.max(1,n)):1;
 return {guides,kinds,universe,format,field,status,sort,keys,counts,total:rows.length,scoped:scoped.length,page,pages,visible:rows.slice((page-1)*20,page*20)};
}
export function evidenceMatrixPage(index,query={}){
 const s=matrixSelection(index,query),path='/title-evidence',href=page=>path+'?'+new URLSearchParams({universe:s.universe,name:s.format,type:s.field,status:s.status,sort:s.sort,page}).toString();
 const select=(name,label,items,value)=>'<label>'+label+' <select name="'+name+'"><option value="">All</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(id===value?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 const shown=fields.filter(([k])=>s.keys.includes(k));
 const rows=s.visible.map(r=>'<tr><th scope="row">'+link('/title/'+r.e.id,r.e.title)+'<small>'+esc(r.g.name+' · '+r.e.kind)+'</small>'+link('/catalogue-coverage/'+r.g.id+'/'+r.e.id,'Field coverage')+'</th>'+shown.map(([k])=>'<td>'+esc(states[r.cells[k]])+'</td>').join('')+'</tr>').join('');
 return '<h1>Title evidence matrix</h1><p>Compare existing field presence and explicit evidence mappings across selected titles and seasons. A reference is not independent verification or commercial clearance. Season totals are excluded; other fields may be inapplicable even when listed as missing. Story summaries are not displayed.</p><form class="credit-filters" method="get" action="'+path+'">'+select('universe','Universe',s.guides,s.universe)+select('name','Format',s.kinds.map(k=>[k,k]),s.format)+select('type','Field',fields,s.field)+select('status','Any selected field status',Object.entries(states),s.status)+select('sort','Sort',[['name','Title A–Z'],['gaps','Most selected missing fields']],s.sort)+'<button type="submit">Filter records</button></form><p>'+link(path,'Clear filters')+' · '+link('/catalogue-coverage','Catalogue coverage')+' · '+link('/episode-explorer','Episode metadata explorer')+'</p><p role="status">'+s.total+' of '+s.scoped+' records · Page '+s.page+' of '+s.pages+'</p><section class="tile"><h2>Matching field slots</h2><dl class="title-facts">'+Object.entries(states).map(([k,label])=>'<dt>'+esc(label)+'</dt><dd>'+s.counts[k]+'</dd>').join('')+'</dl></section>'+(rows?'<div class="order-comparison-table" role="region" aria-label="Title evidence matrix" tabindex="0"><table><caption>Field status by title and season</caption><thead><tr><th scope="col">Title</th>'+shown.map(([,label])=>'<th scope="col">'+esc(label)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>':'<p>No records match these filters.</p>')+(s.pages>1?'<nav class="search-pages" aria-label="Title evidence pages">'+(s.page>1?link(href(s.page-1),'Previous page'):'')+'<span>Page '+s.page+' of '+s.pages+'</span>'+(s.page<s.pages?link(href(s.page+1),'Next page'):'')+'</nav>':'');
}
