// Local-only review server. This file is not a Cloudflare deployment configuration.
import http from 'node:http';
import {spawn} from 'node:child_process';
import worker from '../src/worker.js';
import {loadReviewArt} from './atmospheric-review-assets.mjs';
// Verify all seven exact review assets before opening a listening socket.
const art=await loadReviewArt();
const server=http.createServer(async(req,res)=>{try{
 const host=`127.0.0.1:${server.address().port}`;
 if(req.headers.host!==host||!req.url?.startsWith('/')||req.url.startsWith('//')){res.writeHead(400,{'cache-control':'no-store'});return res.end('Invalid local request');}
 const url=new URL(req.url,`http://${host}`);
 if(url.origin!==`http://${host}`){res.writeHead(400,{'cache-control':'no-store'});return res.end('Invalid local request');}
 if(url.pathname.startsWith('/review-art/')||req.url.startsWith('/review-art/')){
   const security=await worker.fetch(new Request(new URL('/favicon.svg',url),{method:'HEAD'})),headers=Object.fromEntries(security.headers);
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{...headers,'content-type':'text/plain; charset=utf-8',Allow:'GET, HEAD'});return res.end('Method not allowed');}
   const bytes=art.get(req.url);
   if(!bytes){res.writeHead(404,{...headers,'content-type':'text/plain; charset=utf-8'});return res.end(req.method==='HEAD'?undefined:'Not found');}
   res.writeHead(200,{...headers,'content-type':'image/webp','content-length':String(bytes.length)});return res.end(req.method==='HEAD'?undefined:bytes);
 }
 const result=await worker.fetch(new Request(url,{method:req.method}));
 res.writeHead(result.status,Object.fromEntries(result.headers));
 if(url.pathname==='/assets/foundation.css'&&req.method==='GET'&&result.status===200)return res.end((await result.text())+art.css);
 res.end(Buffer.from(await result.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500,{'content-type':'text/plain','cache-control':'no-store'});res.end('Local renderer error');}});
server.on('error',e=>{console.error('Local preview could not start:',e.message);process.exitCode=1;});
server.listen(0,'127.0.0.1',()=>{const url=`http://127.0.0.1:${server.address().port}/`;console.log('Cineorder V3 local review only.\nOpen this address in your browser:\n'+url+'\nClose this window or press Ctrl+C to stop. No deployment. Use synthetic test progress only.');if(process.argv.includes('--open')&&process.platform==='win32'){const child=spawn('explorer.exe',[url],{stdio:'ignore',windowsHide:true,detached:true});child.on('error',()=>console.log('Open the address above manually.'));child.unref();}});
