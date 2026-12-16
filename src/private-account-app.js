import {deviceDataReviewMarkup} from './device-data-review.js';
import {searchBookmarksMarkup} from './search-bookmarks.js';
import {signInPage,signInClient} from './private-signin.js';
import {createProgress} from './progress-source.js';
import {createPrivateGoogleClient} from './google-private-verifier.js';
import {createUserAccountStore} from './user-account-store.js';
import {isolatedUserAccountHttp} from './user-account-http.js';
import publicPreview from './worker.js';
import {privateTrackingClient} from './private-tracking-bridge.js';
import {guardPrivateAccount} from './private-account-abuse.js';
import {createPrivateHostedGate} from './private-hosted-gate.js';
import {createHostedBudget,hostedRequestBucket} from './private-hosted-budget.js';
import {accountPage,accountClient,accountStyle} from './private-account-interface.js';
// Explicitly local-only candidate, never imported by src/worker.js. No public
// Worker configuration, real database binding, or credentials are included.
export function createPrivateAccountApp({db,clientId,testEmails,enableLocalAcceptance=false,fetchKeys,clock}){
 if(enableLocalAcceptance!==true)throw Error('Private acceptance not enabled');
 return buildPrivateAccountApp({db,clientId,testEmails,fetchKeys,clock,origin:'http://localhost:8787',localAcceptance:true});
}
// Offline-only assembly: no default Worker export, deployment config or public route.
// Only the invitation-wrapped HTTPS app is returned. Provider I/O is injected for
// synthetic acceptance; real credentials/runtime/independent review remain held.
export function createProtectedHttpsAcceptance({origin,db,clientId,testEmails,invitationDigest,signingKey,fetchKeys,clock,enableSyntheticAcceptance=false}){
 if(enableSyntheticAcceptance!==true||typeof fetchKeys!=='function')throw Error('Synthetic acceptance held');
 const u=new URL(origin);if(u.origin!==origin||u.protocol!=='https:'||u.port||!/^cineorder-v3-auth-acceptance\.[a-z0-9-]+\.workers\.dev$/.test(u.hostname))throw Error('Dedicated acceptance origin required');
 const budget=createHostedBudget(db,clock),account=buildPrivateAccountApp({origin,db,clientId,testEmails,fetchKeys,clock,localAcceptance:false});
 const held=()=>new Response('Private acceptance unavailable',{status:429,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow','retry-after':'60','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; frame-ancestors 'none'"}});
 const app=async req=>await budget.reserve(hostedRequestBucket(req))?account(req):held();
 return createPrivateHostedGate({origin,invitationDigest,signingKey,entryLimiter:budget.entryLimiter,app,clock,enableSyntheticAcceptance:true});
}
function trackingMarkup(html){
 const bookmarks=searchBookmarksMarkup('',{},'relevance');
 const marker='data-search="{}"';
 if(!bookmarks.includes(marker))throw Error('Saved search markup changed');
 const cleaned=html.replace(deviceDataReviewMarkup(),'').replace(/<section class="tile" id="search-bookmarks" data-search="[^"]*">[\s\S]*?<\/section>/g,section=>{
  if(section.replace(/data-search="[^"]*"/,marker)!==bookmarks)throw Error('Unexpected saved search markup');
  return '';
 });
 if(/id="(?:device-data-review|search-bookmarks)"/.test(cleaned))throw Error('Guest controls still present');
 return cleaned;
}
function buildPrivateAccountApp({origin,db,clientId,testEmails,fetchKeys,clock,localAcceptance}){
 const googleClient=createPrivateGoogleClient({clientId,testEmails,fetchKeys,clock});
 const store=createUserAccountStore({db,clientId,googleClient,codec:createProgress(),clock,pruneOnLoginStart:!localAcceptance});
 const api=guardPrivateAccount(isolatedUserAccountHttp(store,origin,{localAcceptance}));
 const providerHeaders={'cache-control':'no-store','x-robots-tag':'noindex, nofollow','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','cross-origin-opener-policy':'same-origin-allow-popups','content-security-policy':"default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' https://accounts.google.com/gsi/style; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
 const common={...providerHeaders,'cross-origin-opener-policy':'same-origin',
  'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
 const send=(body,type,status=200)=>new Response(body,{status,headers:{...common,'content-type':type}});
 return async req=>{const u=new URL(req.url);if(u.origin!==origin||u.hash||req.headers.has('authorization')||req.headers.get('sec-fetch-site')==='cross-site')return send('Denied','text/plain',403);
 if(u.pathname.startsWith('/account/'))return api(req);
 if(u.search&&['/private-signin','/private-signin.js','/','/private-account.js','/private-account.css'].includes(u.pathname))return send('Denied','text/plain',403);
 if(req.method!=='GET')return send('Denied','text/plain',405);
 if(u.pathname==='/private-signin'||u.pathname==='/private-signin.js'){
  if((req.headers.get('cookie')??'').split(';').some(c=>c.trim().startsWith('__Host-cineorder-user-session=')))
   return send('Return to accounts to check your session.','text/plain',403);
  if(u.pathname.endsWith('.js'))return send(signInClient,'application/javascript; charset=utf-8');
  return new Response(signInPage(clientId),{headers:{...providerHeaders,'content-type':'text/html; charset=utf-8'}});
 }
 if(u.pathname==='/')return send(accountPage(clientId,{localAcceptance}),'text/html; charset=utf-8');
 if(u.pathname==='/private-account.js')return send(accountClient,'application/javascript; charset=utf-8');
 if(u.pathname==='/private-tracking.js')return send(privateTrackingClient,'application/javascript; charset=utf-8');
 if(u.pathname.startsWith('/private-tracking/')){const dest=new URL(u);dest.pathname=u.pathname.slice('/private-tracking'.length);if(dest.pathname.startsWith('//')||dest.pathname.startsWith('/account/')||dest.pathname.startsWith('/private-')||dest.pathname.startsWith('/assets/'))return send('Denied','text/plain',403);const result=await publicPreview.fetch(new Request(dest,{method:'GET'}));if(!result.headers.get('content-type')?.startsWith('text/html'))return send('Denied','text/plain',403);const html=await result.text(),anchor='<script defer src="/assets/foundation.js"></script>';if(html.split(anchor).length!==2)return send('Unavailable','text/plain',503);const banner='<aside role="note"><p>PRIVATE '+(localAcceptance?'LOCAL':'HTTPS')+' ACCOUNT TRACKING — edits automatically save to the signed-in account, not guest storage. Recovery snapshots last only on this page; download backups before bulk changes.</p><button id="check-session" hidden>Check session</button><div id="private-tracking-controls"><p id="private-tracking-status" role="status" aria-live="polite">Checking account…</p><button id="private-tracking-refresh" disabled>Refresh account</button><button id="private-tracking-review" hidden>Download review copies</button><button id="private-tracking-retry" hidden>Check and retry unsaved draft</button><button id="private-tracking-discard" hidden>Discard draft and refresh</button></div> <a data-private-exit href="/">Account and migration</a> · <a data-private-exit href="/title-directory">Exit to guest mode</a></aside>';return new Response(trackingMarkup(html).replace(anchor,'<script defer src="/private-tracking.js"></script>').replace(/<body(?:\s[^>]*)?>/i,m=>m+banner),{status:result.status,headers:result.headers});}
 if(u.pathname==='/private-account.css')return send(accountStyle,'text/css; charset=utf-8');
 // Reuse the original catalogue and guest progress controls under this private origin.
 const response=await publicPreview.fetch(new Request(u,{method:'GET'}));
 if(response.headers.get('content-type')?.startsWith('text/html')){const html=await response.text();const banner='<aside role="note"><p>PRIVATE '+(localAcceptance?'LOCAL':'HTTPS')+' ACCEPTANCE — guest catalogue controls only. <a href="/">Review and synchronize account progress</a>. <a href="/private-tracking/title-directory">Open account tracking (automatic account saves)</a>.</p></aside>';return new Response(html.replace(/<body(?:\s[^>]*)?>/i,m=>m+banner),{status:response.status,headers:response.headers});}return response;};
}
