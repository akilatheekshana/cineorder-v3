import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtempSync,readFileSync,writeFileSync,rmSync,symlinkSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import path from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {verifiedMedia,approvedMediaResponse,approvedMedia} from "../src/approved-media.js";
import {validatePublicationRegistry} from "../scripts/media-packaging.js";
const fixture={id:"synthetic",kind:"photo",title:"Synthetic <test>",creator:"Fixture",status:"approved",commercialClearance:true,commercialUseAllowed:true,modificationsAllowed:true,thirdPartyRightsReviewed:true,license:"CC0",licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",source:"https://example.org/fixture",evidence:"Synthetic test only",attribution:"Fixture",changes:"None",reviewer:"Test",reviewDate:"2026-12-12",ownerApproval:true,approvalRef:"synthetic test only",originalSha256:"a".repeat(64),localPath:"assets/approved/synthetic-mobile.webp",format:"webp",profile:"mobile",width:4,height:3,bytes:60,offlineDecodeVerified:true,sha256:"330501e1593946e8225812690ab570a0eb245bb6250e7d0579973bb293f21af8",base64:"UklGRjQAAABXRUJQVlA4ICgAAACQAQCdASoEAAMAAUAmJZACdLoAA5gA/vdZL+rsT4T9B/3GtufrEAAA"};
test("R107 runtime enforces approval evidence, canonical licence and profile as well as byte integrity",async()=>{
 assert.ok(await verifiedMedia(fixture));
 for(const patch of [{ownerApproval:false},{approvalRef:""},{originalSha256:"bad"},{license:"CC BY-NC"},{licenseUrl:"https://example.org/license"},{localPath:"assets/approved/synthetic.webp"}])assert.equal(await verifiedMedia({...fixture,...patch}),null);
 const r=await approvedMediaResponse(new Request("https://staging.invalid/"+fixture.localPath),(body,type,status=200)=>new Response(body,{status}),Array(61).fill(fixture));assert.equal(r.status,404);
 assert.deepEqual(await validatePublicationRegistry(approvedMedia),{count:0,bytes:0});
});
const python=spawnSync("python3",["-c","import PIL"],{encoding:"utf8"});
test("R107 real offline preparation and CLI packaging, with invalid input rejection",{skip:python.status!==0?"python3 with Pillow unavailable":false},async(t)=>{
 const root=mkdtempSync(path.join(tmpdir(),"cine-review-"));
 const prep=fileURLToPath(new URL("../scripts/prepare-background.py",import.meta.url)),pack=fileURLToPath(new URL("../scripts/package-approved-media.js",import.meta.url));
 const run=(cmd,args)=>spawnSync(cmd,args,{cwd:root,encoding:"utf8",timeout:30000});
 try{
  assert.equal(run("python3",["-c","from PIL import Image; Image.new('RGB',(1920,1080),'#184768').save('original.png')"]).status,0);
  const p=run("python3",[prep,"original.png","synthetic","media-review"]);assert.equal(p.status,0,p.stderr);
  const manifest=JSON.parse(readFileSync(path.join(root,"media-review/synthetic.json"),"utf8"));assert.equal(manifest.commercialClearance,false);assert.equal(manifest.variants.length,3);
  writeFileSync(path.join(root,"package.json"),'{"type":"module"}');
  const entries=[];
  for(const v of manifest.variants){
   const a={...fixture,id:"synthetic-"+v.profile,ownerApproval:true,approvalRef:"synthetic test only",originalSha256:v.originalSha256,sha256:v.sha256,profile:v.profile,changes:v.changes,localPath:"assets/approved/"+path.basename(v.path)};
   const ap="media-review/approval-"+v.profile+".json",out="media-review/package-"+v.profile+".js";
   writeFileSync(path.join(root,ap),JSON.stringify(a));const args=[pack,"media-review/synthetic.json",ap,"original.png",v.path,out];
   const r=run(process.execPath,args);assert.equal(r.status,0,r.stderr);
   const mod=await import(pathToFileURL(path.join(root,out)).href);entries.push(...mod.approvedMedia);
   assert.notEqual(run(process.execPath,args).status,0);
  }
  assert.equal((await validatePublicationRegistry(entries)).count,3);
  const v=manifest.variants[0];const args=[pack,"media-review/synthetic.json","media-review/approval-mobile.json","original.png",v.path,"media-review/package-invalid.js"];
  const original=readFileSync(path.join(root,v.path));const corrupted=Buffer.from(original);corrupted[corrupted.length-1]^=1;writeFileSync(path.join(root,v.path),corrupted);assert.notEqual(run(process.execPath,args).status,0);writeFileSync(path.join(root,v.path),original);
  assert.equal(approvedMedia.length,0);
  console.log("R107 offline CLI tested",JSON.stringify({variants:entries.length,bytes:entries.reduce((n,e)=>n+e.bytes,0)}));
  await t.test("R107 symbolic-link original rejection (requires OS symlink capability)",st=>{
   try{symlinkSync("original.png",path.join(root,"linked.png"),"file");}
   catch(e){if(process.platform==="win32"&&["EPERM","EACCES"].includes(e.code)){st.skip("Windows file symlink creation denied: "+e.code);return;}throw e;}
   args[3]="linked.png";const result=run(process.execPath,args);
   assert.notEqual(result.status,0);assert.match(result.stderr,/original must be a bounded regular file/);
   assert.equal(existsSync(path.join(root,args[5])),false);
  });
 }finally{rmSync(root,{recursive:true,force:true});}
});
