// Offline research queue only. No import, publication, rights waiver, external requests or storage changes.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {local,titles} from '../src/site.js';
import {dateBounds} from '../src/release-radar.js';
export const registerFiles=Object.freeze(['R196-PIXAR-CANDIDATES.json','R197-DREAMWORKS-CANDIDATES.json','R198-BLUE-SKY-CANDIDATES.json','R199-SONY-CANDIDATES.json']);
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const safeSource=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port;}catch{return false;}};
export function candidateInventory(registers,knownGuides=local,knownTitles=titles.map(t=>t.e)){
 const guides=new Set(knownGuides.map(g=>norm(g.name))),titleKeys=new Set(knownTitles.map(t=>norm(t.title))),seen=new Set(),rows=[],releases=[];
 const stats={groups:0,films:0,related:0,releaseReferences:0,missingYear:0,missingDate:0,missingRuntime:0,possibleOverlap:0};
 function add(reg,g,t,related=false){
  const key=norm(t.title);if(!key)throw Error('Missing research title');const source=t.source||reg.source;
  if(!safeSource(source))throw Error('Missing or unsafe source');
  const hasYear=Number.isInteger(t.year),hasDate=!!dateBounds(t.listedDate,'day'),hasRuntime=Number.isFinite(t.runtimeMinutes)&&t.runtimeMinutes>0;
  const overlap=titleKeys.has(key)||seen.has(key)||guides.has(norm(g));seen.add(key);
  const gaps=[...(!hasYear?['release-year']:[]),...(!hasDate?['exact-date']:[]),...(!hasRuntime?['runtime']:[]),...(t.reviewNote?['source-discrepancy']:[]),...(overlap?['possible-existing-title-or-guide']:[])];
  if(!hasYear)stats.missingYear++;if(!hasDate)stats.missingDate++;if(!hasRuntime)stats.missingRuntime++;if(overlap)stats.possibleOverlap++;
  if(related)stats.related++;else stats.films++;
  rows.push({revision:reg.revision,guide:g,title:t.title,source,related,gaps,publicationAuthorized:false});
 }
 for(const reg of registers){if(reg.status!=='research-only'||reg.publicationAuthorized!==false||reg.commercialClearance!==false||reg.scopeApproved!==false)throw Error('Research gate mismatch');
  for(const g of reg.groups){stats.groups++;for(const t of g.titles)add(reg,g.proposedGuide,t);}
  for(const t of reg.relatedResearch||[])add(reg,'Related scope pending',t,true);
  for(const r of reg.releaseCandidates||[]){if(r.publicationAuthorized!==false||r.commercialClearance!==false||!safeSource(r.source)||!dateBounds(r.date,r.precision))throw Error('Release research gate mismatch');stats.releaseReferences++;releases.push({revision:reg.revision,title:r.title,date:r.date,precision:r.precision,source:r.source,publicationAuthorized:false});}
 }
 return {status:'research-only',publicationAuthorized:false,commercialClearance:false,scopeApproved:false,stats,rows,releases};
}
export function readResearchRegisters(){return registerFiles.map(f=>JSON.parse(readFileSync(new URL('../docs/atmospheric-review/'+f,import.meta.url),'utf8')));}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(candidateInventory(readResearchRegisters()),null,2));
