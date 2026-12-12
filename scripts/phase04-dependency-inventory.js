// Reports installed package metadata and notice filenames; does not grant clearance.
import {readFile,readdir,lstat,realpath} from "node:fs/promises";
import path from "node:path";
const root=process.cwd(),seen=new Set(),rows=[],errors=[];
async function scan(dir){
 let children;try{children=await readdir(dir,{withFileTypes:true});}catch(e){if(e.code!=="ENOENT")errors.push({path:dir,error:e.code||String(e)});return;}
 for(const entry of children){if(entry.name.startsWith("."))continue;const p=path.join(dir,entry.name);if(entry.name.startsWith("@")){await scan(p);continue;}
 try{const info=await lstat(p);if(!info.isDirectory()&&!info.isSymbolicLink())continue;const actual=await realpath(p);if(seen.has(actual))continue;seen.add(actual);
 const pkg=JSON.parse(await readFile(path.join(actual,"package.json"),"utf8"));
 const names=await readdir(actual);rows.push({name:pkg.name,version:pkg.version,license:typeof pkg.license==="string"?pkg.license:null,noticeFiles:names.filter(n=>/^(licen[cs]e|copying|notice|copyright)([._-]|$)/i.test(n)),path:path.relative(root,p)});
 await scan(path.join(actual,"node_modules"));
 }catch(e){errors.push({path:path.relative(root,p),error:e.code||String(e)});}
 }
}
await scan(path.join(root,"node_modules"));
rows.sort((a,b)=>(a.name||"").localeCompare(b.name||"")||(a.version||"").localeCompare(b.version||"")||a.path.localeCompare(b.path));
console.log(JSON.stringify({scope:"Installed dependency metadata only; includes development packages; not a shipped-bundle or legal certification.",count:rows.length,missingLicense:rows.filter(r=>!r.license).length,errors,rows},null,2));
if(!rows.length)process.exitCode=1;
