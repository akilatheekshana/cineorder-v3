import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {existsSync} from "node:fs";
import {bundleModuleAudit} from "../scripts/bundle-rights-audit.js";
import {phase04Gates,phase04Acceptance} from "../src/phase04-acceptance.js";
import {approvedMediaResponse} from "../src/approved-media.js";
import {renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R108 emitted bundle inventory separates scoped packages, nested packages and external imports",()=>{
 const b={"index.js":{type:"chunk",code:"x",modules:{"/app/src/worker.js":{},"/app/node_modules/@scope/pkg/a.js":{},"/app/node_modules/a/node_modules/b/index.js":{}},imports:["node:crypto","other.js"],dynamicImports:[]},"other.js":{type:"chunk",code:"y",modules:{"/app/node_modules/@scope/pkg/b.js":{}},imports:[]},"file.css":{type:"asset"}};
 const a=bundleModuleAudit(b,root=>({version:"1.0.0",license:root.endsWith("/b")?"MPL-2.0":"MIT"}));
 assert.equal(a.chunks.length,2);assert.deepEqual(a.packages.map(p=>[p.name,p.modules,p.license]),[["@scope/pkg",2,"MIT"],["b",1,"MPL-2.0"]]);assert.deepEqual(a.externalImports,["node:crypto"]);
});
test("R108 acceptance stays blocked, duplicate registry fails closed, and existing catalogue remains intact",async()=>{
 assert.equal(phase04Acceptance().complete,false);assert.equal(phase04Acceptance().productionAuthorized,false);
 assert.equal(phase04Acceptance([]).complete,false);assert.equal(phase04Acceptance(phase04Gates.map(g=>({...g,status:"verified",evidence:""}))).complete,false);
 const r=await approvedMediaResponse(new Request("https://example.test/media-credits"),(body,type,status=200)=>new Response(body,{status}),[{id:"a",localPath:"x",bytes:1},{id:"a",localPath:"y",bytes:1}]);assert.equal(r.status,404);
 assert.match(renderRoute("/about.html").html,/Phase 04 acceptance: Not complete/);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
test("R108 nested licence notice evidence from installed packages",{skip:!existsSync("node_modules")},()=>{
 const r=spawnSync(process.execPath,["scripts/phase04-dependency-inventory.js"],{encoding:"utf8",maxBuffer:5000000,timeout:60000});assert.equal(r.status,0,r.stderr);
 const d=JSON.parse(r.stdout);assert.ok(d.count>0);assert.ok(d.rows.every(p=>p.noticeEvidence&&Array.isArray(p.noticeEvidence.files)));
 for(const p of d.rows)for(const n of p.noticeEvidence.files){assert.match(n.sha256,/^[a-f0-9]{64}$/);assert.ok(n.bytes>=0);}
 console.log("R108 nested notice evidence",JSON.stringify({count:d.count,missing:d.rows.filter(p=>!p.noticeEvidence.files.length).map(p=>({name:p.name,version:p.version,truncated:p.noticeEvidence.truncated})),bounded:d.rows.filter(p=>p.noticeEvidence.truncated).map(p=>p.name),previousTopLevelMissing:d.rows.filter(p=>!p.noticeFiles.length).map(p=>({name:p.name,files:p.noticeEvidence.files})),errors:d.errors}));
});
