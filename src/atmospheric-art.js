// Original procedural decorative artwork for isolated redesign review; no official imagery.
// Existing universe and title IDs seed appearance, never change identity.
export function atmosphere(id,w,h,ink,base,layer='horizon'){
 let n=2166136261;for(const c of String(id)) n=Math.imul(n^c.codePointAt(0),16777619)>>>0;
 const rand=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
 const f=v=>Math.round(v*10)/10;
 const planetX=w*(.58+rand()*.25),planetY=h*(.24+rand()*.16),r=h*(.15+rand()*.14);
 let s=`<g class="atmospheric-scene"><rect width="${w}" height="${h}" fill="#080e18"/><rect width="${w}" height="${h}" fill="${base}" opacity=".66"/>`;
 // Only fill is inherited; keep each shape's opacity and drawing order.
 s+=`<g fill="${ink}">`;for(let i=0;i<8;i++){const t=i/8;s+=`<ellipse cx="${f(planetX)}" cy="${f(planetY)}" rx="${f(r*(3.7-t*2.3))}" ry="${f(r*(2.9-t*1.6))}" opacity=".023"/>`;}s+='</g>';
 s+='<g fill="#f4f5f8">';for(let i=0;i<(w===240?18:32);i++){s+=`<circle cx="${f(rand()*w)}" cy="${f(rand()*h*.72)}" r="${f(.2+rand()*.8)}" opacity="${f(.18+rand()*.52)}"/>`;}s+='</g>';
 const city=/city|grid|urban|frame|tower|skyline/i.test(layer)||/wick|batman|defenders|bond|mission|fast-and|matrix/i.test(id);
 const sea=/wave|water|tidal/i.test(layer)||/avatar|pirates|monsterverse|pacific/i.test(id);
 const space=/orbit|ring/i.test(layer)||/star-wars|default|alien|dune|transformers|dcu|marvel/i.test(id);
 if(space){s+=`<circle cx="${f(planetX)}" cy="${f(planetY)}" r="${f(r)}" fill="${ink}" opacity=".62"/><circle cx="${f(planetX-r*.16)}" cy="${f(planetY+r*.13)}" r="${f(r*.97)}" fill="#0d1626" opacity=".94"/><ellipse cx="${f(planetX)}" cy="${f(planetY)}" rx="${f(r*1.7)}" ry="${f(r*.52)}" transform="rotate(-22 ${f(planetX)} ${f(planetY)})" fill="none" stroke="${ink}" stroke-opacity=".28" stroke-width=".8"/>`;}
 else{s+=`<circle cx="${f(planetX)}" cy="${f(planetY)}" r="${f(r*.49)}" fill="${ink}" opacity=".56"/>`;}
 for(let k=0;k<4;k++){const y=h*(.52+k*.11);let d=`M0 ${f(y)}`;for(let x=0;x<=w;x+=w/12)d+=` L${f(x)} ${f(y-rand()*h*(sea?.07:.21))}`;d+=` L${w} ${h} H0Z`;s+=`<path d="${d}" fill="${k%2?base:'#080e18'}" opacity="${[.65,.77,.88,.96][k]}"/>`;}
 if(city){for(let x=0;x<w;x+=w/20){const height=h*(.08+rand()*.28),ww=w/23;const y=h*.91-height;s+=`<rect x="${f(x)}" y="${f(y)}" width="${f(ww)}" height="${f(height+h*.09)}" fill="#090e18" stroke="${ink}" stroke-opacity=".16"/>`;for(let j=0;j<4;j++)if(rand()>.4)s+=`<rect x="${f(x+ww*.28)}" y="${f(y+height*(j+1)/5)}" width="${f(ww*.18)}" height="1.2" fill="${ink}" opacity=".45"/>`;}}
 else if(sea){for(let i=0;i<10;i++){let y=h*(.64+i*.036);s+=`<path d="M${f(w*.07)} ${f(y)} Q${f(w*.45)} ${f(y-h*.03)} ${f(w*.92)} ${f(y)}" fill="none" stroke="${ink}" stroke-width="${f(.4+i*.08)}" opacity=".17"/>`;}}
 else{s+=`<g fill="${ink}">`;for(let i=0;i<14;i++){const x=rand()*w,y=h*(.72+rand()*.23);s+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(.3+rand()*.65)}" opacity=".5"/>`;}s+='</g>';}
 return s+'</g>';
}
