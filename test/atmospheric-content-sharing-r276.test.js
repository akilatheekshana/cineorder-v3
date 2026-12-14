import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {remainingSharingPaths,contentSharingPack} from '../scripts/content-sharing-proposals.js';
import {sharingReviewRecord} from '../scripts/social-release-review.js';
import worker from '../src/worker.js';
test('R276 remaining artwork scope excludes series, episodes, existing and held routes',()=>{const paths=remainingSharingPaths();assert.equal(paths.length,132);assert.equal(new Set(paths).size,132);assert.ok(paths.every(p=>sharingReviewRecord(p).reviewState==='artwork-not-prepared'&&!/^\/(episode|series)\//.test(p)));for(const p of ['/series','/genres/action','/movies/star-wars','/about.html','/catalogue-years/2026'])assert.ok(paths.includes(p));});
test('R276 exact content proposals complete the inventory without granting approval',async()=>{const pack=await contentSharingPack();assert.deepEqual(pack.counts,{existing:368,seriesAndEpisodes:951,newContent:132,held:840});assert.equal(new Set(pack.rows.map(r=>r.sha256)).size,132);for(const r of pack.rows){assert.ok(!r.ownerApproved&&!r.commercialClearance&&!r.publicationAuthorized&&!r.socialMetadataAuthorized);assert.equal(r.sha256,createHash('sha256').update(r.svg).digest('hex'));assert.match(r.svg,/width="1200" height="630"/);assert.doesNotMatch(r.svg,/<(?:script|image|foreignObject)\b|(?:href|onload)=/);}assert.equal(pack.rows.find(r=>r.path==='/movies/star-wars').label,'Star Wars movie collection');});
test('R276 proposals are not published or exposed as Worker routes',async()=>{const pack=await contentSharingPack(),r=pack.rows[0];assert.equal((await worker.fetch(new Request('https://preview.invalid/brand-review/social/'+r.file))).status,404);});
