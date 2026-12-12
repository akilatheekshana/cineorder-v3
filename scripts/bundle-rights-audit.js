// Inspect emitted chunk module IDs, not just installed package names.
// This is build evidence, not a legal clearance or a scan of native tool internals.
import {readFileSync,existsSync} from "node:fs";
import path from "node:path";
export function bundleModuleAudit(bundle,lookup=()=>null){
 const packages=new Map(),unknown=new Set(),externals=new Set(),chunks=[];let moduleCount=0,projectModuleCount=0,dependencyModuleCount=0;
 for(const [file,c] of Object.entries(bundle)){
  if(c.type!=="chunk")continue;
  const ids=Object.keys(c.modules||{});chunks.push({file,modules:ids.length,bytes:typeof c.code==="string"?Buffer.byteLength(c.code):null});
  for(const id of ids){
   moduleCount++;const normalized=id.replace(/\\/g,"/").replace(/[?#].*$/,""),located=normalized.startsWith("node_modules/")?"/"+normalized:normalized,i=located.lastIndexOf("/node_modules/");
   if(i<0){if(!normalized.startsWith("\0")&&(/(?:^|\/)src\//.test(normalized)))projectModuleCount++;else unknown.add(id);continue;}
   dependencyModuleCount++;
   const parts=located.slice(i+14).split("/"),name=parts[0]?.startsWith("@")?parts.slice(0,2).join("/"):parts[0];
   if(!name||name.startsWith(".")){unknown.add(normalized);continue;}
   const root=located.slice(0,i+14)+name,meta=lookup(root);
   const key=name+"@"+(meta?.version||"unknown");const p=packages.get(key)||{name,version:meta?.version||null,license:meta?.license||null,modules:0};p.modules++;packages.set(key,p);
  }
  for(const x of [...(c.imports||[]),...(c.dynamicImports||[])])if(!Object.hasOwn(bundle,x))externals.add(x);
 }
 return {chunks,moduleCount,projectModuleCount,dependencyModuleCount,packages:[...packages.values()].sort((a,b)=>a.name.localeCompare(b.name)||String(a.version).localeCompare(String(b.version))),unknown:[...unknown].sort(),externalImports:[...externals].sort(),scope:"Emitted JavaScript chunk module graph; does not prove absence of vendored or injected code, or account for build tool/native binary distribution."};
}
export function bundleRightsAuditPlugin(){
 return {name:"cineorder-bundle-rights-audit",apply:"build",generateBundle(_options,bundle){
  const report=bundleModuleAudit(bundle,root=>{try{const file=path.join(root,"package.json");return existsSync(file)?JSON.parse(readFileSync(file,"utf8")):null;}catch{return null;}});
  console.log("R108 emitted bundle rights inventory",JSON.stringify(report));
 }};
}
