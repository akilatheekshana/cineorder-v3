// Private read-only discovery. Stored retrieval/rights labels are not clearance.
const keys=new Set(['query','relation','kind','guideId','field','sort','page','pageSize']);
const fields=new Set(['summary','runtime','date','language','genres']);
const validText=(v,max)=>typeof v==='string'&&v.length<=max&&v.isWellFormed()&&!/[\x00-\x1f\x7f-\x9f]/.test(v);
export function listOfflineSources(db,baseRevision,options={}){
 if(!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>!keys.has(k)))throw Error('Invalid source query');
 const {query,relation,kind,guideId,field,sort='url',page=1,pageSize=25}=options;
 if((query!==undefined&&!validText(query,240))||(relation!==undefined&&!['explicit-evidence-review-required','record-reference-only'].includes(relation))||(kind!==undefined&&!['title','episode'].includes(kind))||(guideId!==undefined&&(typeof guideId!=='string'||!(/^[a-z0-9][a-z0-9-]{0,127}$/).test(guideId)))||(field!==undefined&&!fields.has(field))||!['url','impact'].includes(sort)||!Number.isSafeInteger(page)||page<1||page>5000||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)throw Error('Invalid source query');
 const where=["f.qualifier_key='editorial'","f.field_ordinal=0","e.entity_kind IN ('title','episode')","f.field_key IN ('summary','runtime','date','language','genres')","(e.entity_kind='title' OR f.field_key NOT IN ('language','genres'))"],args=[];
 for(const [column,value] of [['f.relation_kind',relation],['e.entity_kind',kind],['e.guide_id',guideId],['f.field_key',field]])if(value!==undefined){where.push(column+'=?');args.push(value);}
 const aggregate='WITH impact AS (SELECT f.source_id,count(*) AS fieldLinks,count(DISTINCT e.id) AS records FROM field_sources f JOIN catalogue_entities e ON e.id=f.entity_id WHERE '+where.join(' AND ')+' GROUP BY f.source_id) ';
 const filter=[],params=[...args];
 if(query?.trim()){const q=query.trim();filter.push("(instr(lower(s.original_url),lower(?))>0 OR instr(lower(coalesce(s.publisher,'')),lower(?))>0 OR instr(s.source_id,?)>0)");params.push(q,q,q);}
 const from=' FROM impact i JOIN sources s ON s.source_id=i.source_id'+(filter.length?' WHERE '+filter.join(' AND '):'');
 const total=db.prepare(aggregate+'SELECT count(*) AS n'+from).get(...params).n,pages=Math.max(1,Math.ceil(total/pageSize));
 if(page>pages)throw Error('Source query page out of range');
 const order=sort==='impact'?'i.records DESC,i.fieldLinks DESC,s.original_url,s.source_id':'s.original_url,s.source_id';
 const sources=db.prepare(aggregate+'SELECT s.source_id,s.original_url,s.publisher,s.retrieval_state,s.checked_on,s.rights_state,i.fieldLinks,i.records'+from+' ORDER BY '+order+' LIMIT ? OFFSET ?').all(...params,pageSize,(page-1)*pageSize).map(r=>({...r}));
 return {baseRevision,page,pageSize,total,pages,sources,scope:'editorial title and episode field links',publicationAuthorized:false,authActivated:false,rightsClearance:false};
}
