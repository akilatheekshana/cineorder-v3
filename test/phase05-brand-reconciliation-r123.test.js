import test from "node:test";
import assert from "node:assert/strict";
import {brandConcepts,brandReviewRecords,brandReviewSvg,faviconSizeProposal,sharingArtwork,sharingTextLayout,socialRecord} from "../src/brand-review.js";
import {phase05Gates,phase05Acceptance} from "../src/phase05-acceptance.js";
import {phase04Acceptance} from "../src/phase04-acceptance.js";
import {renderRoute,titles,local} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import worker from "../src/worker.js";
test("R123 dedicated 16px icons and bounded full-scene social layouts remain review-only",async()=>{
 for(const c of brandConcepts)for(const size of [16,32,64]){
 const svg=faviconSizeProposal(c.id,size);assert.ok(svg.includes('width="'+size+'" height="'+size+'" viewBox="0 0 64 64"'));
 assert.equal(brandReviewSvg("/brand-review/favicon/"+c.id+"-"+size+".svg"),svg);
 const r=await worker.fetch(new Request("https://staging.invalid/brand-review/favicon/"+c.id+"-"+size+".svg"));assert.equal(r.status,200);assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");
 }
 assert.match(faviconSizeProposal("sequence",16),/stroke-width="7"/);
 assert.equal(faviconSizeProposal("unknown",16),null);assert.equal(faviconSizeProposal("sequence",128),null);
 const rows=brandReviewRecords();assert.equal(rows.length,375);assert.ok(rows.every(r=>!r.ownerApproved&&!r.commercialClearance));
 const cards=rows.filter(r=>r.kind==="social");assert.equal(cards.length,369);
 const outputs=cards.map(r=>{const rec=socialRecord(r.recordKind,r.recordId),t=sharingTextLayout(rec.label,rec.context);
 assert.ok(t.lines.every(l=>Array.from(l).length*t.titleSize<=660));assert.ok(t.contexts.every(l=>Array.from(l).length*t.contextSize<=660));assert.ok(222+(t.lines.length-1)*t.titleStep<444);
 const svg=sharingArtwork(r.recordKind,r.recordId);assert.match(svg,/preserveAspectRatio="xMidYMid meet"/);assert.doesNotMatch(svg,/xMidYMid slice/);return svg;});
 assert.equal(new Set(outputs).size,369);
});
test("R123 all six Phase05 acceptance gates stay open without explicit verified evidence and approval",()=>{
 assert.deepEqual(phase05Gates.map(g=>g.id),["UX-01","UX-02","UX-03","UX-04","UX-05","UX-06"]);
 assert.equal(phase05Acceptance().complete,false);assert.equal(phase05Acceptance().blocking.length,6);assert.equal(phase05Acceptance(phase05Gates,{accepted:true,reference:"synthetic"}).complete,false);
 const verified=phase05Gates.map(g=>({...g,status:"verified",open:[]}));
 assert.equal(phase05Acceptance(verified).complete,false);assert.equal(phase05Acceptance(verified,{accepted:true,reference:"synthetic test"}).productionAuthorized,false);
 assert.equal(phase05Acceptance(verified.slice(1),{accepted:true,reference:"synthetic test"}).complete,false);assert.equal(phase04Acceptance().complete,false);
 assert.match(renderRoute("/brand-review").html,/6 requirement groups remain open/);assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
