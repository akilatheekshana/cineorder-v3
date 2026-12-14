// Offline contextual reference coverage; never selects canonical values or edits public records.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dateBounds} from '../src/release-radar.js';
import {readResearchRegisters} from './research-candidate-inventory.js';
import {readYearEvidence} from './research-evidence-overlay.js';
import {readFieldEvidence} from './research-field-overlay.js';
import {readAdditionalEvidence,additionalEvidenceProgress} from './research-evidence-progress.js';
const gate=x=>x?.status==='research-only'&&x.scopeApproved===false&&x.commercialClearance===false&&x.publicationAuthorized===false;
const key=(revision,title,field)=>JSON.stringify([revision,title,field]);
const hosts={'official-indexed':['sede.mcu.gob.es','www.bbfc.co.uk'],'publisher-indexed':['prod.dreamworks.com','www.nbcuniversal.com','www.universalpicturesathome.com','www.sonypictures.com','www.primevideo.com','www.youtube.com']};
function validReference(ref,field,year){
 if(!ref||typeof ref.context!=='string'||!ref.context.trim()||ref.context.length>400||!Object.hasOwn(hosts,ref.evidence))return false;
 let u;try{u=new URL(ref.source);}catch{return false;}
 if(u.protocol!=='https:'||u.username||u.password||u.port||!hosts[ref.evidence].includes(u.hostname))return false;
 if(u.hostname==='www.youtube.com'&&(u.pathname!=='/watch'||u.searchParams.get('v')!=='ZbWoqGky7qQ'||field!=='exact-date'))return false;
 return field==='runtime'?Number.isInteger(ref.value)&&ref.value>0&&ref.value<=1440:typeof ref.value==='string'&&!!dateBounds(ref.value,'day')&&Number(ref.value.slice(0,4))===year;
}
export function readContextualEvidence(){return JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R215-CONTEXTUAL-EVIDENCE.json',import.meta.url),'utf8'));}
export function contextualEvidenceProgress(registers,years,fields,additional,evidence){
 if(!gate(evidence)||evidence.revision!=='R215'||!dateBounds(evidence.checked,'day')||!Array.isArray(evidence.rows))throw Error('Research gate mismatch');
 const prior=additionalEvidenceProgress(registers,years,fields,additional),yearByTitle=new Map();
 for(const reg of registers)for(const t of [...reg.groups.flatMap(g=>g.titles),...(reg.relatedResearch||[])])yearByTitle.set(key(reg.revision,t.title,''),t.year);
 for(const c of years.corrections)yearByTitle.set(key(years.baseRevision,c.title,''),c.year);
 const open=new Map();for(const r of prior.rows)for(const f of r.gaps.filter(x=>x==='exact-date'||x==='runtime'))open.set(key(r.revision,r.title,f),{baseRevision:r.revision,title:r.title,field:f,year:yearByTitle.get(key(r.revision,r.title,''))});
 const seen=new Set(),covered=[];for(const row of evidence.rows){const k=key(row.baseRevision,row.title,row.field),target=open.get(k);
  if(!target||seen.has(k)||!Array.isArray(row.references)||!row.references.length||row.references.length>8||!row.references.every(ref=>validReference(ref,row.field,target.year)))throw Error('Invalid or conflicting contextual evidence');
  const unique=new Set(row.references.map(r=>JSON.stringify([r.value,r.source,r.context])));if(unique.size!==row.references.length)throw Error('Duplicate contextual reference');
  seen.add(k);covered.push({...target,references:structuredClone(row.references),selectionPending:true,publicationAuthorized:false,commercialClearance:false});
 }
 const remaining=[...open].filter(([k])=>!seen.has(k)).map(([,v])=>v),count=(rows,field)=>rows.filter(r=>r.field===field).length;
 return {status:'research-only',scopeApproved:false,commercialClearance:false,publicationAuthorized:false,priorStats:prior.stats,previousUnresolved:prior.additional.unresolved,referenceCoverage:{dates:count(covered,'exact-date'),runtimes:count(covered,'runtime'),remainingDates:count(remaining,'exact-date'),remainingRuntimes:count(remaining,'runtime')},editorialSelectionPending:open.size,covered,remaining,note:'Contextual references are present, not canonical date or runtime selections. Conflicting values and historical evidence remain open; no rights or publication approval.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(contextualEvidenceProgress(readResearchRegisters(),readYearEvidence(),readFieldEvidence(),readAdditionalEvidence(),readContextualEvidence()),null,2));
