// Measure base CSS variables; gradient and interaction-state contrast needs browser review.
export function luminance(hex){
 if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error("Expected six-digit hex: "+hex);
 const v=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return .2126*v[0]+.7152*v[1]+.0722*v[2];
}
export function contrastRatio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
export function basePalette(css,mode){
 const roots=[...css.matchAll(/:root\s*\{([^{}]*)\}/g)].map(m=>m[1]);
 const selector=mode==="light"?/html\[data-mode=light\]\s*\{([^{}]*)\}/g:mode==="system-light"?/html:not\(\[data-mode\]\)\s*\{([^{}]*)\}/g:null;
 const declarations=roots.concat(selector?[...css.matchAll(selector)].map(m=>m[1]):[]).join(";");
 return Object.fromEntries([...declarations.matchAll(/--(bg|panel|hero|text|muted|accent|control-line):\s*(#[0-9a-f]{6}|#[0-9a-f]{3})(?=\s*[;}]|\s*$)/gi)].map(m=>[m[1],m[2].length===4?"#"+[...m[2].slice(1)].map(c=>c+c).join(""):m[2]]));
}
export function baseContrastAudit(css){
 return ["dark","light","system-light"].flatMap(mode=>{const p=basePalette(css,mode);return ["bg","panel","hero"].flatMap(bg=>["text","muted","accent","control-line"].map(fg=>({mode,bg,fg,ratio:contrastRatio(p[fg],p[bg]),minimum:fg==="control-line"?3:4.5})));});
}
