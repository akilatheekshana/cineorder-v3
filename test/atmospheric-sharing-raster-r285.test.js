import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sharingRasterInventory} from '../scripts/sharing-raster-inventory.js';
import {seoReviewScope,seoReviewRecord} from '../scripts/seo-release-review.js';
const hash=v=>createHash('sha256').update(v).digest('hex');
test('R285 complete raster input scope exactly covers content candidates without approvals',async()=>{const p=await sharingRasterInventory();assert.equal(p.rows.length,1451);assert.equal(p.held,840);assert.deepEqual(p.rows.map(r=>r.path).sort(),seoReviewScope().filter(p=>seoReviewRecord(p).disposition==='content-review').sort());assert.equal(new Set(p.rows.map(r=>r.file)).size,1451);for(const r of p.rows){assert.equal(r.sha256,hash(r.svg));assert.equal(r.file,hash(r.path)+'.png');assert.ok(!r.ownerApproved&&!r.commercialClearance&&!r.publicationAuthorized&&!r.socialMetadataAuthorized);assert.match(r.svg,/width="1200" height="630"/);}assert.deepEqual(Object.fromEntries(['existing','series-episode','content'].map(s=>[s,p.rows.filter(r=>r.source===s).length])),{existing:368,'series-episode':951,content:132});});
