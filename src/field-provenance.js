// Field evidence is not a commercial licence. Never infer provenance from unrelated record citations.
import {classifySource} from "./source-policy.js";
import {matchingIdentifierEvidence} from "./identifier-corroboration.js";
export const titleFields=["summary","date","runtime","director","cast","genres","rating","imdbId","trailerUrl","language"];
export const episodeFields=["summary","runtime","date"];
const present=v=>Array.isArray(v)?v.length>0:typeof v==="string"?!!v.trim():typeof v==="number"?Number.isFinite(v)&&v>0:false;
const qurl=q=>typeof q==="string"&&/^Q[0-9]+$/.test(q)?"https://www.wikidata.org/wiki/"+q:null;
const unique=a=>[...new Set(a.filter(u=>typeof u==="string"&&classifySource(u).host!=="invalid"))];
export function fieldEvidence(f,k){
 const claims=[];
 const add=(urls,basis)=>{const good=unique(urls);if(good.length)claims.push({urls:good,basis});};
 if(f.wikidataFields?.includes(k))add([qurl(f.wikidataId)],"selected Wikidata structured statement");
 if(f.seasonWikidataFields?.includes(k))add([qurl(f.seasonWikidataId)],"selected season Wikidata statement");
 const credit=f.episodeCreditEvidence?.[k];if(credit?.episodeIds?.length)add(credit.episodeIds.map(qurl),"selected episode-linked Wikidata credits");
 if(f.seasonListingEvidenceR78?.fields?.includes(k))add([f.seasonListingEvidenceR78.url],"selected season listing");
 if(k==="director"&&f.episodeDirectorListingR83)add([f.episodeDirectorListingR83.url],"selected episode director listing");
 if(k==="imdbId")add([f.imdbSource],"identifier evidence");
 if(k==="trailerUrl")add([f.trailerSource],"trailer evidence");
 return claims;
}
export function provenanceAudit({titles=[],details={},episodes=[],episodeFacts={}}={}){
 const rows=[];
 function inspect(record,kind,f,fields,context){
  const refs=unique([...(f.sources||[]),...context]);
  for(const field of fields){
   if(!present(f[field]))continue;
   const claims=kind==="title"?fieldEvidence(f,field):[];
   const evidenceUrls=unique(claims.flatMap(c=>c.urls));
   const statuses=[...new Set(evidenceUrls.map(u=>classifySource(u).status))].sort();
   const referenceStatuses=[...new Set(refs.map(u=>classifySource(u).status))].sort();
   const disposition=claims.length?"explicit-evidence-review-required":"record-reference-only";
   const openCorroboration=kind==="title"&&field==="imdbId"?matchingIdentifierEvidence(record,f):null;
   rows.push({record,kind,field,disposition,claims,evidenceUrls,referenceStatuses,statuses,recordReferences:refs,openCorroboration});
  }
 }
 for(const e of titles){const f=details[e.id]||{};inspect(e.id,"title",f,titleFields.filter(k=>k!=="runtime"||!/season/i.test(e.kind)),[]);}
 for(const e of episodes)inspect(e.id,"episode",episodeFacts[e.id]||{},episodeFields,[e.source,e.scheduleSource]);
 const counts={total:rows.length,explicit:0,recordOnly:0,restrictedEvidence:0,restrictedRecordReferences:0,unreviewedRecordReferences:0,openIdentifierCorroboration:0};
 for(const r of rows){if(r.openCorroboration)counts.openIdentifierCorroboration++;if(r.claims.length)counts.explicit++;else counts.recordOnly++;if(r.statuses.some(s=>s==="reference-only"||s==="blocked"))counts.restrictedEvidence++;if(r.referenceStatuses.some(s=>s==="reference-only"||s==="blocked"))counts.restrictedRecordReferences++;if(r.referenceStatuses.includes("unreviewed"))counts.unreviewedRecordReferences++;}
 return {counts,rows};
}
