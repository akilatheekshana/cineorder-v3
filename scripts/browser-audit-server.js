// Local test-only adapter, no deployment or external bind.
import http from "node:http";
import worker from "../src/worker.js";
const server=http.createServer(async(req,res)=>{
 try{const result=await worker.fetch(new Request("http://127.0.0.1"+req.url,{method:req.method}));
 res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));}
 catch(e){res.writeHead(500,{"Content-Type":"text/plain"});res.end("Local audit render failed");console.error(e);}
});
server.listen(0,"127.0.0.1",()=>console.log(JSON.stringify({origin:"http://127.0.0.1:"+server.address().port})));
