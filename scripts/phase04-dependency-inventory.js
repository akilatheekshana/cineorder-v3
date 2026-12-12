// Reports installed package metadata and notice filenames; does not grant clearance.
import {readFile,readdir,lstat,realpath} from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
const noticeName=n=>/^(licen[cs]e|copying|notice|copyright)([._-]|$)/i.test(n);
async function noticeEvidence(root){const found=[];let visited=0,truncated=false;async function walk(dir,depth){if(depth>4){truncated=true;return;}for(const item of await readdir(dir,{withFileTypes:true})){if(++visited>3000){truncated=true;return;}if(item.name==="node_modules"||item.name===".git")continue;const p=path.join(dir,item.name);if(item.isSymbolicLink())continue;if(item.isDirectory()){await walk(p,depth+1);if(visited>3000)return;}else if(item.isFile()&&noticeName(item.name)){const st=await lstat(p);if(st.size>1000000){truncated=true;continue;}const data=await readFile(p);found.push({path:path.relative(root,p),bytes:data.length,sha256:createHash("sha256").update(data).digest("hex")});}}}await walk(root,0);return {files:found.sort((a,b)=>a.path.localeCompare(b.path)),truncated};}
const root=process.cwd(),seen=new Set(),rows=[],errors=[];
async function scan(dir){
 let children;try{children=await readdir(dir,{withFileTypes:true});}catch(e){if(e.code!=="ENOENT")errors.push({path:dir,error:e.code||String(e)});return;}
 for(const entry of children){if(entry.name.startsWith("."))continue;const p=path.join(dir,entry.name);if(entry.name.startsWith("@")){await scan(p);continue;}
 try{const info=await lstat(p);if(!info.isDirectory()&&!info.isSymbolicLink())continue;const actual=await realpath(p);if(seen.has(actual))continue;seen.add(actual);
 const pkg=JSON.parse(await readFile(path.join(actual,"package.json"),"utf8"));
 const names=await readdir(actual);rows.push({name:pkg.name,version:pkg.version,license:typeof pkg.license==="string"?pkg.license:null,noticeFiles:names.filter(noticeName),noticeEvidence:await noticeEvidence(actual),path:path.relative(root,p)});
 await scan(path.join(actual,"node_modules"));
 }catch(e){errors.push({path:path.relative(root,p),error:e.code||String(e)});}
 }
}
await scan(path.join(root,"node_modules"));
// Bun isolated linker may store dependencies inside a hidden .bun directory.
const bun=path.join(root,"node_modules",".bun");
try{for(const e of await readdir(bun,{withFileTypes:true})){if(e.isDirectory())await scan(path.join(bun,e.name,"node_modules"));}}catch(e){if(e.code!=="ENOENT")errors.push({path:".bun",error:e.code||String(e)});}
const declared=JSON.parse(await readFile(path.join(root,"package.json"),"utf8")).devDependencies||{};
const direct=[];
for(const [name,expected] of Object.entries(declared)){try{const folder=await realpath(path.join(root,"node_modules",name));const p=JSON.parse(await readFile(path.join(folder,"package.json"),"utf8"));direct.push({name,expected,version:p.version,license:typeof p.license==="string"?p.license:null,noticeFiles:(await readdir(folder)).filter(n=>/^(licen[cs]e|copying|notice|copyright)([._-]|$)/i.test(n))});}catch(e){direct.push({name,expected,error:e.code||String(e)});}}
rows.sort((a,b)=>(a.name||"").localeCompare(b.name||"")||(a.version||"").localeCompare(b.version||"")||a.path.localeCompare(b.path));
console.log(JSON.stringify({scope:"Installed dependency metadata only; includes development packages; not a shipped-bundle or legal certification.",count:rows.length,direct,missingLicense:rows.filter(r=>!r.license).length,errors,rows},null,2));
if(!rows.length)process.exitCode=1;
