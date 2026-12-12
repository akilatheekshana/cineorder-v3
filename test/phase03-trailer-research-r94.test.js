import test from "node:test";
import assert from "node:assert/strict";
import {renderRoute,titles} from "../src/site.js";
import {details} from "../src/editorial.js";
import {officialTrailerUrl} from "../src/detail-coverage.js";
import {trailerExceptions,trailerResearchReferences} from "../src/trailer-exceptions.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R94 coverage dashboard reconciles and exposes documented trailer gaps without inflating coverage",()=>{
 const gaps=phase03Audit().rows.filter(r=>r.missing.includes("trailerUrl")).map(r=>r.id).sort();
 assert.deepEqual(gaps,Object.keys(trailerResearchReferences).sort());
 assert.deepEqual(gaps,Object.keys(trailerExceptions).sort());
 const all=renderRoute("/catalogue-coverage");assert.equal(all.status,200);assert.ok(all.html.includes("6 / 6 unresolved entries have documented research references"));
 for(const id of gaps){assert.equal(officialTrailerUrl(details[id]),null);const {g}=titles.find(t=>t.e.id===id);const page=renderRoute("/catalogue-coverage/"+g.id+"/"+id);assert.equal(page.status,200);assert.ok(page.html.includes("1 / 1 unresolved entries have documented research references"));for(const ref of trailerResearchReferences[id]){assert.equal(new URL(ref.url).protocol,"https:");assert.ok(all.html.includes(ref.url));assert.ok(page.html.includes(ref.url));}}
 assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});