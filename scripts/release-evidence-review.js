// Offline comparison of existing schedule references with a research-only recheck.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dateBounds,releaseAnnouncements} from '../src/release-radar.js';
const safeSource=value=>{if(typeof value!=='string'||value.trim()!==value)return false;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port;}catch{return false;}};
export function releaseEvidenceReview(records,recheck){
 if(recheck.status!=='research-only'||recheck.publicationAuthorized!==false||recheck.commercialClearance!==false||!dateBounds(recheck.checked,'day')||!Array.isArray(recheck.records))throw Error('Research gate mismatch');
 const byId=new Map(records.map(r=>[r.id,r]));if(byId.size!==records.length)throw Error('Duplicate schedule ID');
 const seen=new Set(),rows=[];
 for(const r of recheck.records){const base=byId.get(r.id);if(!base||seen.has(r.id)||!safeSource(r.source)||!dateBounds(r.date,r.date.length===7?'month':'day')||recheck.checked<base.checked)throw Error('Invalid recheck record');seen.add(r.id);
  if(r.conflictingSource!==undefined&&(!safeSource(r.conflictingSource)||r.conflictingSource===r.source||!dateBounds(r.previousDate,'day')||r.previousDate===r.date))throw Error('Invalid conflicting schedule evidence');
  if(r.corroboration!==undefined&&(!Array.isArray(r.corroboration)||!r.corroboration.every(safeSource)))throw Error('Invalid corroboration source');
  const conflict=base.scheduleConflict===true||r.conflictingSource!==undefined;
  const classification=r.date===base.date?'same-recorded-date':'changed-date-needs-review';let precisionCandidate=null;
  if(r.precisionCandidate){const p=r.precisionCandidate,bounds=dateBounds(base.date,base.precision),alreadyRecorded=base.precision==='day'&&base.date===p.date;
   if(!bounds||!dateBounds(p.date,'day')||!safeSource(p.source)||p.publicationAuthorized!==false||p.commercialClearance!==false||!alreadyRecorded&&(base.precision!=='month'||p.date<bounds.start||p.date>bounds.end))throw Error('Invalid precision candidate');
   if(!alreadyRecorded)precisionCandidate={date:p.date,source:p.source,publicationAuthorized:false,commercialClearance:false};
  }
  const precisionMatched=base.precision==='day'&&r.precisionCandidate?.date===base.date&&r.precisionCandidate.source===base.source;
  const reviewReasons=[];
  if(conflict)reviewReasons.push('publisher-conflict');
  if(!precisionMatched&&base.date!==r.date)reviewReasons.push('date-change');
  if(!precisionMatched&&base.source!==r.source)reviewReasons.push('source-change');
  if(precisionCandidate)reviewReasons.push('precision-change');
  rows.push({id:r.id,reviewReasons,precisionMatched,conflictingSource:r.conflictingSource??base.conflictingSource??null,
   recordedDate:base.date,recheckDate:r.date,classification,recordedSource:base.source,recheckSource:r.source,sourceChanged:base.source!==r.source,recordedChecked:base.checked,recheckChecked:recheck.checked,precisionCandidate,publicationAuthorized:false});
 }
 return {status:'research-only',publicationAuthorized:false,commercialClearance:false,recordCount:records.length,conflicts:rows.filter(r=>r.reviewReasons.includes('publisher-conflict')).map(r=>r.id),requiresReview:rows.filter(r=>r.reviewReasons.length).map(r=>r.id),reviewed:rows.length,sameDate:rows.filter(r=>r.classification==='same-recorded-date').length,changedDate:rows.filter(r=>r.classification==='changed-date-needs-review').length,precisionCandidates:rows.filter(r=>r.precisionCandidate).length,missing:records.filter(r=>!seen.has(r.id)).map(r=>r.id),rows,note:'Recorded checks and research references compared offline; no new factual verification, freshness extension or authorization.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const recheck=JSON.parse(readFileSync(new URL('../docs/RELEASE-RECHECK-2026-12-16.json',import.meta.url),'utf8'));console.log(JSON.stringify(releaseEvidenceReview(releaseAnnouncements,recheck),null,2));}
