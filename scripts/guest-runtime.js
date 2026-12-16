// Offline rehearsal of the exact raw ESM deployment. Only locally pinned code
// can be linked. This is not a sandbox for running arbitrary archives.
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {publicWorkerArchive} from './public-worker-archive.js';
import {verifyRelease} from './verify-live-release.js';

export async function guestRuntime(){
 const archive=publicWorkerArchive();
 const readback=JSON.parse(readFileSync(new URL('../docs/PUBLIC-WORKER-98c023e.json',import.meta.url)));
 verifyRelease(readback,archive);
 const context=vm.createContext({URL,URLSearchParams,Request,Response,Headers,TextEncoder,TextDecoder,atob,btoa},
  {codeGeneration:{strings:false,wasm:false}});
 const modules=new Map(),edges=[];
 let bytes=0;
 for(const [name,source] of Object.entries(archive.files)){
  const mod=new vm.SourceTextModule(source,{context,identifier:name,
   importModuleDynamically(){throw Error('Dynamic imports are not approved');}});
  modules.set(name,mod);bytes+=Buffer.byteLength(source);
 }
 const entry=modules.get('entry.js');
 await entry.link((spec,from)=>{
  if(!/^\.\/(?:src\/)?[a-zA-Z0-9-]+\.js$/.test(spec))throw Error('External dependency');
  const target=new URL(spec,'https://archive.invalid/'+from.identifier).pathname.slice(1);
  if(!modules.has(target))throw Error('Unresolved module');
  edges.push([from.identifier,target]);
  return modules.get(target);
 });
 if([...modules.values()].some(m=>m.status!=='linked'))throw Error('Unreachable module');
 await entry.evaluate({timeout:15000});
 const app=entry.namespace.default;
 if(typeof app?.fetch!=='function')throw Error('Missing fetch handler');
 const inventory={revision:archive.revision,version:archive.version,modules:modules.size,bytes,
  edges:edges.length,edgeDigest:createHash('sha256').update(JSON.stringify(edges.sort())).digest('hex'),
  externalStaticImports:0,cloudflareExecution:false,commercialClearance:false};
 return {inventory,fetch:async request=>{
  const url=new URL(request.url);
  if(url.origin!=='https://cineorder.top'||url.username||url.password)throw Error('Unexpected offline origin');
  return app.fetch(request);
 }};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const runtime=await guestRuntime();
 const health=await runtime.fetch(new Request('https://cineorder.top/health'));
 if(!health.ok||(await health.json()).revision!==runtime.inventory.revision.slice(0,7))throw Error('Guest health mismatch');
 console.log(JSON.stringify(runtime.inventory));
}
