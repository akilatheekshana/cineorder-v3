import app from "./src/worker.js";
export default {async fetch(request){
const u=new URL(request.url);
if(!['cineorder.top','www.cineorder.top'].includes(u.hostname))return new Response('Not found',{status:404});
const result=await app.fetch(request);
result.headers.set('X-Cineorder-Revision','98c023e');
if(u.pathname==='/health'&&request.method==='GET'&&result.ok)return Response.json({status:'ok',environment:'production',revision:'98c023e'},{headers:result.headers});
return result;
}}