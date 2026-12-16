import {createProgress} from './progress-source.js';
import {accountSnapshot,accountWriteReceipt} from './private-sync-receipts.js';
import {reconcileProgressModel} from './progress-reconciliation.js';
import {privateCatalogue,independentMigration,catalogueEdit} from './private-catalogue-sync.js';
// Private-only browser script. No background uploads, browser account caches or
// mutations of the guest storage. Session context is not an authentication token.
export function setupPrivateSync(doc,P,inventory,migrate,reconcile,edit,fetcher,view=globalThis){
 const $=id=>doc.getElementById(id),status=t=>{$('status').textContent=t;},root=doc.querySelector('main');
 let current=null,context=null,draft=null,base=null,review=null,busy=false,pending=false,expiredContext=null,uncertain=false,closed=false;
 const post=(path,body,ctx=context)=>fetcher(path,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'content-type':'application/json',...(ctx?{'x-cine-session-context':ctx}:{})},body:JSON.stringify(body)});
 const option=(value,label)=>{const o=doc.createElement('option');o.value=value;o.textContent=label;return o;};
 const resetReview=()=>{review=null;$('conflicts').replaceChildren();$('review').hidden=true;$('consent').checked=false;};
 function reset(){uncertain=false;current=null;context=null;draft=null;base=null;resetReview();$('backup').value='';$('confirmation').value='';$('revision').textContent='';$('summary').textContent='';$('selection').textContent='';$('account').hidden=true;$('login').hidden=!!expiredContext;$('clear-session').hidden=!expiredContext;$('google-button').replaceChildren();}
 const update=()=>{for(const id of ['login','clear-session','refresh','export','account-export','revoke-sessions','export-draft','logout','delete','backup','guest','compare','guide','title','episode','field','value','edit','discard','resolve','consent','confirmation'])$(id).disabled=closed||busy||uncertain&&['delete','backup','guest','compare','guide','title','episode','field','value','edit','discard','resolve','consent','confirmation'].includes(id);$('save').disabled=closed||busy||uncertain||!draft||!current||!$('consent').checked||!!review;};
 const task=async fn=>{if(busy||closed)return;busy=true;update();try{await fn();}catch{if(!closed)status(uncertain?'Save outcome unconfirmed. Refresh to compare the account with your retained draft, or download it. No retry.':'Operation denied or unavailable. No automatic retry or guest overwrite.');}finally{busy=false;update();}};
 const read=async(check=true)=>{const r=await fetcher('/account/progress',{credentials:'same-origin',cache:'no-store',headers:check&&context?{'x-cine-session-context':context}:{}});if(closed)return null;const ctx=r.headers.get('x-cine-session-context');if(r.status===403){expiredContext=/^[a-f0-9]{64}$/.test(ctx??'')?ctx:null;reset();status('Session unavailable or changed. Reload to use a different account.');return null;}if(check&&context&&ctx!==context&&/^[a-f0-9]{64}$/.test(ctx??'')){reset();status('Session changed. Reload before continuing.');return null;}if(!r.ok||!/^[a-f0-9]{64}$/.test(ctx??'')||check&&context&&ctx!==context)throw Error('Invalid session');const data=accountSnapshot(P,await r.json());if(closed)return null;context=ctx;return data;};
 const summary=text=>{const v=P.parseBackup(text),t=P.tracking(v);return v.watched.length+' watched titles · '+t.episodes.length+' episodes · '+v.saved.length+' saved guides · '+Object.keys(t.statuses).length+' viewing statuses · '+Object.keys(P.routes(v).items).length+' custom orders · '+Object.keys(P.collections(v).items).length+' collections';};
 function paint(){if(!current)return;$('account').hidden=false;$('login').hidden=true;$('clear-session').hidden=true;$('revision').textContent='Account revision '+current.revision+(draft?' · Unsaved draft':'');$('summary').textContent=summary(draft??current.backup);paintValue();}
 function install(data){uncertain=false;current=data;base=null;draft=null;resetReview();$('backup').value='';$('selection').textContent='';paint();}
 function paintTitle(){const g=inventory.find(x=>x.id===$('guide').value);$('title').replaceChildren(...(g?.titles??[]).map(t=>option(t.id,t.label)));paintEpisode();}
 function paintEpisode(){const g=inventory.find(x=>x.id===$('guide').value),t=g?.titles.find(x=>x.id===$('title').value);$('episode').replaceChildren(...(t?.episodes??[]).map(e=>option(e.id,e.label)));paintValue();}
 function paintValue(){if(!current)return;const v=P.parseBackup(draft??current.backup),t=P.tracking(v),field=$('field').value,g=$('guide').value,id=$('title').value,ep=$('episode').value;let opts,selected;if(field==='status'){opts=[['','No status'],['planned','Planned'],['watching','Watching'],['paused','Paused'],['dropped','Dropped']];selected=t.statuses[id]??'';}else if(field==='orders'){opts=[['release','Release'],['chronological','Chronological']];selected=v.orders[g]??'release';}else{opts=[['true','Yes'],['false','No']];selected=String(field==='title'?v.watched.includes(id):field==='episode'?t.episodes.includes(ep):v.saved.includes(g));}$('value').replaceChildren(...opts.map(([a,b])=>option(a,b)));$('value').value=selected;}
 $('guide').replaceChildren(...inventory.map(g=>option(g.id,g.label)));paintTitle();$('guide').onchange=paintTitle;$('title').onchange=paintEpisode;$('episode').onchange=paintValue;$('field').onchange=paintValue;
 const beginDraft=text=>{if(!base)base={...current};draft=text;$('consent').checked=false;paint();};
 function renderReview(mode,local,remote,common){const build=choices=>mode==='migration'?migrate(P,local,remote,choices):reconcile(P,common,local,remote,choices,true);const r=build({});if(r.conflicts.length>100)throw Error('Too many conflicts');resetReview();draft=null;review={build,rows:[],staged:mode==='concurrent'?local:null};$('review').hidden=false;for(const c of r.conflicts){const label=doc.createElement('label'),s=doc.createElement('select');label.textContent=c.path.join(' / ')+' ';s.append(option('','Choose a value'));for(const [i,k] of ['base','local','remote'].entries()){if(k==='base'&&mode==='migration')continue;const a=c.alternatives[i];const value=a.present?JSON.stringify(a.value):'(absent)';s.append(option(k,(k==='local'?'Guest / your draft':k==='remote'?'Current account':'Previous shared version')+': '+value.slice(0,1000)+(value.length>1000?'… inspect original backup':'')));}label.append(s);$('conflicts').append(label);review.rows.push({key:c.key,s});}status(r.conflicts.length+' conflicts. Review every value, then validate. No data changed.');paint();}
 $('resolve').onclick=()=>task(async()=>{if(uncertain||!review||review.blocked)return;const r=review.build(Object.fromEntries(review.rows.filter(x=>x.s.value).map(x=>[x.key,x.s.value])));if(!r.candidate){status('Resolve all conflicts or reduce the combined backup.');return;}resetReview();base={...current};beginDraft(r.candidate);status('Reviewed draft ready. Explicit save is required.');});
 $('login').onclick=()=>task(async()=>{if(pending||context)return;const r=await post('/account/login/start',{},null);if(closed||!r.ok)throw Error();const c=await r.json();if(!/^[a-f0-9]{64}$/.test(c.nonce))throw Error();if(!globalThis.google?.accounts?.id){await new Promise((resolve,reject)=>{const s=doc.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=resolve;s.onerror=reject;doc.head.append(s);});}if(closed)return;pending=true;$('login').hidden=true;globalThis.google.accounts.id.initialize({client_id:root.dataset.client,nonce:c.nonce,auto_select:false,ux_mode:'popup',callback:reply=>task(async()=>{pending=false;try{if(typeof reply.credential!=='string')throw Error();const result=await post('/account/login/finish',{credential:reply.credential},null);if(closed||!result.ok)throw Error();context=result.headers.get('x-cine-session-context');if(!/^[a-f0-9]{64}$/.test(context??''))throw Error();const data=await read();if(data){install(data);$('google-button').replaceChildren();status('Signed in. Account data loaded.');}}catch{reset();throw Error();}})});globalThis.google.accounts.id.renderButton($('google-button'),{theme:'outline',size:'large',text:'signin_with'});status('Choose your approved test account. Reload if cancelled.');});
 async function endSession(action,ctx){
  if(!ctx)return;
  const deleting=action==='delete';
  if((draft||review)&&!view.confirm('This clears your unsaved draft. Download it first if you need a copy. Continue?'))return;
  try{
   const r=await post('/account/'+action,deleting?{confirmation:'DELETE MY ACCOUNT'}:{},ctx);
   if(closed)return;
   if(r.status!==200||r.headers.get('x-cine-session-context')!==ctx)throw Error();
   const receipt=await r.json();
   if(deleting?receipt.deleted!==true:receipt.signedIn!==false)throw Error();
   if(!closed)status(deleting?'Test account deleted.':'Signed out. Account draft cleared.');
  }catch{
   if(!closed)status(deleting?'Account deletion unconfirmed. Reload to check before trying again.':'Sign-out unconfirmed. Reload to check your session.');
  }finally{
   expiredContext=null;reset();
   globalThis.google?.accounts?.id?.disableAutoSelect?.();
  }
 }
 $('clear-session').onclick=()=>task(()=>endSession('logout',expiredContext));
 $('refresh').onclick=()=>task(async()=>{if(uncertain){const staged=draft,previous=base;if(!staged||!previous)throw Error();const r=await read();if(!r)return;
 if(r.revision<previous.revision||r.revision===previous.revision&&r.raw!==accountSnapshot(P,previous).raw)throw Error('Unexpected revision');
 if(r.revision===previous.revision+1&&r.raw===JSON.stringify(P.parseBackup(staged))){install(r);status('Refreshed account matches the submitted draft. No retry was made.');return;}
 current=r;try{renderReview('concurrent',staged,r.backup,previous.backup);uncertain=false;base=null;status('Account refreshed after unconfirmed save. Review the common-base comparison before explicitly saving.');}catch{draft=staged;base=previous;throw Error('Review unavailable');}return;}
 if(draft||review){status('Discard or save your draft before refreshing.');return;}const r=await read();if(r){if(current&&(r.revision<current.revision||r.revision===current.revision&&r.raw!==accountSnapshot(P,current).raw))throw Error('Unexpected revision');install(r);status('Account copy refreshed.');}});
 $('edit').onclick=()=>task(async()=>{if(uncertain||!current||review)return;const field=$('field').value,val=$('value').value;beginDraft(edit(P,inventory,draft??current.backup,{guide:$('guide').value,title:$('title').value,id:$('episode').value,field,value:['title','episode','saved'].includes(field)?val==='true':val}));status('Catalogue edit staged, not uploaded.');});
 $('guest').onclick=()=>task(async()=>{if(uncertain||!current||draft||review)return;const raw=globalThis.localStorage.getItem(P.key);if(raw===null){status('No guest data exists on this private origin. Use an exported backup instead.');return;}const guest=P.encodeBackup(P.decode(raw));renderReview('migration',guest,current.backup,null);status('Guest data read locally. Review the additive draft; no guest data was changed.');});
 $('backup').onchange=()=>{if(uncertain||review||draft){$('backup').value='';return;}resetReview();$('selection').textContent=$('backup').files[0]?.name??'';update();};
 $('compare').onclick=()=>task(async()=>{if(uncertain||!current||draft||review)return;const f=$('backup').files[0];if(!f||f.size>1000000)throw Error();const text=await f.text();if(closed||$('backup').files[0]!==f)throw Error();renderReview('migration',text,current.backup,null);});
 $('discard').onclick=()=>task(async()=>{if(current&&!uncertain){install(current);status('Draft and review discarded.');}});
 $('consent').onchange=update;
 $('save').onclick=()=>task(async()=>{if(uncertain||!draft||!current||!base||review||!$('consent').checked)return;const staged=draft,previous=base,ctx=context;uncertain=true;$('consent').checked=false;const r=await fetcher('/account/progress',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'content-type':'application/json','if-match':String(previous.revision),'x-cine-session-context':ctx},body:staged});if(closed)return;if(r.status===403){expiredContext=null;reset();status('Session changed or write denied. No automatic retry.');return;}const received=r.headers.get('x-cine-session-context');if(received!==ctx&&/^[a-f0-9]{64}$/.test(received??'')){reset();status('Session changed. Reload before continuing.');return;}if(received!==ctx||(!r.ok&&r.status!==409))throw Error();const payload=await r.json();if(closed)return;const data=accountSnapshot(P,payload);accountWriteReceipt(P,payload,r.status,previous.revision,staged);uncertain=false;if(r.status===409){current=data;try{renderReview('concurrent',staged,data.backup,previous.backup);}catch{resetReview();review={blocked:true};draft=staged;base=previous;$('review').hidden=false;status('Conflict exceeds interactive review limits. Download your unsaved draft before discarding; do not retry it automatically.');paint();return;}base=null;status('Another device saved first. Review the genuine common-base comparison; no overwrite occurred.');return;}install(data);status('Account changes saved. Guest data remains unchanged.');});
 $('export-draft').onclick=()=>task(async()=>{const copy=draft??review?.staged;if(!copy)return;const data=await read();if(!data)return;const url=URL.createObjectURL(new Blob([copy],{type:'application/json'})),a=doc.createElement('a');a.href=url;a.download='cineorder-unsaved-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 $('export').onclick=()=>task(async()=>{const data=await read();if(!data)return;const url=URL.createObjectURL(new Blob([data.backup],{type:'application/json'})),a=doc.createElement('a');a.href=url;a.download='cineorder-account-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Current account backup downloaded. Import it through the guest Data vault only if you choose.');});
 $('account-export').onclick=()=>task(async()=>{
  if(!context)return;
  const ctx=context,r=await post('/account/export',{});
  if(closed)return;
  const received=r.headers.get('x-cine-session-context');
  if(received!==ctx&&/^[a-f0-9]{64}$/.test(received??'')){reset();status('Session changed. Reload before continuing.');return;}
  if(r.status!==200||received!==ctx){status('Private export unavailable. Check your session and sign in again after saving your draft.');return;}
  const data=await r.json();
  if(closed||context!==ctx||data.format!=='cineorder-account-v1'||!data.account?.id||!data.account.googleSubject)return;
  accountSnapshot(P,{revision:data.progress.revision,backup:JSON.stringify(data.progress.backup)});
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=doc.createElement('a');
  a.href=url;a.download='cineorder-private-account.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  status('Private export requested. Keep the file secure.');
 });
 $('revoke-sessions').onclick=()=>task(async()=>{
  if(!context||!view.confirm('Sign out on every device? This clears the current in-memory draft. Download unsaved changes first.'))return;
  const ctx=context;
  try{
   const r=await post('/account/revoke-sessions',{confirmation:'SIGN OUT EVERYWHERE'});
   if(r.status!==200||r.headers.get('x-cine-session-context')!==ctx||(await r.json()).revoked!==true)throw Error();
   if(!closed)status('All account sessions signed out.');
  }catch{if(!closed)status('Sign-out on all devices unconfirmed. Reload and sign in again to check.');}
  finally{expiredContext=null;reset();}
 });
 $('logout').onclick=()=>task(()=>endSession('logout',context));
 $('delete').onclick=()=>task(()=>{
  if(!uncertain&&$('confirmation').value==='DELETE MY ACCOUNT')return endSession('delete',context);
 });
 view.addEventListener?.('pagehide',()=>{closed=true;pending=false;expiredContext=null;reset();status('Account page closed. Reload to view account data.');update();});
 view.addEventListener?.('pageshow',e=>{if(e.persisted)view.location?.reload();});
 view.addEventListener?.('beforeunload',e=>{if(busy||draft||review||uncertain){e.preventDefault();e.returnValue='';}});
 update();return task(async()=>{const data=await read(false);if(data){install(data);status('Account copy loaded.');}});
}
// Serialize lexical dependencies explicitly; no dynamic eval in the browser.
export const catalogueSyncClient=`(()=>{const reconcile=${reconcileProgressModel.toString()},accountSnapshot=${accountSnapshot.toString()},accountWriteReceipt=${accountWriteReceipt.toString()};(${setupPrivateSync.toString()})(document,(${createProgress.toString()})(),${JSON.stringify(privateCatalogue)},${independentMigration.toString().replace('reconcileProgressModel(P,','reconcile(P,')},reconcile,${catalogueEdit.toString()},fetch);})();`;
