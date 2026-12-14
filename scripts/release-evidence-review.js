// Offline comparison of existing schedule references with a research-only recheck.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dateBounds,releaseAnnouncements} from '../src/release-radar.js';
const safeSource=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port;}catch{return false;}};
export function releaseEvidenceReview(records,recheck){
 if(recheck.status!=='research-only'||recheck.publicationAuthorized!==false||recheck.commercialClearance!==false||!dateBounds(recheck.checked,'day')||!Array.isArray(recheck.records))throw Error('Research gate mismatch');
 const byId=new Map(records.map(r=>[r.id,r]));if(byId.size!==records.length)throw Error('Duplicate schedule ID');
 const seen=new Set(),rows=[];
 for(const r of recheck.records){const base=byId.get(r.id);if(!base||seen.has(r.id)||!safeSource(r.source)||!dateBounds(r.date,r.date.length===7?'month':'day')||recheck.checked<base.checked)throw Error('Invalid recheck record');seen.add(r.id);
  const classification=r.date===base.date?'same-recorded-date':'changed-date-needs-review';let precisionCandidate=null;
  if(r.precisionCandidate){const p=r.precisionCandidate,bounds=dateBounds(base.date,base.precision);if(base.precision!=='month'||!bounds||!dateBounds(p.date,'day')||p.date<bounds.start||p.date>bounds.end||!safeSource(p.source)||p.publicationAuthorized!==false||p.commercialClearance!==false)throw Error('Invalid precision candidate');precisionCandidate={date:p.date,source:p.source,publicationAuthorized:false,commercialClearance:false};}
  rows.push({id:r.id,recordedDate:base.date,recheckDate:r.date,classification,recordedSource:base.source,recheckSource:r.source,sourceChanged:base.source!==r.source,recordedChecked:base.checked,recheckChecked:recheck.checked,precisionCandidate,publicationAuthorized:false});
 }
 return {status:'research-only',publicationAuthorized:false,commercialClearance:false,recordCount:records.length,reviewed:rows.length,sameDate:rows.filter(r=>r.classification==='same-recorded-date').length,changedDate:rows.filter(r=>r.classification==='changed-date-needs-review').length,precisionCandidates:rows.filter(r=>r.precisionCandidate).length,missing:records.filter(r=>!seen.has(r.id)).map(r=>r.id),rows,note:'Recorded checks and research references compared offline; no new factual verification, freshness extension or authorization.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const recheck=JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R200-RELEASE-RECHECK.json',import.meta.url),'utf8'));console.log(JSON.stringify(releaseEvidenceReview(releaseAnnouncements,recheck),null,2));}
