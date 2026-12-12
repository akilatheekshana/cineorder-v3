import test from "node:test";
import assert from "node:assert/strict";
import {titleArtSeed,titleArtwork,generatedTitleAssetRecords} from "../src/title-artwork.js";
import {titles,local,renderRoute} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import {assetInventory} from "../src/asset-rights.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import css from "../src/foundation-css.js";
test("R112 deterministic title and episode artwork is distinct, accessible and has no external media",()=>{
 const rows=generatedTitleAssetRecords(titles,episodes);
 assert.equal(rows.length,1238);assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);assert.ok(rows.every(r=>r.commercialClearance===false&&r.status==="staging-fallback"));
 const byParent=new Map(titles.map(({g,e})=>[e.id,g.id]));
 const art=[...titles.map(({g,e})=>titleArtwork(g.id,e.id,e.kind)),...episodes.map(e=>titleArtwork(byParent.get(e.parentId),e.id,"episode"))];
 assert.equal(new Set(art).size,art.length);
 for(const h of art){assert.match(h,/viewBox="0 0 240 360"/);assert.match(h,/aria-hidden="true"/);assert.match(h,/focusable="false"/);assert.doesNotMatch(h,/<(?:image|use|script|foreignObject)\b|\b(?:href|src)=/i);}
 assert.equal(titleArtwork("dune","a","film"),titleArtwork("dune","a","film"));
 assert.notEqual(titleArtSeed("a"),titleArtSeed("b"));assert.doesNotMatch(titleArtwork("__proto__",'<script>','film'),/<script>/);
 assert.equal(assetInventory().total,294);assert.equal(assetInventory().commerciallyCleared,0);
 assert.match(renderRoute("/about.html").html,/1238 additional deterministic artwork records/);
 console.log("R112 title and episode artwork",JSON.stringify({titles:titles.length,episodes:episodes.length,distinct:art.length,registered:rows.length}));
});
test("R112 guide cards and all individual hero routes preserve title IDs and accessible tracking",()=>{
 for(const g of local){const p=renderRoute("/guides/"+g.id+".html");assert.equal(p.status,200);assert.equal((p.html.match(/class="entry title-card"/g)||[]).length,g.entries.length);for(const e of g.entries){assert.ok(p.html.includes('id="'+e.id+'" class="entry title-card"'));assert.ok(p.html.includes('data-watch="'+e.id+'"'));assert.ok(p.html.includes(titleArtwork(g.id,e.id,e.kind,"card")));}}
 for(const {g,e} of titles){const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.ok(p.html.includes(titleArtwork(g.id,e.id,e.kind)));assert.ok(p.html.includes('data-watch="'+e.id+'"'));}
 const byParent=new Map(titles.map(({g,e})=>[e.id,g.id]));
 for(const ep of episodes){const p=renderRoute("/episode/"+ep.id);assert.equal(p.status,200);assert.ok(p.html.includes(titleArtwork(byParent.get(ep.parentId),ep.id,"episode")));assert.ok(p.html.includes('data-episode-watch="'+ep.id+'"'));}
 assert.match(css,/\.entry\.title-card/);assert.match(css,/min-height:44px/);assert.match(css,/forced-colors:active/);
 assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
