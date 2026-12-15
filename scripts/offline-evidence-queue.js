// Private editorial triage. Priorities describe recorded evidence, not truth or rights.
const keys=['guideId','kind','field','evidenceState','workload','page','pageSize'];
const fields=['summary','runtime','date','language','genres'];
const evidence=['unreviewed','record-reference-only','explicit-evidence-review-required'];
const workloads=['none','active','terminalOnly'];
export function evidenceReviewQueue(db,baseRevision,audit,options={}){
 if(!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>!keys.includes(k)||!Object.getOwnPropertyDescriptor(options,k)?.enumerable||!Object.hasOwn(Object.getOwnPropertyDescriptor(options,k),'value')))throw Error('Invalid evidence queue query');
 const {guideId,kind,field,evidenceState,workload,page=1,pageSize=25}=options;
 if((guideId!==undefined&&(typeof guideId!=='string'||!/^[a-z0-9][a-z0-9-]{0,127}$/.test(guideId)))||(kind!==undefined&&!['title','episode'].includes(kind))||(field!==undefined&&!fields.includes(field))||(evidenceState!==undefined&&!evidence.includes(evidenceState))||(workload!==undefined&&!workloads.includes(workload))||!Number.isSafeInteger(page)||page<1||page>2000||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)throw Error('Invalid evidence queue query');
 const where=["e.entity_kind IN ('title','episode')","f.qualifier_key='editorial'","f.ordinal=0","f.field_key IN ('summary','runtime','date','language','genres')","(e.entity_kind='title' OR f.field_key NOT IN ('language','genres'))"],args=[baseRevision];
 for(const [column,value] of [['e.guide_id',guideId],['e.entity_kind',kind],['f.field_key',field],['f.evidence_state',evidenceState]])if(value!==undefined){where.push(column+'=?');args.push(value);}
 const cte="WITH work AS (SELECT json_extract(proposed_diff_json,'$.entityId') AS entityId,json_extract(proposed_diff_json,'$.field') AS field,max(CASE WHEN state IN ('draft','reviewed') THEN 1 ELSE 0 END) AS active FROM review_queue WHERE base_revision=? GROUP BY entityId,field), refs AS (SELECT entity_id,field_key,count(DISTINCT source_id) AS sourceCount FROM field_sources WHERE qualifier_key='editorial' AND field_ordinal=0 GROUP BY entity_id,field_key), candidates AS (SELECT e.id AS entityId,e.entity_kind AS kind,e.guide_id AS guideId,coalesce(t.title,ep.episode_label) AS label,pt.title AS parentTitle,f.field_key AS field,f.presence,f.evidence_state AS evidenceState,coalesce(refs.sourceCount,0) AS sourceCount,CASE WHEN w.entityId IS NULL THEN 'none' WHEN w.active=1 THEN 'active' ELSE 'terminalOnly' END AS workload FROM metadata_fields f JOIN catalogue_entities e ON e.id=f.entity_id LEFT JOIN titles t ON t.id=e.id LEFT JOIN episodes ep ON ep.id=e.id LEFT JOIN titles pt ON pt.id=ep.parent_title_id LEFT JOIN work w ON w.entityId=e.id AND w.field=f.field_key LEFT JOIN refs ON refs.entity_id=e.id AND refs.field_key=f.field_key WHERE "+where.join(' AND ')+') ';
 const clause=' FROM candidates'+(workload===undefined?'':' WHERE workload=?');if(workload!==undefined)args.push(workload);
 const total=db.prepare(cte+'SELECT count(*) AS n'+clause).get(...args).n,pages=Math.max(1,Math.ceil(total/pageSize));
 if(page>pages)throw Error('Evidence queue page out of range');
 // Aggregate the same filtered inventory before paging; do not expose proposed values.
 const groups=db.prepare(cte+'SELECT guideId,kind,field,presence,evidenceState,workload,CASE WHEN sourceCount=0 THEN 1 ELSE 0 END AS noSource,count(*) AS n'+clause+' GROUP BY guideId,kind,field,presence,evidenceState,workload,noSource ORDER BY guideId,kind,field,presence,evidenceState,workload,noSource').all(...args);
 const totals=()=>({fields:0,none:0,active:0,terminalOnly:0,withoutSources:0,notPresent:0,unassignedWithoutSources:0});
 const summary={...totals(),byGuide:[],byField:[],byKind:[],byEvidenceState:[]};
 const dimensions=[['guideId','byGuide'],['field','byField'],['kind','byKind'],['evidenceState','byEvidenceState']];
 const buckets=dimensions.map(()=>new Map());
 const add=(target,row)=>{target.fields+=row.n;target[row.workload]+=row.n;if(row.noSource){target.withoutSources+=row.n;if(row.workload==='none')target.unassignedWithoutSources+=row.n;}if(row.presence!=='present')target.notPresent+=row.n;};
 for(const row of groups){add(summary,row);for(const [i,[key]] of dimensions.entries()){const map=buckets[i];if(!map.has(row[key]))map.set(row[key],totals());add(map.get(row[key]),row);}}
 for(const [i,[key,output]] of dimensions.entries())summary[output]=[...buckets[i]].map(([value,counts])=>({[key]:value,...counts})).sort((a,b)=>b.unassignedWithoutSources-a.unassignedWithoutSources||b.none-a.none||(a[key]<b[key]?-1:a[key]>b[key]?1:0));
 if(summary.fields!==total||summary.none+summary.active+summary.terminalOnly!==total)throw Error('Evidence queue summary differs from filtered inventory');
 const order=" ORDER BY CASE workload WHEN 'none' THEN 0 WHEN 'active' THEN 1 ELSE 2 END,CASE WHEN sourceCount=0 THEN 0 ELSE 1 END,CASE evidenceState WHEN 'explicit-evidence-review-required' THEN 0 WHEN 'unreviewed' THEN 1 ELSE 2 END,sourceCount,entityId,field";
 const records=db.prepare(cte+'SELECT *'+clause+order+' LIMIT ? OFFSET ?').all(...args,pageSize,(page-1)*pageSize).map(r=>({...r}));
 return {baseRevision,auditTip:audit.tip,page,pageSize,total,pages,records,summary,scope:'private recorded evidence triage',publicationAuthorized:false,authActivated:false,rightsClearance:false,proposedValueVerified:false};
}
