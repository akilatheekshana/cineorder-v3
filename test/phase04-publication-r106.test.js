import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {spawnSync} from "node:child_process";
import {existsSync} from "node:fs";
import {approvedMedia} from "../src/approved-media.js";
import {packageApprovedVariant,validatePublicationRegistry} from "../scripts/media-packaging.js";
const fixture={id:"synthetic",kind:"photo",title:"Synthetic <test>",creator:"Fixture",status:"approved",commercialClearance:true,commercialUseAllowed:true,modificationsAllowed:true,thirdPartyRightsReviewed:true,license:"CC0",licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",source:"https://example.org/fixture",evidence:"Synthetic test only",attribution:"Fixture",changes:"None",reviewer:"Test",reviewDate:"2026-12-12",localPath:"assets/approved/synthetic.webp",format:"webp",profile:"mobile",width:4,height:3,bytes:60,offlineDecodeVerified:true,sha256:"330501e1593946e8225812690ab570a0eb245bb6250e7d0579973bb293f21af8",base64:"UklGRjQAAABXRUJQVlA4ICgAAACQAQCdASoEAAMAAUAmJZACdLoAA5gA/vdZL+rsT4T9B/3GtufrEAAA"};
const hash=b=>createHash("sha256").update(b).digest("hex");
test("R106 packaging binds approved source and prepared variant bytes, decode, attribution and path",async()=>{
 const original=Buffer.from("synthetic original fixture"),variant=Buffer.from(fixture.base64,"base64");
 const prepared={profile:"mobile",format:"webp",width:4,height:3,bytes:variant.length,sha256:hash(variant),originalSha256:hash(original),path:"media-review/synthetic-mobile.webp",status:"prepared-not-approved",changes:"Fixture conversion"};
 const approval={...fixture,ownerApproval:true,approvalRef:"synthetic test only",originalSha256:prepared.originalSha256,changes:prepared.changes,localPath:"assets/approved/synthetic-mobile.webp"};
 const decode=async()=>({format:"WEBP",width:4,height:3,frames:1});
 const input={prepared,approval,original,variant,decode},entry=await packageApprovedVariant(input);
 assert.deepEqual(await validatePublicationRegistry([entry]),{count:1,bytes:variant.length});
 for(const patch of [{original:Buffer.from("tampered")},{variant:Buffer.from("tampered")},{approval:{...approval,ownerApproval:false}},{approval:{...approval,originalSha256:"0".repeat(64)}},{approval:{...approval,sha256:"0".repeat(64)}},{approval:{...approval,localPath:"assets/approved/other.webp"}},{approval:{...approval,attribution:""}},{decode:async()=>({format:"WEBP",width:5,height:3,frames:1})}])await assert.rejects(()=>packageApprovedVariant({...input,...patch}));
 await assert.rejects(()=>validatePublicationRegistry([entry,entry]));await assert.rejects(()=>validatePublicationRegistry([{...entry,approvalRef:""}]));
 assert.deepEqual(await validatePublicationRegistry(approvedMedia),{count:0,bytes:0});
});
test("R106 installed dependency licence inventory in installed build environment",{skip:!existsSync("node_modules")},()=>{
 const result=spawnSync(process.execPath,["scripts/phase04-dependency-inventory.js"],{encoding:"utf8",maxBuffer:2000000,timeout:30000});
 assert.equal(result.status,0,result.stderr);const report=JSON.parse(result.stdout);assert.ok(report.count>0);assert.equal(report.direct.length,3);
 for(const p of report.direct){assert.ok(!p.error,p.name);assert.equal(p.version,p.expected,p.name);}
 console.log("R106 dependency inventory",JSON.stringify({count:report.count,missingLicense:report.missingLicense,errors:report.errors,direct:report.direct}));
 console.log("R106 installed package licences",JSON.stringify(report.rows.map(r=>({name:r.name,version:r.version,license:r.license,notices:r.noticeFiles}))));
});
