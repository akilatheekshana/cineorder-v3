// Offline view of accepted research overlays; this never updates public records or grants rights.
import {pathToFileURL} from 'node:url';
import {candidateInventory,readResearchRegisters} from './research-candidate-inventory.js';
import {readYearEvidence,reconcileYearEvidence} from './research-evidence-overlay.js';
import {readFieldEvidence,reconcileFieldEvidence} from './research-field-overlay.js';
export function consolidatedResearch(registers,yearEvidence,fieldEvidence){
 const before=candidateInventory(registers);
 // Existing strict validators run first; no new acceptance path or historical mutations.
 const years=reconcileYearEvidence(registers,yearEvidence),fields=reconcileFieldEvidence(registers,fieldEvidence);
 const copy=structuredClone(registers),evidence=[];
 for(const overlay of [yearEvidence,fieldEvidence]){
  const reg=copy.find(r=>r.revision===overlay.baseRevision);
  for(const c of overlay.corrections){const t=reg.groups.flatMap(g=>g.titles).find(t=>t.title===c.title);
   const patch=overlay===yearEvidence?{year:c.year}:{listedDate:c.listedDate,...(c.runtimeMinutes!==null?{runtimeMinutes:c.runtimeMinutes}:{})};
   Object.assign(t,patch);evidence.push({revision:overlay.revision,baseRevision:overlay.baseRevision,title:c.title,fields:patch,source:c.source,note:c.evidence,publicationAuthorized:false});
  }
 }
 const current=candidateInventory(copy),byGuide=new Map();
 for(const row of current.rows){const group=byGuide.get(row.guide)||{guide:row.guide,candidates:0,missingYear:0,missingDate:0,missingRuntime:0,sourceDiscrepancies:0};group.candidates++;for(const [gap,key] of [['release-year','missingYear'],['exact-date','missingDate'],['runtime','missingRuntime'],['source-discrepancy','sourceDiscrepancies']])if(row.gaps.includes(gap))group[key]++;byGuide.set(row.guide,group);}
 const guides=[...byGuide.values()].sort((a,b)=>(b.missingYear+b.missingDate+b.missingRuntime)-(a.missingYear+a.missingDate+a.missingRuntime)||a.guide.localeCompare(b.guide,'en'));
 return {...current,before:before.stats,guides,evidence,overlayCounts:{years:years.resolved.length,dates:fields.dates,runtimes:fields.runtimes},note:'Research only: populated fields and publisher labels are not independent factual, territorial, scope or commercial clearance. Historical source discrepancies remain open.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(consolidatedResearch(readResearchRegisters(),readYearEvidence(),readFieldEvidence()),null,2));
