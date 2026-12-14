// Separate offline evidence snapshot; never publishes or mutates historical registers.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {candidateInventory,readResearchRegisters} from './research-candidate-inventory.js';
import {dateBounds} from '../src/release-radar.js';
export function readFieldEvidence(){return JSON.parse(readFileSync(new URL('../docs/atmospheric-review/R201-PIXAR-FIELD-EVIDENCE.json',import.meta.url),'utf8'));}
export function reconcileFieldEvidence(registers,evidence){
 if(evidence.status!=='research-only'||evidence.commercialClearance!==false||evidence.publicationAuthorized!==false||evidence.scopeApproved!==false||evidence.baseRevision!=='R196')throw Error('Research gate mismatch');
 const before=candidateInventory(registers),copy=structuredClone(registers),reg=copy.find(r=>r.revision===evidence.baseRevision);if(!reg)throw Error('Base register missing');
 const seen=new Set();let dates=0,runtimes=0;
 for(const c of evidence.corrections){const matches=reg.groups.flatMap(g=>g.titles).filter(t=>t.title===c.title),t=matches[0];
  let url;try{url=new URL(c.source);}catch{throw Error('Invalid evidence source');}
  if(matches.length!==1||seen.has(c.title)||url.protocol!=='https:'||url.hostname!=='movies.disney.com'||url.username||url.password||url.port||!dateBounds(c.listedDate,'day')||Number(c.listedDate.slice(0,4))!==t.year||t.listedDate!==undefined||t.runtimeMinutes!==undefined||(c.runtimeMinutes!==null&&(!Number.isInteger(c.runtimeMinutes)||c.runtimeMinutes<=0||c.runtimeMinutes>1440))||typeof c.evidence!=='string'||!c.evidence.trim())throw Error('Invalid or conflicting field evidence');
  seen.add(c.title);t.listedDate=c.listedDate;t.source=c.source;dates++;if(c.runtimeMinutes!==null){t.runtimeMinutes=c.runtimeMinutes;runtimes++;}
 }
 return {status:'research-only',commercialClearance:false,publicationAuthorized:false,scopeApproved:false,dates,runtimes,before:before.stats,after:candidateInventory(copy).stats};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(reconcileFieldEvidence(readResearchRegisters(),readFieldEvidence()),null,2));
