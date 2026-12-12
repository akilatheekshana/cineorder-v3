import test from "node:test";
import assert from "node:assert/strict";
import {worldCompositions,compositionFor,sceneGeometry,worldCompositionCSS} from "../src/world-compositions.js";
import {worldArt,worldArtIds} from "../src/cinematic-art.js";
import {renderRoute,local,titles} from "../src/site.js";
import {assetInventory} from "../src/asset-rights.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import css from "../src/foundation-css.js";
test("R111 all world identities have individual composition, atmospheric layer and native portrait artwork",()=>{
 assert.deepEqual(Object.keys(worldCompositions).sort(),[...worldArtIds].sort());
 assert.equal(Object.keys(worldCompositions).length,41);
 assert.equal(new Set(Object.values(worldCompositions).map(p=>p.label)).size,41);
 assert.equal(new Set(worldArtIds.map(id=>sceneGeometry(id))).size,41);
 assert.equal(new Set(worldArtIds.map(id=>JSON.stringify(compositionFor(id)))).size,41);
 for(const id of worldArtIds){
 const b=worldArt(id),p=worldArt(id,"poster");assert.match(b,/viewBox="0 0 360 226"/);assert.match(p,/viewBox="0 0 240 360"/);
 for(const h of [b,p]){assert.match(h,/aria-hidden="true"/);assert.match(h,/focusable="false"/);assert.doesNotMatch(h,/<(?:image|use|script|foreignObject)\b|\b(?:href|src)=/i);assert.ok(h.includes(sceneGeometry(id)));}
 }
 assert.equal(worldArt("__proto__"),worldArt("default"));assert.ok(css.includes(worldCompositionCSS()));assert.match(css,/forced-colors:active/);
 assert.doesNotMatch(css,/@import\b|@font-face\b|url\s*\(/i);assert.equal(assetInventory().commerciallyCleared,0);
});
test("R111 all local guide hero captions, tracking controls and title routes remain intact",()=>{
 for(const g of local){const p=renderRoute("/guides/"+g.id+".html");assert.equal(p.status,200);assert.ok(p.html.includes(compositionFor(g.id).label));assert.ok(p.html.includes('data-save="'+g.id+'"'));for(const e of g.entries)assert.ok(p.html.includes('data-watch="'+e.id+'"'));}
 for(const {e} of titles){const p=renderRoute("/title/"+e.id);assert.equal(p.status,200);assert.match(p.html,/viewBox="0 0 240 360"/);assert.ok(p.html.includes('data-watch="'+e.id+'"'));}
 assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
