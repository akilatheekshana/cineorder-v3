import test from "node:test";
import assert from "node:assert/strict";
import {local,titles,renderRoute} from "../src/site.js";
import {worldArt} from "../src/cinematic-art.js";
import css from "../src/foundation-css.js";
import {basePalette,contrastRatio} from "../scripts/base-contrast-audit.js";
test("cinematic artwork is distinct for all local universes and decorative",()=>{const illustrations=local.map(g=>worldArt(g.id));assert.equal(new Set(illustrations).size,local.length);for(const a of illustrations){assert.match(a,/aria-hidden="true"/);assert.match(a,/<svg /);assert.doesNotMatch(a.replaceAll('http://www.w3.org/2000/svg',''),/<script|<image|https?:/i)}});
test("design preserves guide and title progress hooks",()=>{for(const g of local){const h=renderRoute("/guides/"+g.id+".html",{order:"chronological"}).html;assert.ok(h.includes('data-save="'+g.id+'"'));assert.ok(h.includes('data-order-guide="'+g.id+'"'));assert.ok(h.includes('data-order="chronological" aria-current="page"'));assert.match(h,/class="hero guide universe-hero"/);for(const e of g.entries)assert.ok(h.includes('data-watch="'+e.id+'"'))}for(const {e} of titles){const h=renderRoute("/title/"+e.id).html;assert.ok(h.includes('data-watch="'+e.id+'"'));assert.match(h,/not an official poster/)}});
test("shared design preserves controls, staging note and responsive CSS",()=>{const h=renderRoute("/").html;assert.match(h,/home-hero/);assert.ok(h.includes("Cineorder.Top"));assert.match(h,/id="theme"/);assert.match(h,/name="robots" content="noindex,nofollow"/);const v=renderRoute("/data-vault").html;for(const id of ["export-progress","merge-progress","replace-progress","restore-progress","reset-progress"])assert.ok(v.includes('id="'+id+'"'));assert.match(css,/prefers-reduced-motion/);assert.match(css,/max-width:550px/);assert.match(css,/data-mode=light/)});

test("interactive control borders meet 3:1 against both theme surfaces",()=>{
 const palettes=["dark","light","system-light"].map(mode=>basePalette(css,mode));
 assert.equal(palettes[1]["control-line"],palettes[2]["control-line"]);
 for(const [i,p] of palettes.entries())for(const key of ["bg","panel","hero"])assert.ok(contrastRatio(p["control-line"],p[key])>=3,key+" "+i);
 const scene=css.match(/\[data-lux-panoramic\]\{([^{}]*--control-line:[^{}]*)\}/);
 assert.ok(scene,"Panoramic control palette must be tested");
 const tokens=Object.fromEntries([...scene[1].matchAll(/--(panel|hero|control-line):\s*(#[0-9a-f]{6})(?=[;}\s]|$)/gi)].map(m=>[m[1],m[2]]));
 for(const key of ["panel","hero"])assert.ok(contrastRatio(tokens["control-line"],tokens[key])>=3,"panoramic "+key);
 assert.ok(css.includes(".search input,.orders a,button:not(:disabled){border-color:var(--control-line)}"));
 assert.ok(css.includes(".search input::placeholder{color:var(--muted);opacity:1}"));
 assert.ok(css.includes(".entry h3 a,.results a{text-decoration-color:currentColor}"));
});
