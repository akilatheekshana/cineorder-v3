// Derive a separate review snapshot. Historical source labels and gates are immutable.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {candidateInventory,readResearchRegisters} from './research-candidate-inventory.js';
export function readYearEvidence(){return JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R200-SONY-YEAR-EVIDENCE.json',import.meta.url),'utf8'));}
export function reconcileYearEvidence(registers,evidence){
 if(evidence.status!=='research-only'||evidence.commercialClearance!==false||evidence.publicationAuthorized!==false||evidence.scopeApproved!==false||evidence.baseRevision!=='R199')throw Error('Research gate mismatch');
 const before=candidateInventory(registers),copy=structuredClone(registers),reg=copy.find(r=>r.revision===evidence.baseRevision);if(!reg)throw Error('Base register missing');
 const seen=new Set(),resolved=[];
 for(const c of evidence.corrections){const matches=reg.groups.flatMap(g=>g.titles).filter(t=>t.title===c.title);let source;try{source=new URL(c.source);}catch{throw Error('Invalid year evidence source');}if(matches.length!==1||seen.has(c.title)||Number.isInteger(matches[0].year)||!Number.isInteger(c.year)||c.year<1888||c.year>2100||source.protocol!=='https:'||source.username||source.password||source.port||!['www.sonypictures.com','www.aboutamazon.com'].includes(source.hostname)||typeof c.evidence!=='string'||!c.evidence.trim())throw Error('Invalid or conflicting year evidence');
  seen.add(c.title);const t=matches[0];resolved.push({title:t.title,year:c.year,source:c.source,evidence:c.evidence,originalYear:t.year,publisherYearLabel:t.publisherYearLabel,copyrightYear:t.copyrightYear});t.year=c.year;
 }
 return {status:'research-only',commercialClearance:false,publicationAuthorized:false,scopeApproved:false,before:before.stats,after:candidateInventory(copy).stats,resolved};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(reconcileYearEvidence(readResearchRegisters(),readYearEvidence()),null,2));
