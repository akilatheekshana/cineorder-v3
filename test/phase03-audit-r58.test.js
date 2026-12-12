import test from "node:test";
import assert from "node:assert/strict";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("Phase 03 handoff enumerates every title and episode gap with correct runtime applicability",()=>{
 const a=phase03Audit();assert.deepEqual(a.scope,{localGuides:39,titles:328,episodes:910});
 assert.equal(new Set(a.rows.map(x=>x.id)).size,328);
 assert.equal(a.rows.filter(x=>x.season).length,83);
 assert.equal(a.counts.runtimeApplicable,245);
 assert.equal(a.rows.filter(x=>x.missing.includes("date")).length,328-a.counts.titles.date);
 assert.equal(a.rows.filter(x=>x.missing.includes("runtime")).length,245-a.counts.runtimeApplicablePresent);
 assert.equal(a.episodeGaps.length,31);
 assert.equal(new Set(a.episodeGaps.map(x=>x.episodeId)).size,26);
 assert.equal(a.rows.filter(x=>x.missing.includes("summary")||x.missing.includes("sources")).length,0);
 console.log("R58 final audit counts",JSON.stringify(a.counts));
});
