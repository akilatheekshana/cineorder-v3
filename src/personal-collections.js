import {collectionShareMarkup} from "./collection-sharing.js";
import {privateRoutePlanMarkup} from "./private-route-plan.js";
// Named, private collections stored in the existing versioned progress document.
export const collectionsMarkup='<section class="personal-collections" aria-labelledby="collections-heading"><h2 id="collections-heading" tabindex="-1">My collections</h2><p>Create private lists across local universes. Collection membership is independent of watched status and watch orders. Lists are included in progress backups; nothing is shared publicly.</p><div class="collection-controls"><label>Collection <select id="collection-select" disabled></select></label><label>Collection name <input id="collection-name" maxlength="80" autocomplete="off" disabled></label><button type="button" id="collection-create" disabled>Create collection</button><button type="button" id="collection-rename" disabled>Rename selected collection</button><button type="button" id="collection-delete" disabled>Delete selected collection</button><label>Add title or season <select id="collection-add-select" disabled></select></label><button type="button" id="collection-add" disabled>Add selected title</button><label>Reorder or remove entry <select id="collection-remove-select" disabled></select></label><button type="button" id="collection-move-up" disabled>Move selected entry up</button><button type="button" id="collection-move-down" disabled>Move selected entry down</button><button type="button" id="collection-remove" disabled>Remove selected entry</button></div><p id="collection-count" role="status"></p><p id="collection-feedback" role="status"></p><ul id="collection-items" class="results"></ul>'+privateRoutePlanMarkup(true)+collectionShareMarkup()+'</section>';
export const collectionsClient=`function paintCollections(rows){
 const panel=$('#collection-select');if(!panel)return;
 const list=$('#collection-items'),name=$('#collection-name'),add=$('#collection-add-select'),remove=$('#collection-remove-select'),count=$('#collection-count');
 const model=state?P.collections(state).items:{},ids=Object.keys(model),chosen=ids.includes(panel.value)?panel.value:(ids[0]||'');
 const previousAdd=add.value,previousRemove=remove.value,entry=chosen?model[chosen]:null,members=entry?.ids||[],known=new Map(rows.map(r=>[r.id,r]));
 const options=(el,choices,selected)=>{el.replaceChildren();for(const [value,label] of choices){const o=document.createElement('option');o.value=value;o.textContent=label;el.append(o);}el.value=choices.some(x=>x[0]===selected)?selected:(choices[0]?.[0]||'');};
 const label=id=>known.has(id)?known.get(id).label+' · '+known.get(id).universe:'Unavailable catalogue entry · '+id;
 options(panel,ids.map(id=>[id,model[id].name]),chosen);
 options(add,rows.filter(r=>!members.includes(r.id)).map(r=>[r.id,label(r.id)]),previousAdd);
 options(remove,members.map(id=>[id,label(id)]),previousRemove);
 const position=members.indexOf(remove.value),active=!!state&&!busy;panel.disabled=!active||!ids.length;name.disabled=!active;
 for(const [id,on] of [['#collection-create',ids.length<50],['#collection-rename',!!entry],['#collection-delete',!!entry],['#collection-add',!!entry&&!!add.value&&members.length<500],['#collection-remove',!!entry&&!!remove.value],['#collection-move-up',!!entry&&position>0],['#collection-move-down',!!entry&&position>=0&&position<members.length-1]])enable(id,active&&on);
 add.disabled=!active||!entry||!add.value||members.length>=500;remove.disabled=!active||!entry||!remove.value;
 list.replaceChildren();count.textContent=!state?'Collections unavailable.':ids.length+' / 50 collections'+(entry?' · '+entry.name+' · '+members.length+' / 500 entries':'');
 if(!members.length){const li=document.createElement('li');li.textContent=!state?'Recover your progress in the data vault.':entry?'This collection is empty.':'Create a named collection to begin.';list.append(li);}
 const plan=collectionPlanInputs(rows,state?rows.filter(r=>derived(state,r.id).complete).map(r=>r.id):[],state?P.tracking(state).episodes:[]);
 paintPrivateRoutePlan(members,plan.items,plan.completed,active&&!!entry,true);
 paintCollectionShare(members,rows,state,raw,busy);
 for(const id of members){const li=document.createElement('li'),r=known.get(id);if(r){const a=document.createElement('a');a.href='/title/'+encodeURIComponent(id);a.textContent=r.label;li.append(a);const p=document.createElement('p');p.className='muted';p.textContent=r.universe;li.append(p);}else li.textContent=label(id);list.append(li);}
}
function editCollection(action){
 const panel=$('#collection-select');if(!panel||!state||busy)return;
 const feedback=$('#collection-feedback'),name=$('#collection-name'),base=raw;let id=panel.value,value=name.value.trim();
 if(action==='create'){if(typeof crypto==='undefined'||typeof crypto.randomUUID!=='function'){feedback.textContent='Secure collection ID creation is unavailable in this browser.';return;}id='collection-'+crypto.randomUUID();}
 if(action==='add')value=$('#collection-add-select').value;
 if(['remove','move-up','move-down'].includes(action))value=$('#collection-remove-select').value;
 if(action==='delete'&&!confirm('Delete this collection only? Your watched progress and other lists will stay unchanged.'))return;
 feedback.textContent='';
 return operation(()=>{const current=localStorage.getItem(key);if(current!==base)throw Error('Collections changed in another tab. Review again.');const v=P.decode(current);if(action==='add'){const rows=JSON.parse($('#progress-dashboard').dataset.catalogue);if(!rows.some(r=>r.id===value))throw Error('Choose a current catalogue title.');}P.commit(localStorage,current,P.collectionChange(v,id,action,value),{bulk:['delete','remove','move-up','move-down'].includes(action)});}).then(ok=>{if(ok){if(action==='create'){panel.value=id;}if(action==='create'||action==='rename')name.value='';paintCollections(JSON.parse($('#progress-dashboard').dataset.catalogue));}feedback.textContent=ok?'Collection updated.':'Collection not changed; see progress message.';});
}
`;
