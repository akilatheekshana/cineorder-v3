import test from "node:test";
import assert from "node:assert/strict";
import {local,titles,renderRoute} from "../src/site.js";
import {worldArt} from "../src/cinematic-art.js";
import css from "../src/foundation-css.js";
test("cinematic artwork is distinct for all local universes and decorative",()=>{const illustrations=local.map(g=>worldArt(g.id));assert.equal(new Set(illustrations).size,local.length);for(const a of illustrations){assert.match(a,/aria-hidden="true"/);assert.match(a,/<svg /);assert.doesNotMatch(a.replaceAll('http://www.w3.org/2000/svg',''),/<script|<image|https?:/i)}});
test("design preserves guide and title progress hooks",()=>{for(const g of local){const h=renderRoute("/guides/"+g.id+".html",{order:"chronological"}).html;assert.ok(h.includes('data-save="'+g.id+'"'));assert.ok(h.includes('data-order-guide="'+g.id+'"'));assert.ok(h.includes('data-order="chronological" aria-current="page"'));assert.match(h,/class="hero guide universe-hero"/);for(const e of g.entries)assert.ok(h.includes('data-watch="'+e.id+'"'))}for(const {e} of titles){const h=renderRoute("/title/"+e.id).html;assert.ok(h.includes('data-watch="'+e.id+'"'));assert.match(h,/not an official poster/)}});
test("shared design preserves controls, staging note and responsive CSS",()=>{const h=renderRoute("/").html;assert.match(h,/home-hero/);assert.ok(h.includes("Cineorder.Top"));assert.match(h,/id="theme"/);assert.match(h,/name="robots" content="noindex,nofollow"/);const v=renderRoute("/data-vault").html;for(const id of ["export-progress","merge-progress","replace-progress","restore-progress","reset-progress"])assert.ok(v.includes('id="'+id+'"'));assert.match(css,/prefers-reduced-motion/);assert.match(css,/max-width:550px/);assert.match(css,/data-mode=light/)});

test("interactive control borders meet 3:1 against both theme surfaces",()=>{
 const luminance=hex=>{let h=hex.slice(1);if(h.length===3)h=h.split("").map(c=>c+c).join("");return h.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0)};
 const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
 const values=key=>[...css.matchAll(new RegExp("--"+key+":(#[a-fA-F0-9]{6}|#[a-fA-F0-9]{3})(?=[; }])","g"))].map(m=>m[1]);
 const controls=values("control-line");
 assert.equal(controls.length,3);
 assert.equal(controls[1],controls[2]);
 for(const key of ["bg","panel","hero"]){
  const backgrounds=values(key).slice(-3);
  assert.equal(backgrounds.length,3);
  for(let i=0;i<3;i++)assert.ok(ratio(controls[i],backgrounds[i])>=3,key+" "+i);
 }
 assert.ok(css.includes(".search input,.orders a,button:not(:disabled){border-color:var(--control-line)}"));
 assert.ok(css.includes(".search input::placeholder{color:var(--muted);opacity:1}"));
 assert.ok(css.includes(".entry h3 a,.results a{text-decoration-color:currentColor}"));
});
