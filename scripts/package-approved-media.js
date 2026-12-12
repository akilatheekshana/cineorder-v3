// Usage: node scripts/package-approved-media.js media-review/manifest.json media-review/approval.json original.png media-review/slug-mobile.webp media-review/package.js
// Creates a review module exclusively, NEVER overwrites the live registry. Python/Pillow required.
import {readFile,writeFile,realpath,lstat} from "node:fs/promises";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {packageApprovedVariant,validatePublicationRegistry} from "./media-packaging.js";
const args=process.argv.slice(2);if(args.length!==5)throw Error("provide manifest, approval, original, variant and review output");
const [manifestPath,approvalPath,originalPath,variantPath,out]=args;
const root=await realpath("media-review");
async function reviewFile(p){const resolved=await realpath(p);if(path.dirname(resolved)!==root||!(await lstat(p)).isFile())throw Error("review files must be regular direct children of media-review");return resolved;}
const manifest=JSON.parse(await readFile(await reviewFile(manifestPath),"utf8")),approval=JSON.parse(await readFile(await reviewFile(approvalPath),"utf8"));
if(manifest.commercialClearance!==false||!Array.isArray(manifest.variants))throw Error("expected review-only manifest");
const prepared=manifest.variants.find(v=>v.profile===approval.profile);
if(!prepared||manifest.variants.filter(v=>v.profile===approval.profile).length!==1||prepared.path!=="media-review/"+path.basename(variantPath))throw Error("variant selection mismatch");
const safeVariant=await reviewFile(variantPath);
if((await lstat(originalPath)).size>80000000||(await lstat(safeVariant)).size>280000)throw Error("input size limit");
const original=await readFile(originalPath),variant=await readFile(safeVariant);
const decode=bytes=>{
 const p=spawnSync("python3",["-c","import sys,io,json; from PIL import Image; im=Image.open(io.BytesIO(sys.stdin.buffer.read())); im.load(); print(json.dumps(dict(format=im.format,width=im.width,height=im.height,frames=getattr(im,'n_frames',1))))"],{input:bytes,encoding:"utf8",timeout:15000,maxBuffer:8192});
 if(p.status!==0)throw Error("offline Pillow decode failed");
 return JSON.parse(p.stdout);
};
const entry=await packageApprovedVariant({prepared,approval,original,variant,decode});
await validatePublicationRegistry([entry]);
if(path.resolve(path.dirname(out))!==path.resolve("media-review")||await realpath(path.dirname(out))!==root||!/^package-[a-z0-9-]+\.js$/.test(path.basename(out)))throw Error("output must be media-review/package-<slug>.js");
await writeFile(out,"// Review-only package. Explicit owner review required before registry integration.\nexport const approvedMedia=Object.freeze("+JSON.stringify([entry],null,2)+");\n",{flag:"wx"});
console.log("Review package generated; no runtime registry or deployment changed.");
