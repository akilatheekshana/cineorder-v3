import catalogue from "./catalogue.js";
import {episodesFor,details,episodeFacts,cloneChronology} from "./editorial.js";
export const orderGuides=catalogue.filter(g=>!g.url);
const film=e=>/film/i.test(e.kind);
const row=e=>({id:e.id,label:e.title,kind:e.kind,year:e.year,href:"/title/"+e.id,runtime:!/season/i.test(e.kind)&&Number.isFinite(details[e.id]?.runtime)&&details[e.id].runtime>0?details[e.id].runtime:0,episodes:episodesFor(e.id).map(x=>x.id),classification:e.kind==="Alternate cut"?"Optional alternate cut":"Included in selected guide"});
const epRow=(ep,parent)=>({id:ep.id,label:parent.title+" · "+ep.label+(ep.name?" — "+ep.name:""),kind:"Episode",year:null,href:"/episode/"+ep.id,runtime:episodeFacts[ep.id]?.runtime||0,episodes:[],parent:ep.parentId,classification:"Included episode reference"});
export const orderModes=[["release","Release order"],["chronological","Story order"],["recommended","Recommended starting route"],["films","Films only"],["custom","Custom route"]];
export function orderRows(g,mode){
 const branch=g.routes?.find(r=>r.mode===mode);if(branch){const byId=new Map(g.entries.map(e=>[e.id,e]));return branch.ids.map(id=>row(byId.get(id)));}
 if(mode==="chronological")return g.chron.map(i=>row(g.entries[i]));
 if(mode==="recommended")return g.entries.filter(e=>e.kind!=="Alternate cut").map(row);
 if(mode==="films")return g.entries.filter(film).map(row);
 if(mode==="television"&&g.id==="percy-jackson")return g.entries.filter(e=>e.continuity==="tv").map(row);
 return g.entries.map(row);
}
export function customRows(g){return g.entries.flatMap(e=>[row(e),...episodesFor(e.id).map(ep=>epRow(ep,e))]);}
export function cloneOrderRows(g){const all=new Map(customRows(g).map(r=>[r.id,r]));return cloneChronology.map(e=>all.get(e.id));}
export const relationshipGroups=[
 {label:"DC screen continuities",note:"Separate guides; no single combined canon is asserted.",ids:["dc-extended-universe","dcu","dark-knight","the-batman"]},
 {label:"Planet of the Apes adaptations",note:"The classic and modern reboot continuities are separate.",ids:["planet-classic","planet-of-the-apes"]},
 {label:"Marvel-related screen guides",note:"Selected Fox and street-level guides; MCU guide remains external. Crossovers are not a unified timeline.",ids:["x-men","defenders","marvel"]},
 {label:"Alien and Predator",note:"The selected guides exclude their crossover films; no shared story order is asserted.",ids:["alien","predator"]}
];
export function runtimeSummary(rows){return {minutes:rows.reduce((n,r)=>n+(r.runtime||0),0),known:rows.filter(r=>r.runtime>0).length,total:rows.length};}
