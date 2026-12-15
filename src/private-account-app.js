import {createProgress} from './progress-source.js';
import {createPrivateGoogleClient} from './google-private-verifier.js';
import {createUserAccountStore} from './user-account-store.js';
import {isolatedUserAccountHttp} from './user-account-http.js';
import publicPreview from './worker.js';
import {accountPage,accountClient,accountStyle} from './private-account-interface.js';
// Explicitly local-only candidate, never imported by src/worker.js. No public
// Worker configuration, real database binding, or credentials are included.
export function createPrivateAccountApp({db,clientId,testEmails,enableLocalAcceptance=false,fetchKeys,clock}){
 if(enableLocalAcceptance!==true)throw Error('Private acceptance not enabled');
 const origin='http://localhost:8787';
 const googleClient=createPrivateGoogleClient({clientId,testEmails,fetchKeys,clock});
 const store=createUserAccountStore({db,clientId,googleClient,codec:createProgress(),clock});
 const api=isolatedUserAccountHttp(store,origin,{localAcceptance:true});
 const common={'cache-control':'no-store','x-robots-tag':'noindex, nofollow','x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-frame-options':'DENY','cross-origin-opener-policy':'same-origin-allow-popups','content-security-policy':"default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' https://accounts.google.com/gsi/style; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"};
 const send=(body,type,status=200)=>new Response(body,{status,headers:{...common,'content-type':type}});
 return async req=>{const u=new URL(req.url);if(u.origin!==origin||u.hash||req.headers.has('authorization')||req.headers.get('sec-fetch-site')==='cross-site')return send('Denied','text/plain',403);
 if(u.pathname.startsWith('/account/'))return api(req);
 if(u.search&&['/','/private-account.js','/private-account.css'].includes(u.pathname))return send('Denied','text/plain',403);
 if(req.method!=='GET')return send('Denied','text/plain',405);
 if(u.pathname==='/')return send(accountPage(clientId),'text/html; charset=utf-8');
 if(u.pathname==='/private-account.js')return send(accountClient,'application/javascript; charset=utf-8');
 if(u.pathname==='/private-account.css')return send(accountStyle,'text/css; charset=utf-8');
 // Reuse the original catalogue and guest progress controls under this private origin.
 const response=await publicPreview.fetch(new Request(u,{method:'GET'}));
 if(response.headers.get('content-type')?.startsWith('text/html')){const html=await response.text();const banner='<aside role="note"><p>PRIVATE LOCAL ACCEPTANCE — guest catalogue controls only. <a href="/">Review and synchronize account progress</a>.</p></aside>';return new Response(html.replace(/<body(?:\s[^>]*)?>/i,m=>m+banner),{status:response.status,headers:response.headers});}return response;};
}
