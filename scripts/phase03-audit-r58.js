// Deterministic Phase 03 handoff; field presence, not verification or licence certification.
import {detailFields,detailFlags,detailedCoverage,trackedMetadataProgress} from "../src/detail-coverage.js";
import {details,episodes,episodeFacts,episodesFor,seasonEvidence} from "../src/editorial.js";
import {local,titles,catalogueCoverage} from "../src/site.js";
const present=v=>Array.isArray(v)?v.length>0:typeof v==="number"?Number.isFinite(v)&&v>0:typeof v==="string"?v.trim().length>0:false;
export function phase03Audit(){
 const rows=titles.map(({g,e})=>{
  const f=details[e.id]||{},season=/season/i.test(e.kind||""),first=seasonEvidence(e.id)?.first;
  return {id:e.id,guide:g.id,title:e.title,kind:e.kind,season,runtimeApplicable:!season,seasonFirstEpisodeDate:first||null,missing:["summary","date","runtime","director","cast","genres","rating","sources","imdbId","trailerUrl","language"].filter(k=>(k!=="runtime"||!season)&&!(detailFields.some(([key])=>key===k)?detailFlags(f)[k]:present(f[k]))),sourceCount:f.sources?.length||0};
 });
 const counts={...catalogueCoverage(),detailedTitles:detailedCoverage(titles.map(t=>t.e),details),runtimeApplicable:rows.filter(r=>r.runtimeApplicable).length,runtimeApplicablePresent:rows.filter(r=>r.runtimeApplicable&&!r.missing.includes("runtime")).length,seasonFirstEpisodeDates:rows.filter(r=>r.season&&r.seasonFirstEpisodeDate).length};
 counts.trackedMetadata=trackedMetadataProgress(counts,counts.detailedTitles,counts.runtimeApplicable,counts.runtimeApplicablePresent);
 const episodeGaps=episodes.flatMap(e=>["summary","runtime","date"].filter(k=>!present(episodeFacts[e.id]?.[k])).map(field=>({episodeId:e.id,parentId:e.parentId,field})));
 return {scope:{localGuides:local.length,titles:rows.length,episodes:episodes.length},counts,rows,episodeGaps,limitations:["Field presence is not independent factual verification.","A season's single runtime is not applicable; episode subtotals and first episode dates are separate.","Director/cast/genre/rating absence indicates unpopulated fields, not universal applicability.","Direct trailer/IMDb links, regional availability, release status, chronology/canon, source retrieval and commercial rights require separate evidence."]};
}
