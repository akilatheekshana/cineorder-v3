// Explicit, local transferable list. No accounts, public hosting or progress synchronization.
export function collectionShareModel(){
 const valid=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]{0,127}$/.test(id)&&!['constructor','prototype'].includes(id);
 // Valid share files have exactly two object members and no nested objects.
 // Count member separators outside strings after JSON grammar validation, so
 // duplicate (including escaped) keys cannot disappear in JSON.parse.
 const parse=text=>{
  if(typeof text!=='string'||text.length>70000)throw Error('Invalid list size');
  const v=JSON.parse(text);
  if(!v||Object.getPrototypeOf(v)!==Object.prototype||!Object.hasOwn(v,'schema')||!Object.hasOwn(v,'ids')||v.schema!=='cineorder-shared-list-v1'||Object.keys(v).length!==2||!Array.isArray(v.ids)||!v.ids.length||v.ids.length>500||v.ids.some(id=>!valid(id))||new Set(v.ids).size!==v.ids.length)throw Error('Invalid shared list');
  let members=0,inString=false;
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(inString){if(c==='\\')i++;else if(c==='"')inString=false;}
   else if(c==='"')inString=true;
   else if(c===':'&&++members>2)throw Error('Ambiguous shared list object keys');
  }
  if(members!==2)throw Error('Invalid shared list');
  return v.ids;
 };
 const select=(ids,rows)=>{const known=new Map(rows.map(r=>[r.id,r]));return {known:ids.filter(id=>known.has(id)).map(id=>({id,label:known.get(id).label})),omitted:ids.filter(id=>!known.has(id)).length};};
 const exportList=(ids,rows)=>{const selection=select(ids,rows),text=JSON.stringify({schema:'cineorder-shared-list-v1',ids:selection.known.map(r=>r.id)},null,2);if(selection.known.length)parse(text);return {...selection,text:selection.known.length?text:null};};
 const create=(P,state,id,name,ids,rows)=>{const selection=select(ids,rows);if(!selection.known.length)throw Error('No current catalogue entries');const next=P.collectionChange(state,id,'create',name),collections=P.collections(next);collections.items[id].ids=selection.known.map(r=>r.id);return P.decode(JSON.stringify({...next,cineorderCollectionsV1:collections}));};
 return {parse,select,exportList,create};
}
export function collectionShareMarkup(){return '<details class="tile"><summary>Share a catalogue list file</summary><h3>Export selected collection</h3><p>Only known catalogue title IDs in the selected collection are included, in saved order. No collection name, account, watched status, activity or unknown imported ID is included. The recipient can still see your title choices. Nothing is uploaded or published.</p><p id="share-list-summary" role="status"></p><button type="button" id="share-list-export" disabled>Download shareable list (JSON)</button><h3>Review a shared list</h3><p>A shared list is not a progress backup. Import creates a new private collection of known titles only; your other collections and watched flags remain unchanged. A recovery snapshot protects the change.</p><fieldset id="share-list-fields" disabled><legend>Shared list import</legend><label>List file <input type="file" id="share-list-file" accept=".json,application/json"></label><button type="button" id="share-list-review">Review file</button><label>New collection name <input id="share-list-name" maxlength="80" autocomplete="off"></label><button type="button" id="share-list-import" disabled>Create private collection</button></fieldset><ul id="share-list-preview" class="results"></ul><p id="share-list-status" role="status"></p></details>';}
export function setupCollectionSharing(doc,P,read,apply,download,makeId,ask,model){
 const get=k=>doc.querySelector('#share-list-'+k),fields=get('fields');if(!fields)return ()=>{};
 const summary=get('summary'),exportButton=get('export'),file=get('file'),review=get('review'),name=get('name'),save=get('import'),list=get('preview'),status=get('status');if([summary,exportButton,file,review,name,save,list,status].some(x=>!x))return ()=>{};
 let current=null,currentBase=null,rows=[],epoch=0,draft=null,available=false;
 const selected=()=>file.files?.length===1?file.files[0]:null;
 const clear=message=>{epoch++;draft=null;save.disabled=true;list.replaceChildren();status.textContent=message;};
 const refresh=(members,catalogue,state,raw,busy)=>{rows=catalogue;available=!!state&&!busy;fields.disabled=!available;current=available?model.exportList(members,rows):null;currentBase=raw;summary.textContent=current?current.known.length+' titles included · '+current.omitted+' unavailable entries omitted.':'Collection unavailable.';exportButton.disabled=!current?.text;if(draft&&(!state||raw!==draft.base))clear('Progress changed. Review the list again.');save.disabled=!available||!draft||!draft.ids.length||Object.keys(P.collections(state).items).length>=50;};
 file.addEventListener('change',()=>clear('File changed. Review again.'));
 review.addEventListener('click',async()=>{if(!available)return;clear('');const token=epoch,chosen=selected();try{if(!chosen||chosen.size>70000)throw Error('Choose a shared list of at most 70 KB.');const base=read(),ids=model.parse(await chosen.text());if(token!==epoch||!available||selected()!==chosen||read()!==base)return;const result=model.select(ids,rows);draft={base,file:chosen,ids:result.known.map(r=>r.id)};for(const r of result.known){const li=doc.createElement('li');li.textContent=r.label;list.append(li);}save.disabled=!draft.ids.length||Object.keys(P.collections(P.decode(base)).items).length>=50;status.textContent=result.known.length+' known titles · '+result.omitted+' unavailable entries omitted. '+(save.disabled?'Cannot create collection (empty or limit reached).':'Review the list and choose a new collection name.');}catch(e){if(token===epoch)clear(e.message||'Invalid list.');}});
 exportButton.addEventListener('click',()=>{if(!current?.text||!available)return;try{if(read()!==currentBase){status.textContent='Progress changed. Refresh the collection before exporting.';return;}download(current.text,'cineorder-shared-list.json');status.textContent='List download requested. Share only intentionally.';}catch{status.textContent='Download failed.';}});
 save.addEventListener('click',async()=>{
  if(!available||!draft?.ids.length||save.disabled)return;
  const item=draft,reviewedName=name.value.trim();
  const stillReviewed=()=>draft===item&&selected()===item.file&&name.value.trim()===reviewedName&&read()===item.base;
  try{
   if(!stillReviewed()){clear('Progress or file changed. Review again.');return;}
   const id=makeId(),next=model.create(P,P.decode(item.base),id,reviewedName,item.ids,rows);
   if(!ask('Create a new private collection from this list?'))return;
   if(!stillReviewed()){if(draft===item)clear('Progress, file or name changed. Review again.');return;}
   const ok=await apply(item.base,next,id,stillReviewed);
   if(ok){if((!draft||draft===item)&&selected()===item.file&&name.value.trim()===reviewedName){file.value='';name.value='';clear('Shared list saved as a new private collection.');}}
   else if(draft===item)clear('Collection not created. Review again.');
  }catch(e){if(draft===item)status.textContent=e.message||'Unable to create collection.';}
 });
 clear('No shared list reviewed.');return refresh;
}
export const collectionSharingClient=collectionShareModel.toString()+'\n'+setupCollectionSharing.toString()+'\nconst paintCollectionShare=setupCollectionSharing(document,P,()=>localStorage.getItem(key),async(base,next,id,stillReviewed)=>{const ok=await operation(()=>{if(!stillReviewed())throw Error("Shared list selection changed. Review again.");return P.commit(localStorage,base,next,{bulk:true});});if(ok){const panel=$("#collection-select");if(panel)panel.value=id;paintCollections(JSON.parse($("#progress-dashboard").dataset.catalogue));}return ok;},download,()=>"collection-"+crypto.randomUUID(),msg=>confirm(msg),collectionShareModel());';
