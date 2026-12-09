import { renderRoute } from "./site.js";
import css from "./foundation-css.js";
import client from "./foundation-client.js";
const headers={"X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'","Permissions-Policy":"camera=(), microphone=(), geolocation=()"};
export default {fetch(request){
 const url=new URL(request.url), path=url.pathname;
 const send=(body,type,status=200,extra={})=>new Response(request.method==="HEAD"?null:body,{status,headers:{...headers,"Content-Type":type,...extra}});
 if(!["GET","HEAD"].includes(request.method))return send("Method not allowed","text/plain; charset=utf-8",405,{"Allow":"GET, HEAD"});
 if(path==="/health")return send(JSON.stringify({status:"ok",environment:"staging"}),"application/json");
 if(path==="/robots.txt")return send("User-agent: *\nDisallow: /\n","text/plain; charset=utf-8");
 if(path==="/assets/foundation.css")return send(css,"text/css; charset=utf-8");
 if(path==="/assets/foundation.js")return send(client,"text/javascript; charset=utf-8");
 const {status,html}=renderRoute(path,{q:url.searchParams.get("q"),order:url.searchParams.get("order")});
 return send(html,"text/html; charset=utf-8",status);
}};
