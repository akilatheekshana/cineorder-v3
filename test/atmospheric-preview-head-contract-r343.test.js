import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedPreviewHead,previewInventory} from '../scripts/preview-seo-inventory.js';
import {currentContentRoutes} from '../scripts/preview-current-audit.js';
import worker from '../src/worker.js';
test('R343 every current content route uses the explicitly approved preview head structure',async()=>{
 const audit=await previewInventory(currentContentRoutes());assert.equal(audit.routes,1920);assert.deepEqual(audit.failures,[]);assert.deepEqual(audit.duplicateTitles,[]);assert.deepEqual(audit.duplicateDescriptions,[]);assert.equal(audit.indexingAuthorized,false);
});
test('R343 conflicting metadata and unapproved head additions fail the preview inventory even with valid headers',async()=>{
 const response=await worker.fetch(new Request('https://preview-audit.invalid/')),body=await response.text();assert.equal(approvedPreviewHead(body),true);
 for(const addition of ['<title>Conflicting title</title>','<meta name="description" content="Conflicting description">',"<META CONTENT='index,follow' NAME='ROBOTS'>",'<meta name="googlebot" content="index,follow">','<meta property="og:image" content="https://example.invalid/image">','<meta name="twitter:card" content="summary">','<link href="https://example.invalid" rel="canonical">','<script type="application/ld+json">{}</script>','<base href="https://example.invalid/">','<meta http-equiv="refresh" content="0;url=https://example.invalid">']){
  const altered=body.replace('</head>',addition+'</head>');assert.equal(approvedPreviewHead(altered),false,addition);const report=await previewInventory(['/'],()=>new Response(altered,{status:200,headers:response.headers}));assert.deepEqual(report.failures,['/']);assert.equal(report.indexingAuthorized,false);
 }
 assert.equal(approvedPreviewHead(body.replace('</head>','</head><head><title>Other</title></head>')),false);
});
