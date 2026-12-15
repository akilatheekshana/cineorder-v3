// Private baseline coverage and editorial workload, not factual or rights clearance.
const fields=['summary','runtime','date','language','genres'];
const presences=['present','explicit-null','unknown','conflicting','absent'];
const evidence=['unreviewed','record-reference-only','explicit-evidence-review-required'];
const keys=new Set(['guideId','kind','field']);
export function offlineCoverage(db,baseRevision,options={}){
 if(!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>!keys.has(k)))throw Error('Invalid coverage query');
 const {guideId,kind,field}=options;
 if((guideId!==undefined&&(typeof guideId!=='string'||!(/^[a-z0-9][a-z0-9-]{0,127}$/).test(guideId)))||(kind!==undefined&&!['title','episode'].includes(kind))||(field!==undefined&&!fields.includes(field)))throw Error('Invalid coverage query');
 const where=["e.entity_kind IN ('title','episode')","f.qualifier_key='editorial'","f.ordinal=0","f.field_key IN ('summary','runtime','date','language','genres')","(e.entity_kind='title' OR f.field_key NOT IN ('language','genres'))"],args=[baseRevision];
 for(const [column,value] of [['e.guide_id',guideId],['e.entity_kind',kind],['f.field_key',field]])if(value!==undefined){where.push(column+'=?');args.push(value);}
 const sql=`WITH work AS (SELECT json_extract(proposed_diff_json,'$.entityId') AS entityId,json_extract(proposed_diff_json,'$.field') AS field,max(CASE WHEN state IN ('draft','reviewed') THEN 1 ELSE 0 END) AS active FROM review_queue WHERE base_revision=? GROUP BY entityId,field)
 SELECT e.guide_id AS guideId,g.name AS guideName,e.entity_kind AS kind,f.field_key AS field,f.presence,f.evidence_state AS evidenceState,CASE WHEN w.entityId IS NULL THEN 'none' WHEN w.active=1 THEN 'active' ELSE 'terminalOnly' END AS workload,count(*) AS n
 FROM metadata_fields f JOIN catalogue_entities e ON e.id=f.entity_id JOIN guides g ON g.id=e.guide_id LEFT JOIN work w ON w.entityId=e.id AND w.field=f.field_key WHERE `+where.join(' AND ')+' GROUP BY e.guide_id,g.name,e.entity_kind,f.field_key,f.presence,f.evidence_state,workload ORDER BY e.guide_id,e.entity_kind,f.field_key,f.presence,f.evidence_state,workload';
 const groups=new Map();
 const counts=values=>Object.fromEntries(values.map(v=>[v,0]));
 for(const r of db.prepare(sql).all(...args)){
  if(!presences.includes(r.presence)||!evidence.includes(r.evidenceState))throw Error('Unexpected coverage label');
  const key=JSON.stringify([r.guideId,r.kind,r.field]);
  if(!groups.has(key))groups.set(key,{guideId:r.guideId,guideName:r.guideName,kind:r.kind,field:r.field,total:0,presence:counts(presences),evidence:counts(evidence),workload:counts(['none','active','terminalOnly'])});
  const g=groups.get(key);g.total+=r.n;g.presence[r.presence]+=r.n;g.evidence[r.evidenceState]+=r.n;g.workload[r.workload]+=r.n;
 }
 const coverage=[...groups.values()];
 return {baseRevision,scope:'recorded editorial title and episode fields',coverage,totalFields:coverage.reduce((n,g)=>n+g.total,0),publicationAuthorized:false,authActivated:false,rightsClearance:false};
}
