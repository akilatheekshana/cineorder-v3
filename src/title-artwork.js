import {atmosphere} from "./atmospheric-art.js";
// Deterministic decorative geometry, never an official poster or a depicted plot event.
// Stable IDs seed appearance only; no changes to catalogue identity or storage.
import {themeFor} from "./cinematic-design.js";
import {compositionFor} from "./world-compositions.js";
export function titleArtSeed(id){
 let h=2166136261;
 for(const c of String(id??"")){h=Math.imul(h^c.codePointAt(0),16777619);}
 return h>>>0;
}
export function titleArtwork(guideId,id,kind="",variant="poster"){
 const t=themeFor(guideId),p=compositionFor(guideId),h=titleArtSeed(id);
 const season=/season/i.test(kind),episode=/episode/i.test(kind);
 const x=35+h%170,y=48+(h>>>8)%128,angle=12+(h>>>16)%42,band=18+(h>>>24)%54;
 const landscape=p.layer==="ridge"||p.layer==="horizon"||p.layer==="waves";
 const path=landscape?`M0 245 Q${x} ${y} 240 245 M0 278 Q${240-x} ${y+60} 240 278`:`M0 ${y+100} L${x} ${y} L240 ${y+angle} M0 ${y+band+110} L${x+angle} ${y+band} L240 ${y+band+angle}`;
 const lines=Array.from({length:season?4:episode?3:2},(_,i)=>`M${22+i*16} ${310+i*7}H${218-i*16}`).join(" ");
 // Seed-coded geometry makes title variations stable even if editorial text changes.
 const ticks=Array.from({length:8},(_,i)=>`M${20+i*27} 20v${4+((h>>>(i*4))&15)}`).join(" ");
 const compact=variant==="card";
 return '<div class="world-art art-poster title-art'+(compact?' title-art-card':'')+'" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360" preserveAspectRatio="xMidYMid meet" focusable="false"><rect width="240" height="360" fill="'+t.base+'"/>'+atmosphere(id,240,360,t.ink,t.base,p.layer)+'<g class="legacy-motif"><circle cx="'+x+'" cy="'+y+'" r="'+(30+band)+'" fill="'+t.ink+'" opacity=".13"/><path d="'+path+'" fill="none" stroke="'+t.ink+'" stroke-width="'+(compact?6:12)+'" opacity=".19"/><path d="'+path+'" fill="none" stroke="'+t.ink+'" stroke-width="2.4" opacity=".8"/><path d="'+ticks+' '+lines+'" stroke="'+t.ink+'" fill="none" stroke-width="2" opacity=".55"/></g></svg></div>';
}
export function generatedTitleAssetRecords(titles,episodes){
 return [...titles.map(({g,e})=>({id:"title-art:"+e.id,recordId:e.id,guideId:g.id,kind:"title"})),...episodes.map(ep=>({id:"episode-art:"+ep.id,recordId:ep.id,parentId:ep.parentId,kind:"episode"}))].map(r=>({...r,source:"src/title-artwork.js",creator:"Project-generated geometry; ownership not certified",license:null,attribution:"Original decorative artwork, not official imagery",commercialClearance:false,status:"staging-fallback",review:"Owner rights and visual similarity review pending"}));
}
