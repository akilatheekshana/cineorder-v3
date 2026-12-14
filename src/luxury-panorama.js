// Original procedural atmosphere, not film footage, posters or franchise likenesses.
import {themeFor} from './cinematic-design.js';
export function panorama(id='default',variant='guide'){
 const t=themeFor(id), ink=id==='default'?'#82c4e5':t.ink;
 const w=1440,h=560; let seed=2166136261;for(const c of id+variant)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const k='pan-'+id.replace(/[^a-z0-9-]/gi,'')+'-'+variant;
 const n=x=>Math.round(x*10)/10;
 const sky=`${k}-sky`, glow=`${k}-glow`, moon=`${k}-moon`, land=`${k}-land`, ray=`${k}-ray`;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" focusable="false"><defs><linearGradient id="${sky}" x2="0" y2="1"><stop stop-color="#040a13"/><stop offset=".48" stop-color="#12334d"/><stop offset=".78" stop-color="${ink}"/><stop offset="1" stop-color="#07111b"/></linearGradient><radialGradient id="${glow}"><stop stop-color="#ffe0a1" stop-opacity=".9"/><stop offset=".25" stop-color="#cfac77" stop-opacity=".38"/><stop offset="1" stop-color="#e5ca95" stop-opacity="0"/></radialGradient><radialGradient id="${moon}" cx=".3" cy=".25" r=".78"><stop stop-color="${ink}"/><stop offset=".2" stop-color="#466780"/><stop offset=".65" stop-color="#102437"/><stop offset="1" stop-color="#06101c"/></radialGradient><linearGradient id="${land}" x2="0" y2="1"><stop stop-color="#223d51"/><stop offset="1" stop-color="#050c15"/></linearGradient><linearGradient id="${ray}"><stop stop-color="${ink}" stop-opacity="0"/><stop offset=".49" stop-color="${ink}" stop-opacity=".65"/><stop offset=".75" stop-color="#ffe1a1"/><stop offset="1" stop-color="#f2cc88" stop-opacity=".1"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${sky})"/><ellipse cx="1090" cy="375" rx="480" ry="235" fill="url(#${glow})"/>`;
 // Inherit only solid fill; opacity stays on each shape to preserve compositing.
 s+='<g fill="#e5efff">';for(let i=0;i<240;i++){const x=rand()*w,y=rand()*h*.67;s+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(.25+rand()*1.0)}" opacity="${n(.15+rand()*.6)}"/>`;}s+='</g>';
 const cx=1120,cy=132,r=128;
 s+=`<circle cx="${cx}" cy="${cy}" r="${r+5}" fill="none" stroke="#d6c28c" stroke-opacity=".09" stroke-width="8"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${moon})" stroke="#d9cba0" stroke-opacity=".65"/><path d="M${cx-r} ${cy} A${r} ${r} 0 0 1 ${cx} ${cy-r}" stroke="#ffe0a1" stroke-width="1.7" fill="none"/><circle cx="865" cy="102" r="15" fill="url(#${moon})" stroke="${ink}" stroke-opacity=".6"/>`;
 // Multi-scale ridgelines, with independent geometry and subtle illuminated valley accents.
 for(let j=0;j<6;j++){
  let y=300+j*47, d=`M0 ${h} L0 ${y}`;for(let x=0;x<=w;x+=12){const broad=Math.sin(x/105+j*1.4)*22+Math.sin(x/47+j*2)*9;d+=` L${x} ${n(y+broad-rand()*(8+j*3))}`;}d+=`L${w} ${h}Z`;
  const colors=['#38546a','#27455c','#1d354b','#122a3c','#0c1b2a','#060e18'];s+=`<path d="${d}" fill="${colors[j]}" opacity="${j===0?.65:.94}"/>`;
  if(j===1||j===2){s+='<g fill="#f5d58e">';for(let i=0;i<180;i++){const x=530+rand()*880,yy=y+18+rand()*35;s+=`<ellipse cx="${n(x)}" cy="${n(yy)}" rx="${n(.5+rand()*2.1)}" ry="${n(.35+rand()*.65)}" opacity="${n(rand()*.58)}"/>`;}s+='</g>';}
 }
 if(id==='avatar'||id==='jurassic'||id==='middle-earth'||id==='wizarding-world'){
  for(let j=0;j<12;j++){const x=800+j*59+rand()*22,top=240+rand()*210;const ww=25+rand()*35;s+=`<path d="M${n(x)} ${n(top)} q${n(ww/2)} -20 ${n(ww)} 0 l-${n(ww*.19)} 94 -${n(ww*.28)} 48 -${n(ww*.22)} -44Z" fill="#102c36" stroke="${ink}" stroke-opacity=".18"/>`;for(let a=0;a<5;a++)s+=`<circle cx="${n(x+rand()*ww)}" cy="${n(top+rand()*15)}" r="${n(3+rand()*11)}" fill="#153a42"/>`;}
 }
 const paths=['M400 445 C770 375 880 45 1240 180 S1440 115 1510 80','M480 370 C740 100 995 402 1450 205','M680 475 C950 370 1170 275 1510 335'];
 for(const d of paths)s+=`<path d="${d}" fill="none" stroke="url(#${ray})" stroke-width="14" opacity=".055"/><path d="${d}" fill="none" stroke="url(#${ray})" stroke-width="4" opacity=".24"/><path d="${d}" fill="none" stroke="url(#${ray})" stroke-width="1.35" opacity=".85"/>`;
 s+='</svg>';return `<div class="lux-panorama" aria-hidden="true">${s}</div>`;
}
