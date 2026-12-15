// Read-only catalogue discovery for trusted private offline actor handles.
const fields=new Set(['summary','runtime','date','language','genres']);
const presences=new Set(['present','explicit-null','unknown','conflicting','absent']);
const evidenceStates=new Set(['unreviewed','record-reference-only','explicit-evidence-review-required']);
const proposalStates=new Set(['none','active','draft','reviewed','approved','rejected']);
const keys=new Set(['proposalState','kind','guideId','field','presence','evidenceState','query','hasSources','page','pageSize']);
const id=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9-]{0,127}$/.test(v)&&!['constructor','prototype'].includes(v);
export function listOfflineRecords(db,baseRevision,options={}){
 if(!options||Object.getPrototypeOf(options)!==Object.prototype||Reflect.ownKeys(options).some(k=>!keys.has(k)))throw Error('Invalid record query');
 const {kind,guideId,field,presence,evidenceState,query,hasSources,proposalState,page=1,pageSize=25}=options;
 if((kind!==undefined&&!['title','episode'].includes(kind))||(guideId!==undefined&&!id(guideId))||(field!==undefined&&!fields.has(field))||(presence!==undefined&&(!field||!presences.has(presence)))||(evidenceState!==undefined&&(!field||!evidenceStates.has(evidenceState)))||(query!==undefined&&(typeof query!=='string'||query.length>120||!query.isWellFormed()||/[\x00-\x1f\x7f-\x9f]/.test(query)))||(proposalState!==undefined&&!proposalStates.has(proposalState))||(hasSources!==undefined&&typeof hasSources!=='boolean')||!Number.isSafeInteger(page)||page<1||page>2000||!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>50)throw Error('Invalid record query');
 const args=[],where=["e.entity_kind IN ('title','episode')"];
 const sourceExists='EXISTS(SELECT 1 FROM field_sources fs WHERE fs.entity_id=e.id)';
 let from=' FROM catalogue_entities e LEFT JOIN titles t ON t.id=e.id LEFT JOIN episodes ep ON ep.id=e.id LEFT JOIN titles pt ON pt.id=ep.parent_title_id JOIN guides g ON g.id=e.guide_id';
 if(field!==undefined){from+=" JOIN metadata_fields f ON f.entity_id=e.id AND f.qualifier_key='editorial' AND f.ordinal=0 AND f.field_key=?";args.push(field);if(['language','genres'].includes(field))where.push("e.entity_kind='title'");}
 if(kind!==undefined){where.push('e.entity_kind=?');args.push(kind);}
 if(guideId!==undefined){where.push('e.guide_id=?');args.push(guideId);}
 if(presence!==undefined){where.push('f.presence=?');args.push(presence);}
 if(evidenceState!==undefined){where.push('f.evidence_state=?');args.push(evidenceState);}
 if(query?.trim()){const q=query.trim();where.push("(instr(lower(e.id),lower(?))>0 OR instr(lower(coalesce(t.title,ep.episode_label)),lower(?))>0 OR instr(lower(coalesce(pt.title,'')),lower(?))>0)");args.push(q,q,q);}
 if(hasSources!==undefined)where.push((hasSources?'':'NOT ')+sourceExists);
 // Match proposals from the current baseline only. When a field is selected,
 // work on a different field must not hide the selected field from the queue.
 if(proposalState!==undefined){
  let match="SELECT 1 FROM review_queue q WHERE q.base_revision=? AND json_extract(q.proposed_diff_json,'$.entityId')=e.id";
  args.push(baseRevision);
  if(field!==undefined){match+=" AND json_extract(q.proposed_diff_json,'$.field')=?";args.push(field);}
  if(proposalState==='active')match+=" AND q.state IN ('draft','reviewed')";
  else if(proposalState!=='none'){match+=' AND q.state=?';args.push(proposalState);}
  where.push((proposalState==='none'?'NOT ':'')+'EXISTS('+match+')');
 }
 const clause=from+' WHERE '+where.join(' AND '),total=db.prepare('SELECT count(*) AS n'+clause).get(...args).n,pages=Math.max(1,Math.ceil(total/pageSize));
 if(page>pages)throw Error('Record query page out of range');
 const select='SELECT e.id,e.entity_kind AS kind,e.guide_id AS guideId,g.name AS guideName,e.parent_id AS parentId,coalesce(t.title,ep.episode_label) AS label,pt.title AS parentTitle,'+sourceExists+' AS hasSources,'+(field===undefined?'NULL AS field,NULL AS presence,NULL AS evidenceState':'f.field_key AS field,f.presence AS presence,f.evidence_state AS evidenceState');
 const records=db.prepare(select+clause+' ORDER BY e.id LIMIT ? OFFSET ?').all(...args,pageSize,(page-1)*pageSize).map(r=>({...r,hasSources:!!r.hasSources}));
 return {baseRevision,page,pageSize,total,pages,records,publicationAuthorized:false,authActivated:false};
}
