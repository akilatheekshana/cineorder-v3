import test from "node:test";
import assert from "node:assert/strict";
import {assetInventory,legacyCoverReferences,runtimeAssets,mediaProviders,isCommercialAssetApproved} from "../src/asset-rights.js";
import {worldArt,worldArtIds} from "../src/cinematic-art.js";
import {titles,local,renderRoute} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import css from "../src/foundation-css.js";
import worker from "../src/worker.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R102 inventories every motif and inherited cover without assuming commercial rights",()=>{
 const a=assetInventory();assert.equal(a.motifs,worldArtIds.length);assert.equal(a.legacy,250);assert.equal(a.runtime,a.motifs+3);assert.equal(a.total,a.runtime+a.legacy);assert.equal(a.commerciallyCleared,0);assert.equal(new Set(a.assets.map(x=>x.id)).size,a.total);assert.ok(a.assets.every(x=>!isCommercialAssetApproved(x)));
 assert.deepEqual(legacyCoverReferences.map(x=>x.titleId).sort(),titles.filter(t=>t.e.cover).map(t=>t.e.id).sort());assert.equal(mediaProviders.length,5);
 for(const id of worldArtIds){const html=worldArt(id);assert.match(html,/<svg /);assert.doesNotMatch(html,/<(?:image|use|script|foreignObject)\b|\b(?:href|src)=/i);}
 assert.equal(isCommercialAssetApproved({commercialClearance:true,status:"approved",license:"CC0"}),false);
 assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
 console.log("R102 asset inventory",JSON.stringify({total:a.total,runtime:a.runtime,motifs:a.motifs,legacy:a.legacy,commerciallyCleared:a.commerciallyCleared}));
});
test("R102 rendered catalogue uses local generated artwork and does not request inherited covers or third-party media",async()=>{
 assert.match(css,/system-ui,sans-serif/);assert.doesNotMatch(css,/@import\b|@font-face\b|url\s*\(/i);
 const paths=["/","/universes","/about.html",...local.map(g=>"/guides/"+g.id+".html"),...titles.map(t=>"/title/"+t.e.id),...episodes.map(e=>"/episode/"+e.id)];
 for(const path of paths){const p=renderRoute(path);assert.equal(p.status,200,path);assert.doesNotMatch(p.html,/<(?:img|iframe|video|audio|source|object|embed|image)\b/i,path);assert.doesNotMatch(p.html,/\b(?:src|poster|srcset)\s*=\s*["'](?:https?:|\/\/|covers\/)/i,path);}
 const req=path=>worker.fetch(new Request("https://staging.invalid"+path));const icon=await req("/favicon.svg");assert.equal(icon.status,200);assert.match(icon.headers.get("Content-Type"),/image\/svg/);assert.doesNotMatch(await icon.text(),/<image\b|\b(?:href|src)=/i);assert.match(icon.headers.get("Content-Security-Policy"),/img-src 'self'/);
 for(const x of legacyCoverReferences){assert.equal((await req("/"+x.path)).status,404,x.path);}
 const about=renderRoute("/about.html").html;assert.ok(about.includes("Artwork and media rights inventory"));for(const p of mediaProviders)assert.ok(about.includes(p.url));
});
