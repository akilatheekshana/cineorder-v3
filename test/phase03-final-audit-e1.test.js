import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../src/catalogue.js";
import {details,episodes,episodeFactsThroughB13 as episodeFacts} from "../src/editorial.js";
import {renderRoute} from "../src/site.js";
const load=p=>JSON.parse(readFileSync(new URL("../docs/"+p,import.meta.url),"utf8"));
const audit=load("PHASE03-FINAL-AUDIT-E1.json");
const legacy=load("PHASE03-LEGACY-DESCRIPTIONS-E1.json");
test("E1 removes repeated legacy copy and preserves canonical title summaries",()=>{
 const titles=catalogue.flatMap(g=>g.entries),byId=new Map(titles.map(e=>[e.id,e]));
 assert.equal(titles.length,328);assert.equal(byId.size,328);
 assert.equal(legacy.removed.length,158);assert.equal(new Set(legacy.removed.map(e=>e.id)).size,158);
 for(const e of legacy.removed){assert.ok(byId.has(e.id),e.id);assert.equal(byId.get(e.id).desc,undefined,e.id);assert.ok(details[e.id]?.summary,e.id);}
 const retained=titles.map(e=>e.desc).filter(Boolean);assert.equal(retained.length,170);assert.equal(new Set(retained).size,170);
 for(const e of titles)assert.ok(details[e.id]?.summary?.trim(),e.id);
});
test("E1 reconciles catalogue totals and all 55 withheld episode fields with current data",()=>{
 const expected=audit.expected,local=catalogue.filter(g=>!g.url);
 assert.equal(local.length,expected.localGuides);assert.equal(catalogue.filter(g=>g.url).length,expected.externalGuides);
 assert.equal(local.filter(g=>g.chronologyReview).length,expected.continuityNotes);
 assert.equal(local.reduce((n,g)=>n+(g.routes||[]).length,0),expected.branchRoutes);
 const titles=local.flatMap(g=>g.entries),ids=new Set(titles.map(e=>e.id));
 assert.equal(ids.size,expected.titles);assert.equal(episodes.length,expected.episodes);assert.equal(new Set(episodes.map(e=>e.id)).size,expected.episodes);
 assert.ok(episodes.every(e=>ids.has(e.parentId)));assert.equal(episodes.filter(e=>e.name?.trim()).length,expected.episodeNames);
 const missing=[];for(const e of episodes){const f=episodeFacts[e.id]||{};for(const k of ["summary","runtime","date"])if(!(k==="runtime"?f[k]>0:typeof f[k]==="string"&&f[k].trim()))missing.push(e.id+":"+k);}
 const exceptions=load("PHASE03-EPISODE-EXCEPTIONS-B13.json").exceptions.map(e=>e.episodeId+":"+e.field);
 assert.deepEqual(missing.sort(),exceptions.sort());assert.equal(missing.length,expected.remainingEpisodeFields);
 for(const [key,count] of [["summary",expected.episodeSummaries],["runtime",expected.episodeRuntimes],["date",expected.episodeDates]])assert.equal(episodes.length-missing.filter(x=>x.endsWith(":"+key)).length,count);
});
test("E1 all local guide, title and episode routes resolve and missing episode fields remain explicit",()=>{
 for(const g of catalogue.filter(g=>!g.url)){assert.equal(renderRoute("/guides/"+g.id+".html").status,200,g.id);assert.equal(renderRoute("/watch-orders/"+g.id).status,200,g.id);}
 for(const e of catalogue.flatMap(g=>g.entries)){const p=renderRoute("/title/"+e.id);assert.equal(p.status,200,e.id);assert.match(p.html,/Story overview/);assert.ok(p.html.includes('data-watch="'+e.id+'"'),e.id);}
 for(const e of episodes){const p=renderRoute("/episode/"+e.id);assert.equal(p.status,200,e.id);assert.match(p.html,/Unlisted episode facts remain pending/);}
});
