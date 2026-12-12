// R122: review-only, no active brand change or clearance.
import catalogue from "./catalogue.js";
import {themeFor} from "./cinematic-design.js";
import {sceneGeometry,compositionFor} from "./world-compositions.js";
export const brandPalette=Object.freeze({black:"#10151F",gold:"#F2CC88",white:"#F4F5F8",silver:"#B3BDCD"});
export const brandConcepts=Object.freeze([
 Object.freeze({id:"sequence",name:"Sequence",description:"Three stepped frames represent a journey through ordered stories.",geometry:'<path d="M12 38V17H29 M25 47V26H42 M38 55V35H53" fill="none" stroke="#F2CC88" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="53" cy="35" r="3" fill="#F4F5F8"/>'}),
 Object.freeze({id:"frame-path",name:"Frame Path",description:"An open cinematic frame surrounds connected viewing positions.",geometry:'<path d="M23 13H13V51H23 M41 13H51V51H41" fill="none" stroke="#F2CC88" stroke-width="4.5" stroke-linecap="round"/><path d="M23 39L32 24L41 39" fill="none" stroke="#F4F5F8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="24" r="3" fill="#F2CC88"/>'}),
 Object.freeze({id:"orbit-route",name:"Orbit Route",description:"An offset ring and connected nodes suggest exploration of separate worlds.",geometry:'<path d="M49 17A22 22 0 1 0 51 43" fill="none" stroke="#F2CC88" stroke-width="4.5" stroke-linecap="round"/><path d="M20 42L33 20L47 32" fill="none" stroke="#F4F5F8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="47" cy="32" r="4" fill="#F2CC88"/>'})
]);
export const recommendedConcept="sequence";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const start=(w,h,label)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'" focusable="false">';
const mark=c=>'<rect width="64" height="64" rx="13" fill="'+brandPalette.black+'"/>'+c.geometry;
export function logoProposal(id,variant="logo"){
 const c=brandConcepts.find(c=>c.id===id);if(!c||!["logo","favicon"].includes(variant))return null;
 if(variant==="favicon")return start(64,64,c.name+" candidate favicon")+mark(c)+"</svg>";
 return start(720,192,c.name+" candidate Cineorder.Top logo")+'<rect width="720" height="192" rx="18" fill="'+brandPalette.black+'"/><g transform="translate(36 32) scale(2)">'+mark(c)+'</g><text x="190" y="91" fill="'+brandPalette.white+'" font-family="system-ui,sans-serif" font-size="48" font-weight="700">Cineorder<tspan fill="'+brandPalette.gold+'">.Top</tspan></text><text x="192" y="129" fill="'+brandPalette.silver+'" font-family="system-ui,sans-serif" font-size="18">EVERY UNIVERSE. ONE CINEMATIC JOURNEY.</text></svg>';
}
const guides=new Map(catalogue.map(g=>[g.id,g]));
const titles=new Map(catalogue.filter(g=>!g.url).flatMap(g=>g.entries.map(e=>[e.id,{g,e}])));
export function socialRecord(kind,id){
 if(kind==="home"&&id==="cineorder")return {kind,id,guide:"default",label:"Every universe. One cinematic journey.",context:"Cinematic discovery"};
 if(kind==="universe"){const g=guides.get(id);return g?{kind,id,guide:g.id,label:g.name,context:g.url?"External guide reference":"Watch-order guide"}:null;}
 if(kind==="title"){const t=titles.get(id);return t?{kind,id,guide:t.g.id,label:t.e.title,context:t.g.name+" · Watch-order reference"}:null;}
 return null;
}
export function wrapCardLabel(value,limit=24,maxLines=4){
 const words=String(value??"").trim().split(/\s+/u).flatMap(w=>{const a=Array.from(w),out=[];for(let i=0;i<a.length;i+=limit)out.push(a.slice(i,i+limit).join(""));return out;});
 const lines=[];let line="";
 for(const word of words){const next=line?line+" "+word:word;if(Array.from(next).length>limit){if(line)lines.push(line);line=word;}else line=next;}
 if(line)lines.push(line);
 if(lines.length<=maxLines)return lines;
 const visible=lines.slice(0,maxLines);visible[maxLines-1]=Array.from(visible[maxLines-1]).slice(0,limit-1).join("")+"…";return visible;
}
// Derived small-icon variants: keep silhouettes, remove tiny nodes and increase stroke weight.
const smallGeometry=Object.freeze({
 sequence:'<path d="M12 36V15H30 M25 46V25H43 M38 56V35H54" fill="none" stroke="#F2CC88" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
 "frame-path":'<path d="M23 13H13V51H23 M41 13H51V51H41" fill="none" stroke="#F2CC88" stroke-width="6" stroke-linecap="round"/><path d="M23 40L32 23L41 40" fill="none" stroke="#F4F5F8" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
 "orbit-route":'<path d="M49 17A22 22 0 1 0 51 43" fill="none" stroke="#F2CC88" stroke-width="6" stroke-linecap="round"/><path d="M20 42L33 20L47 32" fill="none" stroke="#F4F5F8" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>'
});
export function faviconSizeProposal(id,size){
 const c=brandConcepts.find(c=>c.id===id);if(!c||![16,32,64].includes(size))return null;
 const geometry=size===16?smallGeometry[id]:c.geometry;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 64 64" role="img" aria-label="'+esc(c.name+" "+size+"px candidate favicon")+'" focusable="false"><rect width="64" height="64" rx="13" fill="'+brandPalette.black+'"/>'+geometry+'</svg>';
}
export function sharingTextLayout(label,context){
 const lines=wrapCardLabel(label),contexts=wrapCardLabel(context,32,2);
 const longest=Math.max(1,...lines.map(l=>Array.from(l).length));
 return {lines,contexts,titleSize:Math.min(46,Math.floor(660/longest)),titleStep:52,contextSize:Math.min(23,Math.floor(660/Math.max(1,...contexts.map(l=>Array.from(l).length))))};
}
export function sharingArtwork(kind,id){
 const r=socialRecord(kind,id);if(!r)return null;
 const t=themeFor(r.guide),p=compositionFor(r.guide),c=brandConcepts[0];
 const {lines,contexts,titleSize,titleStep,contextSize}=sharingTextLayout(r.label,r.context);
 let h=2166136261;for(const ch of kind+":"+id)h=Math.imul(h^ch.codePointAt(0),16777619);h>>>=0;
 const cx=Math.round(p.x*3.6),cy=Math.round(p.y*2.26);
 const ticks=Array.from({length:8},(_,i)=>'<path d="M'+(24+i*44)+' 18v'+(4+((h>>>(i*4))&15))+'" stroke="'+t.ink+'" opacity=".6"/>').join("");
 const text=(v,x,y,size,fill,weight="400")=>'<text x="'+x+'" y="'+y+'" font-family="system-ui,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'">'+esc(v)+'</text>';
 return start(1200,630,r.label+" — Cineorder.Top sharing artwork proposal")+
 '<rect width="1200" height="630" fill="'+brandPalette.black+'"/><rect x="790" y="48" width="362" height="534" rx="22" fill="'+t.base+'"/><svg x="790" y="48" width="362" height="534" viewBox="0 0 360 226" preserveAspectRatio="xMidYMid meet" overflow="hidden" aria-hidden="true"><circle cx="'+cx+'" cy="'+cy+'" r="'+(34+p.spacing/2)+'" fill="'+t.ink+'" opacity=".13"/><path d="'+sceneGeometry(r.guide)+'" fill="none" stroke="'+t.ink+'" stroke-width="16" opacity=".12"/><path d="'+sceneGeometry(r.guide)+'" fill="none" stroke="'+t.ink+'" stroke-width="2.5" opacity=".8"/>'+ticks+'</svg>'+
 '<g transform="translate(60 48) scale(.8)">'+mark(c)+'</g>'+text("Cineorder.Top",124,82,30,brandPalette.white,"700")+text("WATCH ORDER  /  DISCOVERY",60,151,22,brandPalette.gold,"600")+
 lines.map((line,i)=>text(line,60,222+i*titleStep,titleSize,brandPalette.white,"700")).join("")+
 contexts.map((line,i)=>text(line,60,444+i*30,contextSize,brandPalette.silver)).join("")+
 '<path d="M60 526H742" stroke="'+brandPalette.silver+'" opacity=".35"/>'+text("DESIGN PROPOSAL · NOT OFFICIAL ARTWORK",60,566,19,brandPalette.gold,"600")+"</svg>";
}
export function brandReviewRecords(){
 const base={source:"src/brand-review.js",status:"review-only",ownerApproved:false,commercialClearance:false,license:null,review:"Ownership, similarity, typography rendering and commercial rights pending"};
 return [...brandConcepts.flatMap(c=>["logo","favicon"].map(kind=>({id:"brand:"+kind+":"+c.id,kind,concept:c.id}))),{id:"share:home:cineorder",kind:"social",recordKind:"home",recordId:"cineorder"},...Array.from(guides.keys(),id=>({id:"share:universe:"+id,kind:"social",recordKind:"universe",recordId:id})),...Array.from(titles.keys(),id=>({id:"share:title:"+id,kind:"social",recordKind:"title",recordId:id}))].map(r=>({...r,...base}));
}
export function brandReviewSvg(path){
 const f=/^\/brand-review\/favicon\/([a-z0-9-]+)-(16|32|64)\.svg$/.exec(path);
 if(f)return faviconSizeProposal(f[1],Number(f[2]));
 const m=/^\/brand-review\/(logo|favicon)\/([a-z0-9-]+)\.svg$/.exec(path);
 if(m)return logoProposal(m[2],m[1]);
 const a=/^\/brand-review\/social\/(home|universe|title)\/([a-z0-9-]+)\.svg$/.exec(path);
 return a?sharingArtwork(a[1],a[2]):null;
}
