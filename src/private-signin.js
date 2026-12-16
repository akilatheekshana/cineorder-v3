import {privateTransport} from './private-transport.js';
// Only the test sign-in document loads the provider SDK. No progress model,
// account controls or guest migration code belongs on this page.
export function signInPage(clientId){
 if(!/^\d+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId))throw Error('Invalid client');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in · Cineorder.Top</title><link rel="stylesheet" href="/private-account.css"><script defer src="/private-signin.js"></script></head><body><main data-client="${clientId}"><p class="tag">PRIVATE ACCEPTANCE</p><h1>Sign in to Cineorder.Top</h1><p>Use an approved Google test account and synthetic progress only. Continuing loads Google’s sign-in service. Cineorder checks the verified email against the test list and stores your Google account identifier. Guest progress stays separate.</p><button id="start">Continue with Google</button><div id="google-button"></div><p id="notice" role="status"></p><a href="/">Return to accounts</a></main></body></html>`;
}
export function setupSignIn(doc,view,fetcher){
 const get=id=>doc.getElementById(id),start=get('start'),button=get('google-button');
 const message=text=>{get('notice').textContent=text;};
 let phase='idle',timer;
 function end(){
  phase='closed';view.clearTimeout(timer);button.replaceChildren();start.disabled=true;
 }
 function failed(){
  if(phase==='closed')return;
  end();message('Sign-in could not be confirmed. Return to accounts to check your session before trying again.');
 }
 const post=(path,body)=>fetcher('/account/login/'+path,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
  headers:{'content-type':'application/json'},body:JSON.stringify(body)});
 async function complete(reply){
  if(phase!=='waiting')return;
  phase='finishing';view.clearTimeout(timer);button.replaceChildren();
  try{
   if(typeof reply?.credential!=='string'||!reply.credential.length||reply.credential.length>16384)throw Error();
   const r=await post('finish',{credential:reply.credential});
   if(r.status!==200||!/^[a-f0-9]{64}$/.test(r.headers.get('x-cine-session-context')??'')||(await r.json()).signedIn!==true)throw Error();
   if(phase!=='finishing')return;
   end();view.location.replace('/');
  }catch{failed();}
 }
 start.onclick=async()=>{
  if(phase!=='idle')return;
  phase='loading';start.disabled=true;message('Preparing sign-in…');
  timer=view.setTimeout(failed,300000);
  try{
   const r=await post('start',{});
   if(r.status!==200)throw Error();
   const {nonce}=await r.json();
   if(phase!=='loading')return;
   if(typeof nonce!=='string'||!/^[a-f0-9]{64}$/.test(nonce))throw Error();
   const script=doc.createElement('script');
   await new Promise((resolve,reject)=>{
    script.src='https://accounts.google.com/gsi/client';script.onload=resolve;script.onerror=reject;doc.head.append(script);
   });
   if(phase!=='loading')return;
   phase='waiting';
   const provider=view.google.accounts.id;
   provider.initialize({client_id:doc.querySelector('main').dataset.client,nonce,auto_select:false,ux_mode:'popup',callback:complete});
   provider.renderButton(button,{theme:'outline',size:'large',text:'signin_with'});
   message('Select the approved account. Return to accounts to cancel.');
  }catch{failed();}
 };
 view.addEventListener('pagehide',end);
 view.addEventListener('pageshow',event=>{if(event.persisted)view.location.replace('/');});
}
export const signInClient='('+setupSignIn.toString()+')(document,window,('+privateTransport.toString()+')(fetch,["POST /account/login/start","POST /account/login/finish"],globalThis,{},["/account/login/finish"]));';
