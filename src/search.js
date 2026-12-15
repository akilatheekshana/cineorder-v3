import {buildFacetIndex} from "./catalogue-index.js";
import catalogue from "./catalogue.js";
import { episodes, details, episodeFacts } from "./editorial.js";
const norm=v=>String(v??"").normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const words=v=>norm(v).split(" ").filter(Boolean);
const aliases={"star-wars-1":["Star Wars Episode IV","Star Wars Episode 4"],"star-wars-2":["Star Wars Episode V","Star Wars Episode 5"],"star-wars-3":["Star Wars Episode VI","Star Wars Episode 6"],"star-wars-4":["Star Wars Episode I","Star Wars Episode 1"],"star-wars-5":["Star Wars Episode II","Star Wars Episode 2"],"star-wars-6":["Star Wars Episode III","Star Wars Episode 3"],"wizarding-world-1":["Harry Potter and the Sorcerer's Stone"],"dc-extended-universe-1":["Superman Man of Steel"]};
const guideAliases={"dc-extended-universe":["DCEU"],"wizarding-world":["Harry Potter"],"middle-earth":["LOTR","Lord of the Rings"],"star-wars":["SW"],"fast-and-furious":["Fast and Furious"]};
const groupType=kind=>kind.toLowerCase().includes("season")?"season":kind.toLowerCase().includes("film")?"film":kind==="Short"?"short":"alternate";
const guideHref=g=>g.url||"/guides/"+g.id+".html";
const parent=new Map(catalogue.filter(g=>!g.url).flatMap(g=>g.entries.map(e=>[e.id,{g,e}])));
const make=r=>({...r,primary:[r.label,...(r.aliases||[])].map(norm),tokens:[...new Set(words([r.label,...(r.aliases||[]),r.meta,...(r.cast||[]),r.director||"",...(r.genres||[]),...(r.extra||[])].join(" ")))].sort(),titleTokens:[...new Set(words([r.label,...(r.aliases||[])].join(" ")))]});
const knownRuntime=v=>Number.isInteger(v)&&v>0&&v<=1440?v:undefined;
export const runtimeBands=Object.freeze([["under60","Under 60 min"],["60to90","60–90 min"],["91to120","91–120 min"],["121to180","121–180 min"],["over180","Over 180 min"],["unknown","Runtime not populated"]]);
function runtimeMatch(row,band){
 if(!band)return true; if(!["film","episode","short","alternate"].includes(row.type))return false;const n=row.runtime;
 if(band==="unknown")return n===undefined;if(n===undefined)return false;
 return band==="under60"?n<60:band==="60to90"?n>=60&&n<=90:band==="91to120"?n>=91&&n<=120:band==="121to180"?n>=121&&n<=180:band==="over180"&&n>180;
}
const index=[
 ...catalogue.map(g=>make({id:g.id,label:g.name,meta:g.url?"External guide":"Universe",href:guideHref(g),type:"universe",universe:g.id,aliases:guideAliases[g.id]})),
 ...[...parent.values()].map(({g,e})=>{const d=details[e.id]||{};return make({id:e.id,label:e.title,meta:g.name+" · "+e.year+" · "+e.kind,href:"/title/"+e.id,type:groupType(e.kind),universe:g.id,year:e.year,runtime:groupType(e.kind)==="season"?undefined:knownRuntime(d.runtime),aliases:aliases[e.id],cast:d.cast,director:d.director,genres:d.genres,language:d.language,extra:[...guideAliases[g.id]||[]]});}),
 ...episodes.map(ep=>{const {g,e}=parent.get(ep.parentId);return make({id:ep.id,label:ep.name||ep.label,meta:e.title+" · Season "+ep.season+" · "+ep.label+" · "+g.name,href:"/episode/"+ep.id,type:"episode",universe:g.id,season:ep.season,episode:ep.number,runtime:knownRuntime(episodeFacts[ep.id]?.runtime),extra:[e.title,g.name,"S"+ep.season+"E"+ep.number,"S"+String(ep.season).padStart(2,"0")+"E"+String(ep.number).padStart(2,"0"),"Season "+ep.season+" Episode "+ep.number]});})
];
// A record-owned discovery link reuses the same exact search facet rules.
const searchById=new Map(index.map(r=>[r.id,r]));
export function recordDiscoveryFilters(id){
 const row=searchById.get(id);if(!row||row.type==='universe')return [];
 const filters=[];
 if(Number.isInteger(row.year))filters.push({href:'/search?year='+row.year,label:'Catalogue entries from '+row.year});
 const band=runtimeBands.find(([key])=>key!=='unknown'&&runtimeMatch(row,key));
 if(band)filters.push({href:'/search?type='+row.type+'&runtime='+band[0],label:'Similar listed runtime ('+band[1]+')'});
 return filters;
}
const searchCandidates=buildFacetIndex(index,{type:r=>[r.type],year:r=>r.year===undefined?[]:[r.year],universe:r=>[r.universe],genre:r=>r.genres||[],language:r=>r.language?[r.language]:[],runtime:r=>runtimeBands.filter(([id])=>runtimeMatch(r,id)).map(([id])=>id),season:r=>r.season===undefined?[]:[r.season],episode:r=>r.episode===undefined?[]:[r.episode]});
// Diagnostic only: counts candidate rows before applying all filters and ranking.
export function searchCandidateCount(input={}){return searchCandidates(normalizeFilters(input)).length;}
export const searchOptions={types:[["universe","Universe"],["film","Film / animated film"],["season","TV / animated season"],["episode","Episode"],["short","Short"],["alternate","Alternate cut"]],years:[...new Set(index.map(r=>r.year).filter(Boolean))].sort((a,b)=>b-a),universes:catalogue.map(g=>[g.id,g.name]),genres:[...new Set(index.flatMap(r=>r.genres||[]))].sort(),languages:[...new Set(index.map(r=>r.language).filter(Boolean))].sort(),runtime:runtimeBands,seasons:[...new Set(episodes.map(e=>e.season))].sort((a,b)=>a-b),episodeNumbers:[...new Set(episodes.map(e=>e.number))].sort((a,b)=>a-b)};
export function normalizeFilters(input={}){
 const pick=(v,choices)=>choices.some(x=>String(x)===String(v))?String(v):"";
 return {type:pick(input.type,searchOptions.types.map(x=>x[0])),year:pick(input.year,searchOptions.years),universe:pick(input.universe,searchOptions.universes.map(x=>x[0])),genre:pick(input.genre,searchOptions.genres),language:pick(input.language,searchOptions.languages),runtime:pick(input.runtime,runtimeBands.map(x=>x[0])),season:pick(input.season,searchOptions.seasons),episode:pick(input.episode,searchOptions.episodeNumbers)};
}
// Catalogue tokens are sorted at startup; find the first token at or after the term.
export function tokenMatch(tokens,term){
 let lo=0,hi=tokens.length;while(lo<hi){const mid=lo+Math.floor((hi-lo)/2);if(tokens[mid]<term)lo=mid+1;else hi=mid;}
 const word=tokens[lo];return word!==undefined&&(word===term||(term.length>=3&&word.startsWith(term)));
}
// Bounded one-character edit, including adjacent transposition. No quadratic edit-distance matrix.
export function near(a,b){
 if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){let first=-1,second=-1;for(let i=0;i<a.length;i++)if(a[i]!==b[i]){if(first<0)first=i;else if(second<0)second=i;else return false;}return first>=0&&(second<0||(second===first+1&&a[first]===b[second]&&a[second]===b[first]));}
 const [short,long]=a.length<b.length?[a,b]:[b,a];let i=0;while(i<short.length&&short[i]===long[i])i++;for(;i<short.length;i++)if(short[i]!==long[i+1])return false;return true;
}
// Bound by Unicode code points so URI encoding never receives a truncated surrogate.
export function searchQuery(value){return Array.from(String(value??"").slice(0,240).toWellFormed()).slice(0,120).join("");}
export function searchCatalogue(query="",input={}){
 const q=norm(searchQuery(query)),terms=[...new Set(words(q))].slice(0,12),filters=normalizeFilters(input);
 if(String(query??"").trim()&&!q)return [];
 const eligible=searchCandidates(filters).filter(r=>(!filters.type||r.type===filters.type)&&(!filters.year||String(r.year)===filters.year)&&(!filters.universe||r.universe===filters.universe)&&(!filters.genre||(r.genres||[]).includes(filters.genre))&&(!filters.language||r.language===filters.language)&&runtimeMatch(r,filters.runtime)&&(!filters.season||String(r.season)===filters.season)&&(!filters.episode||String(r.episode)===filters.episode));
 const hits=[];
 for(const r of eligible){
  let rank=0,fuzzy=false;
  if(!q)rank=1;
  else if(r.primary.includes(q))rank=1200;
  else if(r.primary.some(x=>x.startsWith(q)))rank=1000;
  else if(r.primary.some(x=>x.includes(q)))rank=800;
  else{
   let edits=0,matched=true,titleMatches=0;
   for(const t of terms){if(r.titleTokens.includes(t))titleMatches++;if(tokenMatch(r.tokens,t))continue;if(edits===0&&r.titleTokens.some(w=>near(t,w))){edits++;continue;}matched=false;break;}
   if(matched){fuzzy=edits>0;rank=(fuzzy?100:400)+titleMatches*10;}
  }
  if(rank)hits.push({id:r.id,label:r.label,meta:r.meta,href:r.href,type:r.type,year:r.year,universe:r.universe,runtime:r.runtime,season:r.season,episode:r.episode,rank,fuzzy});
 }
 return hits.sort((a,b)=>b.rank-a.rank||a.label.localeCompare(b.label)||a.id.localeCompare(b.id));
}
