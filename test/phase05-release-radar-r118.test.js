import test from "node:test";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {releaseAnnouncements,dateBounds,releaseState,releaseRows,releaseDateLabel} from "../src/release-radar.js";
import {renderRoute,local,titles} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import worker from "../src/worker.js";
test("R118 source-attributed schedule records preserve precision, territory, rights and catalogue isolation",()=>{
 assert.equal(releaseAnnouncements.length,6);
 const ids=new Set([...titles.map(t=>t.e.id),...episodes.map(e=>e.id)]);
 for(const r of releaseAnnouncements){
 assert.ok(!ids.has(r.id));assert.ok(dateBounds(r.date,r.precision));assert.equal(new URL(r.source).protocol,"https:");assert.ok(r.publisher&&r.region&&r.event&&r.checked&&r.rights);assert.equal(r.availability,"unverified");assert.equal(r.commercialClearance,false);assert.ok(["page","indexed"].includes(r.evidence));
 }
 assert.equal(new Set(releaseAnnouncements.map(r=>r.id)).size,6);
 assert.equal(releaseDateLabel(releaseAnnouncements.find(r=>r.id==="radar-shrek-five")),"June 30, 2027");
 assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
test("R118 date precision, passed dates, stale evidence and invalid inputs never imply release availability",()=>{
 const r=releaseAnnouncements[0],m={...releaseAnnouncements.find(r=>r.id==="radar-shrek-five"),date:"2027-06",precision:"month",checked:"2026-12-12"};
 assert.deepEqual(dateBounds("2028-02","month"),{start:"2028-02-01",end:"2028-02-29"});
 assert.equal(dateBounds("2027-02-30","day"),null);assert.equal(dateBounds("2027-13","month"),null);
 assert.equal(releaseState(r,"2026-12-12"),"announced");assert.equal(releaseState(r,"2026-12-18"),"scheduled-window");assert.equal(releaseState(r,"2026-12-19"),"date-passed");
 assert.equal(releaseState(m,"2027-01-11"),"recheck-needed");assert.equal(releaseState({...m,checked:"2027-06-01"},"2027-06-15"),"scheduled-window");assert.equal(releaseState(m,"2027-07-01"),"date-passed");
 assert.equal(releaseState(r,"bad"),"unknown");assert.equal(releaseState(r,"2026-12-11"),"unknown");
 const historical=JSON.parse(readFileSync(new URL("../docs/PHASE05-E2-RELEASE-RADAR-R118.json",import.meta.url))).records;assert.equal(releaseRows("2026-12-12","upcoming",historical).length,6);assert.equal(releaseRows("2027-01-11","upcoming",historical).length,0);assert.equal(releaseRows("2027-01-11","all").length,6);
});
test("R118 radar and homepage routes render accessible schedule references, filters and staging safeguards",async()=>{
 const r=renderRoute("/release-radar",{view:"all"});assert.equal(r.status,200);
 for(const entry of releaseAnnouncements){assert.ok(r.html.includes(entry.title));assert.ok(r.html.includes(entry.source.replaceAll("&","&amp;")));assert.ok(r.html.includes('datetime="'+entry.date+'"'));}
 assert.match(r.html,/Availability not verified/);assert.match(r.html,/All recorded announcements/);assert.match(r.html,/Commercial rights review remains open/);
 assert.doesNotMatch(r.html,/data-watch=|data-episode-watch=|<img\b|<iframe\b/);
 const home=renderRoute("/").html;assert.match(home,/Upcoming releases/);assert.match(home,/href="\/release-radar"/);
 const response=await worker.fetch(new Request("https://staging.invalid/release-radar?view=all"));assert.equal(response.status,200);assert.equal(response.headers.get("X-Robots-Tag"),"noindex, nofollow");assert.match(await response.text(),/Fast Forever/);
});
