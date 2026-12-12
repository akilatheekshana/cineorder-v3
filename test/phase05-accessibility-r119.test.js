import test from "node:test";
import assert from "node:assert/strict";
import {baseContrastAudit,basePalette,contrastRatio} from "../scripts/base-contrast-audit.js";
import {local,titles,renderRoute} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import css from "../src/foundation-css.js";
test("R119 actual CSS base colors meet applicable contrast thresholds in explicit and system themes",()=>{
 const r=baseContrastAudit(css);assert.equal(r.length,36);assert.deepEqual(basePalette(css,"light"),basePalette(css,"system-light"));
 for(const x of r)assert.ok(x.ratio>=x.minimum,JSON.stringify(x));
 assert.equal(contrastRatio("#000000","#ffffff"),21);
 console.log("R119 base contrast",JSON.stringify({pairs:r.length,minText:Math.min(...r.filter(x=>x.minimum===4.5).map(x=>x.ratio)),minControl:Math.min(...r.filter(x=>x.minimum===3).map(x=>x.ratio))}));
});
test("R119 all title, episode and guide routes retain IDs, focusable skip target and disabled pre-hydration tracking",()=>{
 const paths=["/","/universes","/watchlist","/data-vault","/search","/release-radar","/about.html","/watch-orders","/guides/star-wars/clone-wars",...local.flatMap(g=>["/guides/"+g.id+".html","/watch-orders/"+g.id]),...titles.map(({e})=>"/title/"+e.id),...episodes.map(e=>"/episode/"+e.id)];
 for(const path of paths){const r=renderRoute(path);assert.equal(r.status,200,path);assert.match(r.html,/<a class="skip" href="#main">/);assert.match(r.html,/<main id="main" class="wrap" tabindex="-1">/);
 for(const m of r.html.matchAll(/<(?:input|button)\b[^>]*\bdata-(?:watch|episode-watch|save)="[^"]+"[^>]*>/g))assert.match(m[0],/\bdisabled\b/,path+" "+m[0]);
 }
 assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
 assert.match(css,/\.watch\{min-height:44px/);assert.match(css,/@media\(max-width:380px\)/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/forced-colors:active/);
});
