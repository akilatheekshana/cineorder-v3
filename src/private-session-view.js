// Only a matching, active session can reveal a backgrounded account page.
// Transient errors keep the draft in memory and the private view concealed.
export function protectSessionView(doc,view,fetcher,context,deny,resumed=()=>{},contentId='private-content'){
 const content=doc.getElementById(contentId),button=doc.getElementById('check-session');
 if(!content||!button)throw Error('Private session controls missing');
 let epoch=0,closed=false,checking=false;
 function cover(){
  epoch++;checking=false;content.hidden=true;content.inert=true;button.hidden=true;
 }
 async function check(){
  if(closed||checking||doc.hidden)return;
  const ctx=context();
  if(!ctx)return;
  cover();const current=epoch;
  checking=true;button.disabled=true;button.hidden=false;button.textContent='Checking session…';
  let response;
  try{
   response=await fetcher('/account/progress',{method:'HEAD',credentials:'same-origin',cache:'no-store',redirect:'error',
    headers:{'x-cine-session-context':ctx}});
  }catch{}
  if(closed||current!==epoch)return;
  checking=false;
  if(doc.hidden||context()!==ctx){cover();return;}
  const received=response?.headers.get('x-cine-session-context');
  if(response?.status===403||(/^[a-f0-9]{64}$/.test(received??'')&&received!==ctx)){
   cover();closed=true;deny();return;
  }
  if(response?.status!==204||received!==ctx){
   button.disabled=false;button.textContent='Account hidden. Retry session check';return;
  }
  content.hidden=false;content.inert=false;button.hidden=true;resumed();
 }
 button.onclick=check;
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)cover();else check();});
 view.addEventListener('focus',()=>{if(content.hidden)check();});
 view.addEventListener('pagehide',()=>{closed=true;cover();});
 if(doc.hidden)cover();
}
