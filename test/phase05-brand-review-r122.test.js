import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../src/catalogue.js";
import {brandConcepts,brandPalette,logoProposal,sharingArtwork,socialRecord,brandReviewRecords,brandReviewSvg,wrapCardLabel} from "../src/brand-review.js";
import {renderRoute,titles,local} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import {assetInventory} from "../src/asset-rights.js";
import {phase04Acceptance} from "../src/phase04-acceptance.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import {contrastRatio} from "../scripts/base-contrast-audit.js";
import worker from "../src/worker.js";
const safe=svg=>{assert.match(svg,/^<svg /);assert.doesNotMatch(svg,/<(?:image|use|script|foreignObject)\b|\b(?:href|src|on[a-z]+)=/i);assert.match(svg,/role="img" aria-label="/);};
test("R122 logo candidates and accessible palette stay separate from active branding",async()=>{
 assert.equal(brandConcepts.length,3);assert.equal(new Set(brandConcepts.map(c=>logoProposal(c.id))).size,3);
 for(const c of brandConcepts){const a=logoProposal(c.id),b=logoProposal(c.id,"favicon");safe(a);safe(b);assert.match(a,/viewBox="0 0 720 192"/);assert.match(b,/viewBox="0 0 64 64"/);}
 assert.equal(logoProposal("__proto__"),null);assert.equal(logoProposal("sequence","unknown"),null);
 for(const key of ["gold","white","silver"])assert.ok(contrastRatio(brandPalette[key],brandPalette.black)>=4.5);
 const home=renderRoute("/").html;assert.match(home,/href="\/favicon.svg"/);assert.doesNotMatch(home,/og:image|twitter:image|\/brand-review\/logo\//);
 const active=await worker.fetch(new Request("https://staging.invalid/favicon.svg"));assert.equal(active.status,200);const activeSvg=await active.text();assert.ok(!brandConcepts.some(c=>logoProposal(c.id,"favicon")===activeSvg));
});
test("R122 all universe and title proposals are distinct, bounded and unapproved",()=>{
 const records=brandReviewRecords();assert.equal(records.length,375);assert.equal(new Set(records.map(r=>r.id)).size,375);assert.ok(records.every(r=>!r.ownerApproved&&!r.commercialClearance&&r.status==="review-only"));
 const social=records.filter(r=>r.kind==="social");assert.equal(social.length,369);
 const outputs=social.map(r=>sharingArtwork(r.recordKind,r.recordId));assert.equal(new Set(outputs).size,369);
 for(const svg of outputs){safe(svg);assert.match(svg,/viewBox="0 0 1200 630"/);assert.match(svg,/DESIGN PROPOSAL · NOT OFFICIAL ARTWORK/);}
 assert.equal(sharingArtwork("title","unknown"),null);assert.equal(socialRecord("universe","__proto__"),null);
 for(const row of social){const r=socialRecord(row.recordKind,row.recordId),lines=wrapCardLabel(r.label);assert.ok(lines.length<=4&&lines.every(l=>Array.from(l).length<=24));}
 assert.equal(assetInventory().total,294);assert.equal(assetInventory().commerciallyCleared,0);assert.equal(phase04Acceptance().complete,false);assert.equal(phase04Acceptance().productionAuthorized,false);
 assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
test("R122 review routes and SVG exports are allowlisted, noindex and staging only",async()=>{
 const req=(path,method="GET")=>worker.fetch(new Request("https://staging.invalid"+path,{method}));
 const h=renderRoute("/brand-review").html;assert.match(h,/Brand identity review/);assert.match(h,/369 scalable landscape designs/);assert.match(h,/No candidate has owner approval/);
 for(const g of catalogue){const p=renderRoute("/brand-review/universe/"+g.id);assert.equal(p.status,200);assert.match(p.html,/sharing artwork review/);}
 for(const {e} of titles)assert.equal(renderRoute("/brand-review/title/"+e.id).status,200);
 for(const path of ["/brand-review/logo/sequence.svg","/brand-review/favicon/sequence.svg","/brand-review/social/home/cineorder.svg","/brand-review/social/universe/marvel.svg","/brand-review/social/title/"+titles[0].e.id+".svg"]){const r=await req(path);assert.equal(r.status,200);assert.match(r.headers.get("Content-Type"),/image\/svg/);assert.equal(r.headers.get("X-Robots-Tag"),"noindex, nofollow");assert.equal(r.headers.get("Cache-Control"),"no-store");safe(await r.text());assert.equal(await(await req(path,"HEAD")).text(),"");}
 assert.equal((await req("/brand-review/social/title/unknown.svg")).status,404);assert.equal((await req("/brand-review/logo/sequence.svg","POST")).status,405);
 assert.match(renderRoute("/about.html").html,/375 separate review-only proposals/);
});
