import catalogue from './catalogue.js';
import {episodes} from './editorial.js';
import {reconcileProgressModel} from './progress-reconciliation.js';
export const privateCatalogue=Object.freeze(catalogue.filter(g=>!g.url).map(g=>({id:g.id,label:g.name,titles:g.entries.map(e=>({id:e.id,label:e.title,episodes:episodes.filter(x=>x.parentId===e.id).map(x=>({id:x.id,label:x.label+(x.name?' — '+x.name:'')}))}))})));
// Initial migration has no shared ancestry: union positive membership, never infer
// deletions, and require an explicit choice for every differing shared map entry.
export function independentMigration(P,guestText,accountText,choices={}){
 const allowed=(v,keys)=>Object.keys(v).every(k=>keys.includes(k));
 const normalize=text=>{const v=P.parseBackup(text);if(!allowed(v,['watched','saved','orders','cineorderV3','cineorderRoutesV1','cineorderCollectionsV1']))throw Error('Unsupported backup extension');const t=P.tracking(v),r=P.routes(v),c=P.collections(v);if(!allowed(t,['version','episodes','statuses','activity'])||!allowed(r,['version','items'])||!allowed(c,['version','items'])||Object.values(c.items).some(x=>!allowed(x,['name','ids'])))throw Error('Unsupported backup extension');return {...v,cineorderV3:t,cineorderRoutesV1:r,cineorderCollectionsV1:c};};
 const guest=normalize(guestText),account=normalize(accountText),empty=normalize(P.encodeBackup(P.empty()));
 // An empty comparison baseline is only a model for additive migration, not
 // a historical checkpoint. Every conflicting shared value must be reviewed.
 const result=reconcileProgressModel(P,P.encodeBackup(empty),P.encodeBackup(guest),P.encodeBackup(account),choices,true);
 if(result.conflicts.some(c=>c.choice==='base'))throw Error('Initial migration cannot choose an invented historical value');
 return {...result,note:'Additive migration of independent copies; absent entries are not deletions. Review each shared conflict. No guest storage or account is changed by this draft.'};
}
export function catalogueEdit(P,inventory,backup,edit){
 const v=P.parseBackup(backup),g=inventory.find(x=>x.id===edit.guide);if(!g)throw Error('Unknown local guide');
 if(edit.field==='saved'||edit.field==='orders')return P.encodeBackup(P.mutate(v,edit.field,g.id,edit.value));
 const t=g.titles.find(x=>x.id===edit.title);if(!t)throw Error('Unknown local title');
 if(edit.field==='episode'){if(!t.episodes.some(x=>x.id===edit.id))throw Error('Episode does not belong to selected title');return P.encodeBackup(P.track(v,'episode',edit.id,edit.value,edit.at));}
 if(!['title','status'].includes(edit.field))throw Error('Unknown tracking field');return P.encodeBackup(P.track(v,edit.field,t.id,edit.value,edit.at));
}
