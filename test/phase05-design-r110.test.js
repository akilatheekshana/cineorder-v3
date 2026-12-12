import test from "node:test";
import assert from "node:assert/strict";
import {cinematicFamilies,universeThemes,themeFor,cinematicThemeCSS,catalogueView,designTokens} from "../src/cinematic-design.js";
import {worldArtIds} from "../src/cinematic-art.js";
import {renderRoute,local,titles} from "../src/site.js";
import css from "../src/foundation-css.js";
import worker from "../src/worker.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R110 centralized cinematic theme engine covers all worlds and uses distinct composition families",()=>{
 assert.deepEqual(Object.keys(universeThemes).sort(),[...worldArtIds].sort());
 assert.equal(Object.keys(cinematicFamilies).length,7);
 assert.equal(new Set(Object.values(cinematicFamilies).map(x=>x.composition)).size,7);
 assert.ok(local.every(g=>Object.hasOwn(universeThemes,g.id)));assert.equal(themeFor("missing"),universeThemes.default);
 for(const id of worldArtIds){assert.ok(css.includes('[data-universe="'+id+'"]'));assert.ok(cinematicFamilies[themeFor(id).family]);}
 assert.ok(css.includes(cinematicThemeCSS()));assert.doesNotMatch(css,/@import\b|@font-face\b|url\s*\(/i);assert.equal(designTokens.minimumControl,44);
 assert.match(css,/prefers-reduced-motion/);assert.match(css,/focus-visible/);
});
test("R110 catalogue supports accessible server-rendered grid/list without changing tracking or catalogue IDs",async()=>{
 const grid=renderRoute("/universes",{mode:"grid"}),list=renderRoute("/universes",{mode:"list"});
 assert.equal(grid.status,200);assert.equal(list.status,200);
 assert.match(grid.html,/href="\/universes\?mode=grid" aria-current="page"/);assert.match(list.html,/href="\/universes\?mode=list" aria-current="page"/);assert.match(list.html,/class="grid catalogue-list"/);assert.equal(catalogueView("invalid"),"grid");
 for(const g of local){assert.ok(grid.html.includes('data-guide-summary="'+g.id+'"'));assert.ok(list.html.includes('data-guide-summary="'+g.id+'"'));}
 const p=await worker.fetch(new Request("https://staging.invalid/universes?mode=list"));assert.equal(p.status,200);assert.match(await p.text(),/grid catalogue-list/);
 assert.equal(titles.length,328);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
