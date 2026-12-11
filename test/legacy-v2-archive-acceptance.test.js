import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
import worker from "../src/worker.js";
import catalogue from "../src/catalogue.js";
import progress from "../src/progress-source.js";
const legacy=JSON.parse(readFileSync(new URL("../docs/V2-ARCHIVE-MIGRATION-FIXTURE.json",import.meta.url),"utf8"));
const get=path=>worker.fetch(new Request("https://staging.invalid"+path));
test("All 35 owner-supplied V2 HTML routes remain available on the V3 Worker",async()=>{
 assert.equal(legacy.htmlRoutes.length,35);assert.equal(new Set(legacy.htmlRoutes).size,35);
 for(const path of legacy.htmlRoutes){const response=get(path);assert.equal(response.status,200,path);assert.equal(response.headers.get("X-Robots-Tag"),"noindex, nofollow",path);assert.match(await response.text(),/Cineorder\.Top/,path);}
 for(const path of ["/about","/faq","/how-to-watch","/privacy","/terms"])assert.equal(get(path).status,200,path);
 assert.equal(get("/unrecognized-info.html").status,404);
 assert.match(await get("/privacy.html").text(),/Development-preview information only/);
 assert.match(await get("/terms.html").text(),/not final commercial terms/);
});
test("Exact V2 archive inventory retains 250 watched IDs, 27 saved guides and order choices",()=>{
 const P=vm.runInNewContext(progress),groups=Object.keys(legacy.groups),ids=Object.values(legacy.groups).flat();
 assert.equal(groups.length,27);assert.equal(ids.length,250);assert.equal(new Set(ids).size,250);
 const current=new Map(catalogue.filter(g=>!g.url).map(g=>[g.id,new Set(g.entries.map(e=>e.id))]));
 for(const [g,entries] of Object.entries(legacy.groups))for(const id of entries)assert.ok(current.get(g)?.has(id),id);
 const sample={watched:ids,saved:groups,orders:Object.fromEntries(groups.map((g,i)=>[g,i%2?"chronological":"release"]))};
 assert.equal(P.key,legacy.storage.progress);assert.equal(JSON.stringify(P.decode(JSON.stringify(sample))),JSON.stringify(sample));
 const imported=P.parseBackup(JSON.stringify({version:legacy.storage.backupVersion,...sample}));
 assert.equal(JSON.stringify(imported),JSON.stringify(sample));assert.equal(JSON.stringify(P.parseBackup(P.encodeBackup(imported))),JSON.stringify(sample));
 const merged=P.merge({...P.empty(),watched:["future-1"],orders:{"star-wars":"chronological"}},imported);
 assert.equal(merged.watched.length,251);assert.equal(merged.saved.length,27);assert.equal(merged.orders["star-wars"],"chronological");
 const store=new Map([[P.key,JSON.stringify(sample)],[legacy.storage.theme,"light"],[legacy.storage.legacyDescriptionVisibility,"1"]]);
 const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 P.commit(storage,store.get(P.key),P.empty(),{bulk:true});assert.equal(P.readSnapshot(store.get(P.recoveryKey)),JSON.stringify(sample));
 P.commit(storage,store.get(P.key),P.decode(P.readSnapshot(store.get(P.recoveryKey))),{bulk:true});
 assert.equal(JSON.stringify(P.decode(store.get(P.key))),JSON.stringify(sample));assert.equal(store.get(legacy.storage.theme),"light");assert.equal(store.get(legacy.storage.legacyDescriptionVisibility),"1");
});
test("Restored informational pages are discoverable from common footer",async()=>{
 const html=await get("/").text();
 for(const path of ["/about.html","/faq.html","/how-to-watch.html","/privacy.html","/terms.html"])assert.ok(html.includes('href="'+path+'"'),path);
});
