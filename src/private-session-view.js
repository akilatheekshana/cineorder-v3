// Only a matching, active session can reveal a backgrounded account page.
// Transient errors keep the draft in memory and the private view concealed.
export function protectSessionView(doc,view,fetcher,context,deny,resumed=()=>{},contentId='private-content'){
 const content=doc.getElementById(contentId),button=doc.getElementById('check-session');
 if(!content||!button)throw Error('Private session controls missing');
 const controls=contentId==='main'?doc.getElementById('private-tracking-controls'):null;
 let epoch=0,closed=false,checking=false,channel;
 function disconnect(){try{channel?.close();}catch{}}
 function conceal(hidden){
  content.hidden=hidden;content.inert=hidden;
  if(controls){controls.hidden=hidden;controls.inert=hidden;}
 }
 function cover(){
  epoch++;checking=false;conceal(true);button.hidden=true;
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
   cover();closed=true;disconnect();deny();return;
  }
  if(response?.status!==204||received!==ctx){
   button.disabled=false;button.textContent='Account hidden. Retry session check';return;
  }
  conceal(false);button.hidden=true;resumed();
 }
 button.onclick=check;
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)cover();else check();});
 view.addEventListener('focus',()=>{if(context())check();});
 try{
  channel=new view.BroadcastChannel('cineorder-private-session-v1');
  channel.onmessage=event=>{
   if(closed||event.data!=='recheck'||!context())return;
   // Invalidate even a pending HEAD. Its answer may predate a sign-out.
   cover();if(!doc.hidden)check();
  };
 }catch{}
 view.addEventListener('pagehide',()=>{closed=true;disconnect();cover();});
 if(doc.hidden)cover();
}
