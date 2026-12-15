// Browse existing record-level source references; no external fetches, new facts or rights grants.
import {inventorySources,policyLabels} from './source-policy.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const roles={'title-source':'Title reference','identifier-evidence':'Identifier evidence','trailer-link':'Trailer link','trailer-evidence':'Trailer evidence','episode-source':'Episode reference','schedule-source':'Schedule reference','episode-fact-source':'Episode fact reference'};
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+'</a>';
export function sourceRecordIndex(titles,details,episodes,episodeFacts){
 const parents=new Map(titles.map(t=>[t.e.id,t]));
 const rows=[];
 const add=(id,label,g,format,refs)=>{
  const sources=refs.filter(r=>r.host!=='invalid');if(!sources.length)return;
  rows.push({id,label,guide:g.id,universe:g.name,format,sources});
 };
 for(const {g,e} of titles)add(e.id,e.title,g,'title',inventorySources({details:{[e.id]:details[e.id]||{}}}));
 for(const ep of episodes){const parent=parents.get(ep.parentId);if(parent)add(ep.id,parent.e.title+' · '+(ep.label||'Episode '+ep.number),parent.g,'episode',inventorySources({episodes:[ep],episodeFacts:{[ep.id]:episodeFacts[ep.id]||{}}}));}
 return rows.sort((a,b)=>a.label.localeCompare(b.label,'en')||a.id.localeCompare(b.id,'en'));
}
export function sourceRecordSelection(index,query={}){
 const hosts=[...new Set(index.flatMap(r=>r.sources.map(s=>s.host)))].sort(),guides=[...new Map(index.map(r=>[r.guide,r.universe]))].sort((a,b)=>a[1].localeCompare(b[1],'en'));
 const host=hosts.includes(query.host)?query.host:'',universe=guides.some(([id])=>id===query.universe)?query.universe:'',format=['title','episode'].includes(query.type)?query.type:'';
 const status=Object.hasOwn(policyLabels,query.status)?query.status:'',role=Object.hasOwn(roles,query.role)?query.role:'';
 const recordRequested=query.record!==undefined&&query.record!==null&&query.record!=='';
 const record=recordRequested&&typeof query.record==='string'&&/^[a-z0-9][a-z0-9-]{0,127}$/.test(query.record)?query.record:'';
 const q=typeof query.q==='string'&&query.q.length<=120&&query.q.isWellFormed()&&!/[\x00-\x1f\x7f-\x9f]/.test(query.q)?query.q.trim():'';
 const term=q.toLowerCase();
 const matches=index.filter(r=>(!recordRequested||r.id===record)&&(!term||[r.id,r.label].some(v=>v.toLowerCase().includes(term)))&&(!universe||r.guide===universe)&&(!format||r.format===format)).map(r=>({...r,sources:r.sources.filter(s=>(!host||s.host===host)&&(!status||s.status===status)&&(!role||s.kinds.includes(role)))})).filter(r=>r.sources.length);
 const pages=Math.max(1,Math.ceil(matches.length/24)),n=Number(query.page),page=Number.isSafeInteger(n)?Math.min(pages,Math.max(1,n)):1;
 return {host,universe,format,status,role,hosts,guides,record,recordRequested,q,recordCount:matches.length,referenceCount:new Set(matches.flatMap(r=>r.sources.map(s=>s.url))).size,page,pages,visible:matches.slice((page-1)*24,page*24)};
}
export function sourceDirectory(index,query={}){
 const s=sourceRecordSelection(index,query),href=page=>'/source-directory?'+new URLSearchParams(Object.entries({host:s.host,universe:s.universe,type:s.format,status:s.status,role:s.role,record:s.record,q:s.q,page}).filter(([,v])=>v!=='')).toString();
 const select=(name,label,items,value)=>'<label>'+label+' <select name="'+name+'"><option value="">All</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'"'+(value===id?' selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 const cards=s.visible.map(r=>{const groups=new Map();for(const source of r.sources){const item=groups.get(source.host)||{count:0,status:source.status};item.count++;groups.set(source.host,item);}
  return '<article class="tile credit-card"><p class="eyebrow">'+esc(r.universe+' · '+(r.format==='title'?'Title or season':'Episode'))+'</p><h2>'+link('/'+r.format+'/'+encodeURIComponent(r.id),r.label)+'</h2><ul class="results">'+[...groups].map(([host,x])=>'<li><strong>'+esc(host)+'</strong> · '+x.count+' reference'+(x.count===1?'':'s')+' · '+esc(policyLabels[x.status]||'Unreviewed; reuse not approved')+'</li>').join('')+'</ul><details><summary>Inspect '+r.sources.length+' matching reference'+(r.sources.length===1?'':'s')+'</summary><p>External references may contain spoilers. Reference roles are recorded associations, not field verification or permission.</p><ul class="results">'+r.sources.map((source,i)=>'<li>'+link(source.url,source.host+' reference '+(i+1))+' · '+esc(source.kinds.map(k=>roles[k]||k).join(' / '))+' · '+esc(policyLabels[source.status])+'</li>').join('')+'</ul></details></article>';});
 return '<h1>Catalogue source directory</h1><p>Explore existing record-level reference hosts, including title, identifier, trailer, episode and schedule evidence. Open the catalogue record for its source context. Reference presence does not establish accuracy, current availability, field-level provenance or commercial clearance.</p><form class="credit-filters" action="/source-directory" method="get">'+(s.recordRequested?'<input type="hidden" name="record" value="'+esc(s.record||'!')+'">':'')+'<label>Title or record ID <input type="search" name="q" maxlength="120" value="'+esc(s.q)+'"></label>'+select('host','Reference host',s.hosts.map(h=>[h,h]),s.host)+select('universe','Universe',s.guides,s.universe)+select('type','Record format',[['title','Titles and seasons'],['episode','Episodes']],s.format)+select('status','Reuse policy status',Object.entries(policyLabels),s.status)+select('role','Reference role',Object.entries(roles),s.role)+'<button type="submit">Find records</button></form><p>'+link('/source-directory','Clear source filters')+(s.recordRequested?' · Exact record scope active':'')+' · '+link('/catalogue-coverage','Catalogue coverage')+' · '+link('/search','Search catalogue')+'</p><p role="status">'+s.recordCount+' matching catalogue records · '+s.referenceCount+' distinct referenced URLs · Page '+s.page+' of '+s.pages+'</p><div class="credit-grid">'+cards.join('')+'</div>'+(s.recordCount?'':'<p>No records match these filters.</p>')+(s.pages>1?'<nav class="search-pages" aria-label="Source directory pages">'+(s.page>1?link(href(s.page-1),'Previous page'):'')+'<span>Page '+s.page+' of '+s.pages+'</span>'+(s.page<s.pages?link(href(s.page+1),'Next page'):'')+'</nav>':'');
}
