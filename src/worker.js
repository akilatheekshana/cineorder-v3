import {routeChecklist} from "./route-checklist.js";
import {routePlan} from "./route-planner.js";
import {orderGuides} from "./watch-orders.js";
import {releaseCalendar,releaseCalendarBatch} from "./release-planner.js";
import {brandReviewSvg} from "./brand-review.js";
import {approvedMediaResponse} from "./approved-media.js";
import { renderRoute,series } from "./site.js";
import {seriesChecklist} from "./series-session.js";
import css from "./foundation-css.js";
import client from "./foundation-client.js";
import {requestTargetWithinBudget,hasAmbiguousQuery,hasMalformedTargetEncoding} from "./request-budget.js";
const favicon="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\"><rect width=\"64\" height=\"64\" rx=\"12\" fill=\"#0c0f16\"/><circle cx=\"32\" cy=\"32\" r=\"24\" fill=\"none\" stroke=\"#f3cd82\" stroke-width=\"4\"/><path d=\"M32 15 49 32 32 49 15 32Z\" fill=\"none\" stroke=\"#f3cd82\" stroke-width=\"3\"/></svg>";
const headers={"X-Robots-Tag":"noindex, nofollow","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Cross-Origin-Resource-Policy":"same-origin","X-Permitted-Cross-Domain-Policies":"none","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'","Permissions-Policy":"camera=(), microphone=(), geolocation=()"};
export default {fetch(request){
 const url=new URL(request.url), path=url.pathname;
 const send=(body,type,status=200,extra={})=>new Response(request.method==="HEAD"?null:body,{status,headers:{...headers,"Content-Type":type,...extra}});
 if(!["GET","HEAD"].includes(request.method))return send("Method not allowed","text/plain; charset=utf-8",405,{"Allow":"GET, HEAD"});
 if(!requestTargetWithinBudget(url))return send("Request target too long","text/plain; charset=utf-8",414);
 if(hasMalformedTargetEncoding(url))return send("Malformed request target encoding","text/plain; charset=utf-8",400);
 if(hasAmbiguousQuery(url.searchParams))return send("Ambiguous query parameters","text/plain; charset=utf-8",400);
 if(path==="/media-credits"||path.startsWith("/assets/approved/"))return approvedMediaResponse(request,send);
 if(path.startsWith("/brand-review/")&&path.endsWith(".svg")){const svg=brandReviewSvg(path);return svg?send(svg,"image/svg+xml; charset=utf-8"):send("Not found","text/plain; charset=utf-8",404);}
 if(path==="/favicon.svg")return send(favicon,"image/svg+xml; charset=utf-8");
 if(path==="/favicon.ico")return send(null,"text/plain; charset=utf-8",302,{"Location":"/favicon.svg"});
 if(path==="/release-calendar.ics"){
  const query=Object.fromEntries(['view','universe','year','precision','evidence','region','horizon'].map(k=>[k,url.searchParams.get(k)]));
  const body=releaseCalendarBatch(query);return body?send(body,"text/calendar; charset=utf-8",200,{"Content-Disposition":"attachment; filename=\"cineorder-release-selection.ics\""}):send("No current exact announced dates available","text/plain; charset=utf-8",404);
 }
 const calendar=/^\/release-calendar\/([a-z0-9-]{1,80})\.ics$/.exec(path);
 if(calendar){const body=releaseCalendar(calendar[1]);return body?send(body,"text/calendar; charset=utf-8",200,{"Content-Disposition":"attachment; filename=\"cineorder-release.ics\""}):send("No current exact announced date available","text/plain; charset=utf-8",404);}
 if(path==="/route-checklist.txt"){
  const query=Object.fromEntries(["universe","mode","budget","breakMinutes","expand"].map(k=>[k,url.searchParams.get(k)]));
  const body=routeChecklist(routePlan(orderGuides,query));return body!==null?send(body,"text/plain; charset=utf-8",200,{"Content-Disposition":"attachment; filename=\"cineorder-viewing-checklist.txt\""}):send("No local route available","text/plain; charset=utf-8",404);
 }
 const seriesDownload=/^\/series-checklist\/([a-z0-9-]{1,100})\.txt$/.exec(path);
 if(seriesDownload){
  const group=series.find(g=>g.id===seriesDownload[1]);
  const query=Object.fromEntries(['name','budget','breakMinutes','start','end'].map(k=>[k,url.searchParams.get(k)]));
  const body=seriesChecklist(group,query);return body!==null?send(body,"text/plain; charset=utf-8",200,{"Content-Disposition":"attachment; filename=\"cineorder-episode-checklist.txt\""}):send("No listed series available","text/plain; charset=utf-8",404);
 }
 if(path==="/health")return send(JSON.stringify({status:"ok",environment:"staging"}),"application/json");
 if(path==="/robots.txt")return send("User-agent: *\nDisallow: /\n","text/plain; charset=utf-8");
 if(path==="/assets/foundation.css")return send(css,"text/css; charset=utf-8");
 if(path==="/assets/foundation.js")return send(client,"text/javascript; charset=utf-8");
 const {status,html}=renderRoute(path,{start:url.searchParams.get("start"),end:url.searchParams.get("end"),budget:url.searchParams.get("budget"),breakMinutes:url.searchParams.get("breakMinutes"),expand:url.searchParams.get("expand"),host:url.searchParams.get("host"),role:url.searchParams.get("role"),record:url.searchParams.get("record"),credit:url.searchParams.get("credit"),a:url.searchParams.get("a"),b:url.searchParams.get("b"),q:url.searchParams.get("q"),order:url.searchParams.get("order"),type:url.searchParams.get("type"),year:url.searchParams.get("year"),universe:url.searchParams.get("universe"),genre:url.searchParams.get("genre"),language:url.searchParams.get("language"),runtime:url.searchParams.get("runtime"),season:url.searchParams.get("season"),episode:url.searchParams.get("episode"),page:url.searchParams.get("page"),mode:url.searchParams.get("mode"),view:url.searchParams.get("view"),sort:url.searchParams.get("sort"),name:url.searchParams.get("name"),status:url.searchParams.get("status"),precision:url.searchParams.get("precision"),evidence:url.searchParams.get("evidence"),region:url.searchParams.get("region"),horizon:url.searchParams.get("horizon")});
 return send(html,"text/html; charset=utf-8",status);
}};
