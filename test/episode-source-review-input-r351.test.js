import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sourceReviewWorksheet,reviewSourceWorksheets,parseSourceWorksheets,readSourceWorksheetFile} from '../scripts/episode-source-review-worksheet.js';
test('R351 worksheet parsing enforces UTF-8 byte and nesting bounds',()=>{
 assert.throws(()=>parseSourceWorksheets(JSON.stringify('é'.repeat(600000))),/too large/);
 assert.throws(()=>parseSourceWorksheets('['.repeat(18)+'0'+']'.repeat(18)),/nesting/);
 assert.deepEqual(parseSourceWorksheets('[]'),[]);
});
test('R351 header fields require exact primitive values without recursive digesting',()=>{
 const a=sourceReviewWorksheet('batch-1');const nested={};nested.self=nested;
 for(const v of [nested,[],new String(a.planDigest),null])assert.throws(()=>reviewSourceWorksheets([{...a,planDigest:v}]),/Stale or altered/);
 assert.throws(()=>reviewSourceWorksheets([{...a,schema:'1'}]),/Stale or altered/);
 assert.equal(reviewSourceWorksheets([a]).batchesSubmitted,1);
});
test('R351 bounded local reader rejects oversized, malformed UTF-8 and nonregular files',()=>{
 const dir=mkdtempSync(join(tmpdir(),'cine-r351-'));const file=join(dir,'input.json');
 try{const data=[sourceReviewWorksheet('batch-1')];writeFileSync(file,JSON.stringify(data));assert.deepEqual(readSourceWorksheetFile(file),data);
  writeFileSync(file,Buffer.alloc(1024*1024+1));assert.throws(()=>readSourceWorksheetFile(file),/oversized/);
  writeFileSync(file,Buffer.from([0xff]));assert.throws(()=>readSourceWorksheetFile(file));assert.throws(()=>readSourceWorksheetFile(dir),/regular/);
  if(process.platform==='linux'){const link=join(dir,'link');symlinkSync(file,link);assert.throws(()=>readSourceWorksheetFile(link),/ELOOP/);}
 }finally{rmSync(dir,{recursive:true,force:true});}
});
