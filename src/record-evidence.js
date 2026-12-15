// Field evidence presentation uses the existing audit, never infers clearance from a source.
import {provenanceAudit} from './field-provenance.js';
import {classifySource,policyLabels} from './source-policy.js';
const labels={summary:'Story summary',date:'Release date',runtime:'Individual runtime',director:'Director listing',cast:'Selected cast',genres:'Genres',rating:'Age rating',imdbId:'IMDb identifier',trailerUrl:'Trailer reference',language:'Original language'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function recordEvidence(record,fact={},kind='title'){
 const input=kind==='episode'?{episodes:[record],episodeFacts:{[record.id]:fact}}:{titles:[record],details:{[record.id]:fact}};
 return provenanceAudit(input);
}
export function evidencePanel(record,fact={},kind='title'){
 const {counts,rows}=recordEvidence(record,fact,kind);
 const item=r=>'<li><strong>'+esc(labels[r.field]||r.field)+'</strong><span>'+ (r.claims.length?'Explicit field evidence — review required':r.recordReferences.length?'Record references only — no field mapping':'No mapped field or record reference')+'</span>'+(r.claims.length?'<ul>'+r.claims.map(c=>'<li>'+esc(c.basis)+'<ul>'+c.urls.map(u=>{const s=classifySource(u);return '<li><a href="'+esc(u)+'">'+esc(s.host)+' evidence reference</a> · '+esc(policyLabels[s.status])+'</li>';}).join('')+'</ul></li>').join('')+'</ul>':'')+'</li>';
 return '<details class="record-evidence"><summary>Field evidence · '+counts.explicit+' explicit / '+counts.total+' populated</summary><p class="muted">Evidence mapping is not independent factual verification or commercial clearance. Record-level citations cannot prove individual fields. Inherited identifiers, episode numbering and season runtime totals are outside this field audit. External references may contain spoilers.</p>'+(rows.length?'<ul class="evidence-fields">'+rows.map(item).join('')+'</ul>':'<p>No populated fields in this audit scope.</p>')+'<p><a href="/source-directory?record='+encodeURIComponent(record.id)+'&amp;type='+(kind==='episode'?'episode':'title')+'">Inspect references for this record</a> · <a href="/source-directory">Explore catalogue source references</a></p></details>';
}
