// Local-only review server. This file is not a Cloudflare deployment configuration.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
const artNames=new Set(['horizon','horizon-mobile','avatar','middle-earth','marvel','star-wars','dc-extended-universe']);
import {spawn} from 'node:child_process';
import worker from '../src/worker.js';
const server=http.createServer(async(req,res)=>{try{
 const host=`127.0.0.1:${server.address().port}`;
 if(req.headers.host!==host||!req.url?.startsWith('/')||req.url.startsWith('//')){res.writeHead(400,{'cache-control':'no-store'});return res.end('Invalid local request');}
 const url=new URL(req.url,`http://${host}`);
 if(url.origin!==`http://${host}`){res.writeHead(400,{'cache-control':'no-store'});return res.end('Invalid local request');}
 const art=/^\/review-art\/([a-z-]+)\.webp$/.exec(url.pathname);
 if(art&&artNames.has(art[1])&&['GET','HEAD'].includes(req.method)){
   const security=await worker.fetch(new Request(new URL('/favicon.svg',url),{method:'HEAD'}));
   res.writeHead(200,{...Object.fromEntries(security.headers),'content-type':'image/webp'});return res.end(req.method==='HEAD'?undefined:await readFile(new URL('../docs/atmospheric-review/art/'+art[1]+'.webp',import.meta.url)));
 }
 const result=await worker.fetch(new Request(url,{method:req.method}));
 res.writeHead(result.status,Object.fromEntries(result.headers));
 if(url.pathname==='/assets/foundation.css'&&req.method==='GET'&&result.status===200){return res.end((await result.text())+"\n:root{--local-review-art-opacity:0;--local-review-avatar:url('/review-art/avatar.webp');--local-review-dc-extended-universe:url('/review-art/dc-extended-universe.webp');--local-review-horizon:url('/review-art/horizon.webp');--local-review-horizon-mobile:url('/review-art/horizon-mobile.webp');--local-review-marvel:url('/review-art/marvel.webp');--local-review-middle-earth:url('/review-art/middle-earth.webp');--local-review-star-wars:url('/review-art/star-wars.webp');}");}
 res.end(Buffer.from(await result.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500,{'content-type':'text/plain','cache-control':'no-store'});res.end('Local renderer error');}});
server.on('error',e=>{console.error('Local preview could not start:',e.message);process.exitCode=1;});
server.listen(0,'127.0.0.1',()=>{const url=`http://127.0.0.1:${server.address().port}/`;console.log('Cineorder V3 local review only.\nOpen this address in your browser:\n'+url+'\nClose this window or press Ctrl+C to stop. No deployment. Use synthetic test progress only.');if(process.argv.includes('--open')&&process.platform==='win32'){const child=spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true,detached:true});child.on('error',()=>console.log('Open the address above manually.'));child.unref();}});
