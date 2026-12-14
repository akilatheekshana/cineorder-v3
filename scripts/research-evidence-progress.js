// Offline gap reconciliation only; evidence coverage is not factual or commercial acceptance.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dateBounds} from '../src/release-radar.js';
import {readResearchRegisters} from './research-candidate-inventory.js';
import {readYearEvidence} from './research-evidence-overlay.js';
import {readFieldEvidence} from './research-field-overlay.js';
import {consolidatedResearch} from './research-consolidated.js';
export function readAdditionalEvidence(){return JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R210-DATE-RUNTIME-EVIDENCE.json',import.meta.url),'utf8'));}
const gated=x=>x?.status==='research-only'&&x.scopeApproved===false&&x.publicationAuthorized===false&&x.commercialClearance===false;
const key=(revision,title)=>revision+'\0'+title;
function validSource(row){try{const u=new URL(row.source),afi=row.evidence==='afi-indexed'||row.evidence==='afi-page',publisher=row.evidence==='publisher-indexed'||row.evidence==='publisher-page';return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(afi?u.hostname==='catalog.afi.com':publisher&&['movies.disney.com','family.20thcenturystudios.com'].includes(u.hostname));}catch{return false;}}
export function additionalEvidenceProgress(registers,years,fields,extra){
 if(!gated(extra)||!dateBounds(extra.checked,'day')||!Array.isArray(extra.rows)||!Array.isArray(extra.unresolved))throw Error('Research gate mismatch');
 const base=consolidatedResearch(registers,years,fields),result=structuredClone(base),lookup=new Map(result.rows.map(r=>[key(r.revision,r.title),r])),yearByKey=new Map(),seen=new Set();
 for(const reg of registers){for(const t of [...reg.groups.flatMap(g=>g.titles),...(reg.relatedResearch||[])])yearByKey.set(key(reg.revision,t.title),t.year);}
 for(const c of years.corrections)yearByKey.set(key(years.baseRevision,c.title),c.year);
 let dates=0,runtimes=0;
 for(const c of extra.rows){const k=key(c.baseRevision,c.title),row=lookup.get(k);if(!row||seen.has(k)||yearByKey.get(k)!==c.year||!validSource(c)||!row.gaps.includes('runtime')||!Number.isSafeInteger(c.runtimeMinutes)||c.runtimeMinutes<=0||c.runtimeMinutes>1440||typeof c.runtimeContext!=='string'||!c.runtimeContext.trim())throw Error('Invalid or conflicting runtime evidence');
  if(c.listedDate!==null&&(!row.gaps.includes('exact-date')||!dateBounds(c.listedDate,'day')||Number(c.listedDate.slice(0,4))!==c.year||typeof c.dateContext!=='string'||!c.dateContext.trim()))throw Error('Invalid or conflicting date evidence');
  seen.add(k);runtimes++;row.gaps=row.gaps.filter(g=>g!=='runtime');if(c.listedDate!==null){dates++;row.gaps=row.gaps.filter(g=>g!=='exact-date');}row.additionalEvidence={...c,publicationAuthorized:false,commercialClearance:false};
 }
 const guides=new Map();for(const row of result.rows){const g=guides.get(row.guide)||{guide:row.guide,candidates:0,missingYear:0,missingDate:0,missingRuntime:0,sourceDiscrepancies:0};g.candidates++;for(const [gap,k] of [['release-year','missingYear'],['exact-date','missingDate'],['runtime','missingRuntime'],['source-discrepancy','sourceDiscrepancies']])if(row.gaps.includes(gap))g[k]++;guides.set(row.guide,g);}
 const guideList=[...guides.values()].sort((a,b)=>b.missingDate+b.missingRuntime-a.missingDate-a.missingRuntime||a.guide.localeCompare(b.guide,'en'));
 return {...result,stats:{...result.stats,missingDate:result.stats.missingDate-dates,missingRuntime:result.stats.missingRuntime-runtimes},guides:guideList,additional:{dates,runtimes,unresolved:structuredClone(extra.unresolved)},note:'Research-only reference coverage; no public catalogue or approval changes. Date territory, edition ambiguity and source discrepancies remain explicit.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(additionalEvidenceProgress(readResearchRegisters(),readYearEvidence(),readFieldEvidence(),readAdditionalEvidence()),null,2));
