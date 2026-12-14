// Explicit reduced backup copy; never modifies stored progress or recovery data.
export function portableProgress(P,state,selection){
 const labels={watched:'Watched titles',episodes:'Watched episodes',saved:'Saved guides',orders:'Order preferences',statuses:'Viewing statuses',routes:'Custom routes',collections:'Personal collections'};
 if(!Array.isArray(selection)||!selection.length||new Set(selection).size!==selection.length||selection.some(k=>!Object.hasOwn(labels,k)))throw Error('Choose at least one valid data category.');
 const v=P.decode(JSON.stringify(state)),t=P.tracking(v),r=P.routes(v),c=P.collections(v),has=k=>selection.includes(k),out=P.empty();
 if(has('watched'))out.watched=[...v.watched];if(has('saved'))out.saved=[...v.saved];if(has('orders'))out.orders={...v.orders};
 if(has('episodes')||has('statuses'))out.cineorderV3={version:1,episodes:has('episodes')?[...t.episodes]:[],statuses:has('statuses')?{...t.statuses}:{},activity:{}};
 if(has('routes'))out.cineorderRoutesV1={version:1,items:Object.fromEntries(Object.entries(r.items).map(([id,ids])=>[id,[...ids]]))};
 if(has('collections'))out.cineorderCollectionsV1={version:1,items:Object.fromEntries(Object.entries(c.items).map(([id,item])=>[id,{name:item.name,ids:[...item.ids]}]))};
 const totals={watched:v.watched.length,episodes:t.episodes.length,saved:v.saved.length,orders:Object.keys(v.orders).length,statuses:Object.keys(t.statuses).length,routes:Object.keys(r.items).length,collections:Object.keys(c.items).length};
 const text=P.encodeBackup(out);P.parseBackup(text);
 return {text,counts:Object.keys(labels).map(k=>({label:labels[k],available:totals[k],included:has(k)?totals[k]:0,selected:has(k)})),activityOmitted:Object.keys(t.activity).length};
}
export function portableProgressMarkup(){
 const choices=[['watched','Watched titles'],['episodes','Watched episodes'],['saved','Saved guides'],['orders','Order preferences'],['statuses','Viewing statuses'],['routes','Custom routes'],['collections','Personal collections (includes list names and membership)']];
 return '<details class="tile vault"><summary>Export a reduced progress copy</summary><h3>Choose what to transfer</h3><p>This optional version 1 JSON copy omits recent activity timestamps, unknown extension fields, recovery snapshots and theme preferences. It does not anonymize viewing choices or collection names. Keep the full backup for recovery. Importing this reduced copy using Replace would remove omitted categories from the destination; Merge combines selected records using the existing rules.</p><fieldset id="portable-fields" disabled><legend>Include in the reduced copy</legend>'+choices.map(([id,label])=>'<label><input type="checkbox" id="portable-'+id+'"'+(['watched','episodes'].includes(id)?' checked':'')+'> '+label+'</label>').join(' ')+'<p><button type="button" id="portable-preview">Review selected categories</button></p></fieldset><div id="portable-review" hidden><p>Counts only; individual titles and names are not displayed here.</p><ul id="portable-counts"></ul><button type="button" id="portable-download" disabled>Download reduced copy (JSON)</button></div><p id="portable-status" role="status"></p></details>';
}
export function setupPortableProgress(doc,win,P,read,download,build){
 const get=k=>doc.querySelector('#portable-'+k),fields=get('fields');if(!fields)return;
 const keys=['watched','episodes','saved','orders','statuses','routes','collections'],controls=keys.map(get),preview=get('preview'),review=get('review'),counts=get('counts'),button=get('download'),status=get('status');
 if(controls.some(x=>!x)||!preview||!review||!counts||!button||!status)return;
 let draft=null;const chosen=()=>keys.filter((k,i)=>controls[i].checked);
 const clear=message=>{draft=null;review.hidden=true;counts.replaceChildren();button.disabled=true;status.textContent=message;};
 for(const c of controls)c.addEventListener('change',()=>clear('Selection changed. Review again before downloading.'));
 preview.addEventListener('click',()=>{clear('');try{const raw=read(),selection=chosen(),result=build(P,P.decode(raw),selection);draft={raw,selection,result};for(const row of result.counts){const li=doc.createElement('li');li.textContent=row.label+': '+row.included+' of '+row.available+' included'+(row.selected?'':' (not selected)');counts.append(li);}const activity=doc.createElement('li');activity.textContent=result.activityOmitted+' recent activity records omitted; extension fields excluded.';counts.append(activity);review.hidden=false;button.disabled=false;status.textContent='Reduced copy ready for review. No progress changed.';}catch{clear('Unable to prepare a reduced copy. Choose categories and check that local progress is readable.');}});
 button.addEventListener('click',()=>{try{if(!draft||read()!==draft.raw||JSON.stringify(chosen())!==JSON.stringify(draft.selection)){clear('Progress or selection changed. Review again before downloading.');return;}download(draft.result.text,'cineorder-reduced-progress.json');status.textContent='Reduced copy download requested. No progress changed.';}catch{clear('Download unavailable. Review again before trying.');}});
 win.addEventListener('storage',e=>{if(e.key===P.key||e.key===null)clear('Local progress changed. Review again before downloading.');});
 clear('No reduced copy prepared.');fields.disabled=false;
}
export const portableProgressClient=portableProgress.toString()+'\n'+setupPortableProgress.toString()+'\nsetupPortableProgress(document,window,P,()=>localStorage.getItem(key),download,portableProgress);';
