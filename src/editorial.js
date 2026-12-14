import {buildEpisodeIndex} from "./catalogue-index.js";
import {mixedB13} from "./editorial-12-15-b13.js";
import {mixedB12} from "./editorial-12-15-b12.js";
import { mixedB11 } from "./editorial-12-15-b11.js";
import { jurassicB10 } from "./editorial-12-15-b10.js";
import { rebelsB9 } from "./editorial-12-15-b9.js";
import { resistanceB8 } from "./editorial-12-15-b8.js";
import { badBatchB7 } from "./editorial-12-15-b7.js";
import { starWarsB6 } from "./editorial-12-15-b6.js";
import { rebelsResistanceB5 } from "./editorial-12-15-b5.js";
import { defendersB4 } from "./editorial-12-15-b4.js";
import { daredevilB3 } from "./editorial-12-15-b3.js";
import { cloneWarsB2 } from "./editorial-12-15-b2.js";
import { cloneWarsB1 } from "./editorial-12-15-b1.js";
import { episodeIdentityUpdates, episodeFactUpdates, episodeFactRemovals, mergeEpisodeFacts } from "./editorial-12-14-f.js";
import { televisionEpisodes, televisionEpisodeFacts } from "./editorial-12-14-e.js";
import { finalAnimatedEpisodes, finalAnimatedEpisodeFacts } from "./editorial-12-14-d2.js";
import { animatedEpisodes, animatedEpisodeFacts } from "./editorial-12-14-d.js";
import { defendersEpisodes, defendersEpisodeFacts } from "./editorial-12-14-c.js";
import { starWarsEpisodes, starWarsEpisodeFacts } from "./editorial-12-14-b.js";
import { newEpisodes, newEpisodeFacts } from "./editorial-12-14-a.js";
import { cloneNames, daredevilNames, daredevilSource, expandedDetails, episodeFacts as existingEpisodeFacts } from "./editorial-expansion.js";
import {franchiseDetails} from "./editorial-12-13.js";
import {finalRemainingDetails} from "./editorial-12-12-c.js";
import {secondRemainingDetails} from "./editorial-12-12-b.js";
import {remainingDetails} from "./editorial-12-12-a.js";
import {priorityDetails} from "./editorial-12-11-c.js";
import {batchDetails} from "./editorial-12-11-b.js";
import {newDetails,percyEpisodes} from "./editorial-12-11.js";
// Original editorial summaries and factual identifiers only. No imported artwork or third-party API.
// Sources checked 2026-12-11; coverage is intentionally partial.
export const checked="2026-12-11";
export const cloneSource="https://www.starwars.com/news/star-wars-the-clone-wars-chronological-episodeorder";
const obiSource="https://www.starwars.com/series/obi-wan-kenobi";
const phantomSource="https://www.starwars.com/films/star-wars-episode-i-the-phantom-menace";
const sequence=[216,116,"film",301,303,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,117,118,119,120,121,201,202,203,217,218,219,204,205,206,207,208,209,210,211,212,213,214,220,221,222,305,306,307,302,304,308,122,309,310,311,215,312,313,314,315,316,317,318,319,320,321,322,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,419,420,421,422,502,503,504,505,506,507,508,509,510,511,512,513,501,514,515,516,517,518,519,520,601,602,603,604,605,606,607,608,609,610,611,612,613,705,706,707,708,701,702,703,704,709,710,711,712];
const cloneEpisode=code=>{const season=Math.floor(code/100),number=code%100,parentId="star-wars-cw"+season;return {id:parentId+"-ep"+number,parentId,season,number,label:"Episode "+number,name:cloneNames[season-1][number-1],source:cloneSource}};
export const cloneChronology=sequence.map(code=>code==="film"?{id:"star-wars-cw-film",film:true}:cloneEpisode(code));
const romans=["I","II","III","IV","V","VI"];
export const episodes=[...cloneChronology.filter(e=>!e.film),...romans.map((r,i)=>({id:"star-wars-obi-ep"+(i+1),parentId:"star-wars-obi",season:1,number:i+1,label:"Part "+r,source:obiSource+"/part-"+r.toLowerCase()+"-guide"})),...daredevilNames.map((name,i)=>({id:"defenders-1-ep"+(i+1),parentId:"defenders-1",season:1,number:i+1,label:"Episode "+(i+1),name,source:daredevilSource})),...percyEpisodes,...newEpisodes,...starWarsEpisodes,...defendersEpisodes,...animatedEpisodes,...finalAnimatedEpisodes,...televisionEpisodes].map(e=>episodeIdentityUpdates[e.id]?{...e,...episodeIdentityUpdates[e.id]}:e);
const priorEpisodeFacts=mergeEpisodeFacts({...existingEpisodeFacts,...newEpisodeFacts,...starWarsEpisodeFacts,...defendersEpisodeFacts,...animatedEpisodeFacts,...finalAnimatedEpisodeFacts,...televisionEpisodeFacts},episodeFactUpdates,episodeFactRemovals);
// Only fill missing fields; retain earlier selected values and all source references.
// Apply batches in sequence so overlapping episodes keep previously selected fields and all sources.
export function fillMissingEpisodeFacts(base,batches){
 return batches.reduce((current,batch)=>mergeEpisodeFacts(current,Object.fromEntries(Object.entries(batch).map(([id,f])=>[id,Object.fromEntries(Object.entries(f).filter(([k])=>k==="sources"||current[id]?.[k]===undefined))]))),base);
}
import {maulE2} from "./editorial-12-15-e2.js";
export const episodeFactsThroughB13=fillMissingEpisodeFacts(priorEpisodeFacts,[cloneWarsB1,cloneWarsB2,daredevilB3,defendersB4,rebelsResistanceB5,starWarsB6,badBatchB7,resistanceB8,rebelsB9,jurassicB10,mixedB11,mixedB12,mixedB13]);
import {splitE3} from "./editorial-12-15-e3.js";
export const episodeFactsThroughE2=fillMissingEpisodeFacts(episodeFactsThroughB13,[maulE2]);
import {apesE4} from "./editorial-12-15-e4.js";
export const episodeFactsThroughE3=fillMissingEpisodeFacts(episodeFactsThroughE2,[splitE3]);
import {rebelsE5} from "./editorial-12-15-e5.js";
export const episodeFactsThroughE4=fillMissingEpisodeFacts(episodeFactsThroughE3,[apesE4]);
export const episodeFactsThroughE5=fillMissingEpisodeFacts(episodeFactsThroughE4,[rebelsE5]);
import {episodeFactsR64} from "./editorial-r64.js";
export const episodeFactsThroughR64=fillMissingEpisodeFacts(episodeFactsThroughE5,[episodeFactsR64]);
import {episodeFactsR65} from './editorial-r65.js';
export const episodeFactsThroughR65=fillMissingEpisodeFacts(episodeFactsThroughR64,[episodeFactsR65]);
import {episodeFactsR66} from './editorial-r66.js';
export const episodeFacts=fillMissingEpisodeFacts(episodeFactsThroughR65,[episodeFactsR66]);
const episodeIndex=buildEpisodeIndex(episodes);
export const episodesFor=episodeIndex.forParent;
export const episodeById=episodeIndex.byId;
const baseDetails={
 ...expandedDetails,
 ...newDetails,
 ...batchDetails,
 ...priorityDetails,
 ...remainingDetails,
 ...secondRemainingDetails,
 ...finalRemainingDetails,
 ...franchiseDetails,
 "star-wars-4":{date:"1999-05-19",dateLabel:"Original release date (official listing)",runtime:136,rating:"PG (US)",genres:["Action","Adventure","Fantasy","Science fiction"],director:"George Lucas",summary:"Two Jedi escort Naboo’s queen away from an invasion and meet a gifted boy on Tatooine whose future may reshape their order.",sources:[phantomSource,"https://www.starwars.com/news/star-wars-episode-i-the-phantom-menace-oral-history"]},
 "star-wars-obi":{date:"2022-05-27",dateLabel:"Series premiere (official listing)",rating:"TV-14 (US)",genres:["Action","Adventure","Science fiction"],director:"Deborah Chow",summary:"A Jedi living in hiding during Imperial rule is pulled back into danger when a mission forces him to confront his past.",sources:[obiSource]},

};

// Title enrichment is additive: preserve selected facts, existing summaries and source links.
import { titleSummaryC1 } from "./editorial-12-15-c1.js";
import { titleSummaryC2 } from "./editorial-12-15-c2.js";
export function fillMissingTitleSummaries(base,batches){
 return batches.reduce((current,batch)=>Object.fromEntries(Object.entries(current).map(([id,f])=>{
  const addition=batch[id];
  return [id,addition&&!f.summary?{...f,summary:addition.summary,sources:[...new Set([...(f.sources||[]),...(addition.sources||[addition.source])])]}:f];
 })),base);
}
import { titleSummaryC3 } from "./editorial-12-15-c3.js";
export const titleDetailsThroughC2=fillMissingTitleSummaries(baseDetails,[titleSummaryC1,titleSummaryC2]);
import { titleSummaryC4 } from "./editorial-12-15-c4.js";
export const titleDetailsThroughC3=fillMissingTitleSummaries(titleDetailsThroughC2,[titleSummaryC3]);
import { titleSummaryC5 } from "./editorial-12-15-c5.js";
export const titleDetailsThroughC4=fillMissingTitleSummaries(titleDetailsThroughC3,[titleSummaryC4]);
import { titleSummaryC6 } from "./editorial-12-15-c6.js";
export const titleDetailsThroughC5=fillMissingTitleSummaries(titleDetailsThroughC4,[titleSummaryC5]);
export const titleDetailsThroughC6=fillMissingTitleSummaries(titleDetailsThroughC5,[titleSummaryC6]);
import {filmFactsR53} from "./editorial-r53.js";
export const titleDetailsThroughR53=fillMissingEpisodeFacts(titleDetailsThroughC6,[filmFactsR53]);
import {bondFactsR55} from "./editorial-r55.js";
export const titleDetailsThroughR55=fillMissingEpisodeFacts(titleDetailsThroughR53,[bondFactsR55]);
import {adventureFactsR56} from "./editorial-r56.js";
export const titleDetailsThroughR56=fillMissingEpisodeFacts(titleDetailsThroughR55,[adventureFactsR56]);
import {filmFactsR57} from "./editorial-r57.js";
export const titleDetailsThroughR57=fillMissingEpisodeFacts(titleDetailsThroughR56,[filmFactsR57]);
import {filmFactsR58} from "./editorial-r58.js";
export const titleDetailsThroughR58=fillMissingEpisodeFacts(titleDetailsThroughR57,[filmFactsR58]);
import {filmFactsR59} from "./editorial-r59.js";
export const titleDetailsThroughR59=fillMissingEpisodeFacts(titleDetailsThroughR58,[filmFactsR59]);
import {filmFactsR60} from "./editorial-r60.js";
export const titleDetailsThroughR60=fillMissingEpisodeFacts(titleDetailsThroughR59,[filmFactsR60]);
import {filmFactsR61} from "./editorial-r61.js";
export const titleDetailsThroughR61=fillMissingEpisodeFacts(titleDetailsThroughR60,[filmFactsR61]);
import {filmFactsR62} from "./editorial-r62.js";
export const titleDetailsThroughR62Films=fillMissingEpisodeFacts(titleDetailsThroughR61,[filmFactsR62]);
// A first numbered episode is not necessarily a premiere (DVD order, staggered airings, schedules).
// Reuse the existing dated episode evidence rather than silently assuming a season premiere.
export function firstEpisodeDateFacts(base,facts=episodeFactsThroughE5){
 const additions={};
 for(const id of new Set(episodes.map(e=>e.parentId))){
  if(!base[id]||base[id].date!==undefined)continue;
  const first=episodesFor(id).find(e=>e.number===1),f=first&&facts[first.id];
  if(!f?.date)continue;
  const sources=[...new Set([...(f.sources||[]),first.source,first.scheduleSource].filter(s=>typeof s==="string"&&s.startsWith("https://")))];
  if(!sources.length)continue;
  additions[id]={date:f.date,dateLabel:"First numbered episode date or schedule (not necessarily original season premiere): "+(f.dateLabel||"source listing"),sources};
 }
 return additions;
}
export const seasonDateFactsR62=firstEpisodeDateFacts(titleDetailsThroughR62Films);
export const titleDetailsThroughR62=fillMissingEpisodeFacts(titleDetailsThroughR62Films,[seasonDateFactsR62]);
import {filmFactsR63} from './editorial-r63.js';
export const titleDetailsThroughR63=fillMissingEpisodeFacts(titleDetailsThroughR62,[filmFactsR63]);
import {titleFactsR67} from './editorial-r67.js';
export const titleDetailsThroughR67=fillMissingEpisodeFacts(titleDetailsThroughR63,[titleFactsR67]);
import {titleFactsR68} from './editorial-r68.js';
export const titleDetailsThroughR68=fillMissingEpisodeFacts(titleDetailsThroughR67,[titleFactsR68]);
import {titleFactsR69} from './editorial-r69.js';
export const titleDetailsThroughR69=fillMissingEpisodeFacts(titleDetailsThroughR68,[titleFactsR69]);
import {titleFactsR70} from './editorial-r70.js';
export const titleDetailsThroughR70=fillMissingEpisodeFacts(titleDetailsThroughR69,[titleFactsR70]);
import {titleFactsR71} from './editorial-r71.js';
export const titleDetailsThroughR71=fillMissingEpisodeFacts(titleDetailsThroughR70,[titleFactsR71]);
import {titleFactsR72} from './editorial-r72.js';
export const titleDetailsThroughR72=fillMissingEpisodeFacts(titleDetailsThroughR71,[titleFactsR72]);
import {titleFactsR73} from './editorial-r73.js';
export function selectWikidataDetails(base,candidates){
 const selected={};
 for(const [id,f] of Object.entries(candidates)){
  if(!base[id]||!/^Q[0-9]+$/.test(f.wikidataId)||!f.sources?.includes("https://www.wikidata.org/wiki/"+f.wikidataId))continue;
  const fields=["director","cast","genres","rating","language"].filter(k=>base[id][k]===undefined&&f[k]!==undefined);
  if(!fields.length)continue;
  selected[id]={...Object.fromEntries(fields.map(k=>[k,f[k]])),wikidataId:f.wikidataId,wikidataFields:fields,sources:f.sources};
 }
 return selected;
}
export const wikidataSelectedR73=selectWikidataDetails(titleDetailsThroughR72,titleFactsR73);
export const titleDetailsThroughR73=fillMissingEpisodeFacts(titleDetailsThroughR72,[wikidataSelectedR73]);
import {seasonFactsR74} from './editorial-r74-season.js';
import {titleFactsR74} from './editorial-r74.js';
export function selectSeasonDetails(base,candidates){
 const selected={};
 for(const [id,f] of Object.entries(candidates)){
  const old=base[id];if(!old||!Number.isSafeInteger(old.imdbSeason)||old.imdbSeason!==f.seasonOrdinal||!/^Q[0-9]+$/.test(f.seasonWikidataId)||!f.sources.includes("https://www.wikidata.org/wiki/"+f.seasonWikidataId))continue;
  const fields=["director","cast","genres","rating"].filter(k=>old[k]===undefined&&f[k]!==undefined);
  if(fields.length)selected[id]={...Object.fromEntries(fields.map(k=>[k,f[k]])),seasonWikidataId:f.seasonWikidataId,seasonWikidataFields:fields,sources:f.sources};
 }
 return selected;
}
export const seasonSelectedR74=selectSeasonDetails(titleDetailsThroughR73,seasonFactsR74);
export const titleDetailsThroughR74=fillMissingEpisodeFacts(titleDetailsThroughR73,[seasonSelectedR74,titleFactsR74]);
import {episodeCreditFactsR75} from './editorial-r75-credits.js';
import {titleFactsR75} from './editorial-r75.js';
export function selectEpisodeCredits(base,candidates){
 const selected={};
 for(const [id,f] of Object.entries(candidates)){
  const old=base[id];if(!old||old.imdbSeason!==f.episodeCreditOrdinal||!/^Q[0-9]+$/.test(f.episodeCreditSeasonId))continue;
  if(!f.sources?.includes("https://www.wikidata.org/wiki/"+f.episodeCreditSeasonId))continue;
  const fields=["director","cast"].filter(k=>old[k]===undefined&&f[k]!==undefined&&f.episodeCreditEvidence?.[k]?.episodeIds?.length&&f.episodeCreditEvidence[k].episodeIds.every(q=>/^Q[0-9]+$/.test(q)&&f.sources.includes("https://www.wikidata.org/wiki/"+q)));
  if(!fields.length)continue;
  const evidence=Object.fromEntries(fields.map(k=>[k,f.episodeCreditEvidence[k]]));
  selected[id]={...Object.fromEntries(fields.map(k=>[k,f[k]])),episodeCreditSeasonId:f.episodeCreditSeasonId,episodeCreditEvidence:evidence,sources:[...new Set(["https://www.wikidata.org/wiki/"+f.episodeCreditSeasonId,...Object.values(evidence).flatMap(v=>v.episodeIds.map(q=>"https://www.wikidata.org/wiki/"+q))])]};
 }
 return selected;
}
export const episodeCreditsSelectedR75=selectEpisodeCredits(titleDetailsThroughR74,episodeCreditFactsR75);
export const titleDetailsThroughR75=fillMissingEpisodeFacts(titleDetailsThroughR74,[episodeCreditsSelectedR75,titleFactsR75]);
import {titleFactsR76} from './editorial-r76.js';
export const titleDetailsThroughR76=fillMissingEpisodeFacts(titleDetailsThroughR75,[titleFactsR76]);
import {titleFactsR77} from './editorial-r77.js';
export const titleDetailsThroughR77=fillMissingEpisodeFacts(titleDetailsThroughR76,[titleFactsR77]);
import {seasonFactsR78,trailerFactsR78} from './editorial-r78.js';
export function selectSeasonListingsR78(base,candidates){
 const selected={};
 for(const [id,f] of Object.entries(candidates)){
  const old=base[id];if(!old||old.imdbSeason!==f.ordinal||!f.sources?.includes(f.seasonListingUrl)||!/^https:\/\/www\.rottentomatoes\.com\/tv\/[a-z0-9_]+\/s[0-9]{2}\/cast-and-crew$/.test(f.seasonListingUrl))continue;
  const fields=["director","cast","genres","rating"].filter(k=>old[k]===undefined&&f[k]!==undefined);
  if(!fields.length)continue;
  selected[id]={...Object.fromEntries(fields.map(k=>[k,f[k]])),seasonListingEvidenceR78:{url:f.seasonListingUrl,fields},sources:f.sources};
 }
 return selected;
}
export const seasonSelectedR78=selectSeasonListingsR78(titleDetailsThroughR77,seasonFactsR78);
export const titleDetailsThroughR78=fillMissingEpisodeFacts(titleDetailsThroughR77,[seasonSelectedR78,trailerFactsR78]);
import {seasonFactsR79,trailerFactsR79} from './editorial-r79.js';
export const seasonSelectedR79=selectSeasonListingsR78(titleDetailsThroughR78,seasonFactsR79);
export const titleDetailsThroughR79=fillMissingEpisodeFacts(titleDetailsThroughR78,[seasonSelectedR79,trailerFactsR79]);
import {titleFactsR80} from './editorial-r80.js';
export const titleDetailsThroughR80=fillMissingEpisodeFacts(titleDetailsThroughR79,[titleFactsR80]);
import {filmFactsR81,seasonFactsR81} from './editorial-r81.js';
export const seasonSelectedR81=selectSeasonListingsR78(titleDetailsThroughR80,seasonFactsR81);
export const titleDetailsThroughR81=fillMissingEpisodeFacts(titleDetailsThroughR80,[seasonSelectedR81,filmFactsR81]);
import {titleFactsR82} from './editorial-r82.js';
export const titleDetailsThroughR82=fillMissingEpisodeFacts(titleDetailsThroughR81,[titleFactsR82]);
import {episodeDirectorCandidatesR83,seasonGenreFactsR83,trailerFactsR83,filmRatingFactsR83} from './editorial-r83.js';
export function selectEpisodeDirectorsR83(base,candidates){
 const selected={};
 const norm=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9]+/g," ").trim();
 for(const r of candidates){const old=base[r.id];if(!old||old.director!==undefined)continue;
 const eps=episodesFor(r.id);
 const matched=r.episodes.flatMap(x=>{const ep=eps.find(y=>norm(y.name)===norm(x.title));return ep?[{episodeId:ep.id,title:ep.name,director:x.director}]:[]});
 if(!matched.length)continue;
 selected[r.id]={director:[...new Set(matched.flatMap(x=>x.director.split(", ")))].join(", "),episodeDirectorListingR83:{url:r.source,episodes:matched},sources:[r.source]};
 }return selected;
}
export const episodeDirectorsSelectedR83=selectEpisodeDirectorsR83(titleDetailsThroughR82,episodeDirectorCandidatesR83);
export const seasonGenresSelectedR83=selectSeasonListingsR78(titleDetailsThroughR82,seasonGenreFactsR83);
export const titleDetailsThroughR83=fillMissingEpisodeFacts(titleDetailsThroughR82,[episodeDirectorsSelectedR83,seasonGenresSelectedR83,trailerFactsR83,filmRatingFactsR83]);
import {titleFactsR84} from './editorial-r84.js';
export const titleDetailsThroughR84=fillMissingEpisodeFacts(titleDetailsThroughR83,[titleFactsR84]);
import {titleFactsR85} from './editorial-r85.js';
export const titleDetailsThroughR85=fillMissingEpisodeFacts(titleDetailsThroughR84,[titleFactsR85]);
import {titleFactsR86} from './editorial-r86.js';
export const titleDetailsThroughR86=fillMissingEpisodeFacts(titleDetailsThroughR85,[titleFactsR86]);
import {titleFactsR87} from './editorial-r87.js';
export const titleDetailsThroughR87=fillMissingEpisodeFacts(titleDetailsThroughR86,[titleFactsR87]);
import {titleFactsR88} from './editorial-r88.js';
export const titleDetailsThroughR88=fillMissingEpisodeFacts(titleDetailsThroughR87,[titleFactsR88]);
import {titleFactsR89} from './editorial-r89.js';
export const titleDetailsThroughR89=fillMissingEpisodeFacts(titleDetailsThroughR88,[titleFactsR89]);
import {titleFactsR90} from './editorial-r90.js';
export const titleDetailsThroughR90=fillMissingEpisodeFacts(titleDetailsThroughR89,[titleFactsR90]);
import {titleFactsR91} from './editorial-r91.js';
export const titleDetailsThroughR91=fillMissingEpisodeFacts(titleDetailsThroughR90,[titleFactsR91]);
import {titleFactsR92} from './editorial-r92.js';
export const details=fillMissingEpisodeFacts(titleDetailsThroughR91,[titleFactsR92]);
export function seasonEvidence(id){
 const eps=episodesFor(id);if(!eps.length)return null;
 const known=eps.filter(e=>Number.isInteger(episodeFacts[e.id]?.runtime)&&episodeFacts[e.id].runtime>0);
 const first=eps.find(e=>e.number===1),fact=first&&episodeFacts[first.id];
 return {total:eps.length,known:known.length,minutes:known.reduce((n,e)=>n+episodeFacts[e.id].runtime,0),first:fact?.date?{id:first.id,date:fact.date,label:fact.dateLabel||"Source listing"}:null};
}

