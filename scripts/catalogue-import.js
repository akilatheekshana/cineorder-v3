// Offline-only importer. Never imported by the Worker, no network or provider SDK.
import {DatabaseSync} from "node:sqlite";
import {readFileSync,mkdtempSync,mkdirSync,statSync,writeFileSync,rmSync,realpathSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve,dirname,relative,isAbsolute,sep} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {execFileSync} from "node:child_process";
import {canonicalJSON as json,sha256,buildReviewSnapshot,verifyReviewSnapshot} from "./catalogue-export.js";
import {candidateDigest} from "./catalogue-candidate-core.js";
import {titleFields,episodeFields} from "../src/field-provenance.js";
import {orderModes} from "../src/watch-orders.js";
const schema=readFileSync(new URL("../database/migrations/001-catalogue.sql",import.meta.url),"utf8");
const columns=Object.freeze({
 catalogue_entities:"id entity_kind guide_id parent_id parent_kind",
 guides:"id entity_kind name category scope tagline tip external_url original_payload_json",
 titles:"id entity_kind guide_id kind title year continuity description legacy_cover_reference original_payload_json",
 episodes:"id entity_kind parent_title_id episode_label ordinal original_payload_json",
 order_sets:"guide_id mode label evidence_level note provenance_json source_sequence_json",
 order_items:"guide_id mode position entity_id entity_kind classification",
 metadata_fields:"entity_id field_key qualifier_key ordinal presence value_json precision evidence_state original_mapping_json",
 sources:"source_id original_url canonical_url publisher retrieval_state checked_on rights_state original_payload_json",
 field_sources:"entity_id field_key qualifier_key field_ordinal source_id relation_kind ordinal evidence_scope review_reference original_mapping_json",
 rights_records:"rights_id subject_kind subject_ref scope licence terms_checked review_state approval_reference commercial_clearance evidence_json original_payload_json",
 release_announcements:"id guide_id title schedule precision region source_id checked_on availability_state original_payload_json",
 catalogue_revisions:"revision_id parent_revision schema_version manifest_hash source_commit state reviewer_reference",
 review_queue:"proposal_id base_revision proposed_diff_json evidence_rights_json state version reviewer_reference",
 audit_events:"event_id actor_ref occurred_at action target_ref previous_hash new_hash result"
});
const keys=t=>columns[t].split(" ");
const str=x=>typeof x==="string"?x:null;
const required=(x,label)=>{if(typeof x!=="string"||!x.trim())throw Error("Invalid "+label);return x;};
const sourceId=url=>"source:"+sha256(url);
const sortRows=a=>a.map(row=>json(row)).sort();
const equal=(a,b,label)=>{if(json(a)!==json(b))throw Error("Parity discrepancy: "+label);};
const urlLike=v=>typeof v==="string"&&/^https?:\/\//i.test(v);
const sectionNames=["catalogue","episodes","details","episodeFacts","cloneChronology","relationshipGroups","identities","orders","provenance","sourcePolicies","sourceInventory","canonicalRights","providerRights","originalAssets","generatedAssets","brandProposals","approvedMedia","releaseAnnouncements"].sort();
export function trustedSnapshot(snapshot){
 if(!verifyReviewSnapshot(snapshot))throw Error("Invalid snapshot manifest or hash");
 equal(Object.keys(snapshot.sections).sort(),sectionNames,"snapshot section inventory");
 // A hash alone does not establish provenance. Match the current trusted source modules.
 const expected=buildReviewSnapshot(snapshot.manifest.sourceCommit);
 equal(snapshot.manifest,expected.manifest,"trusted manifest");
 equal(snapshot.sections,expected.sections,"trusted source payload");
 return expected;
}
export function normalizeSnapshot(snapshot){
 const s=trustedSnapshot(snapshot).sections,rows=Object.fromEntries(Object.keys(columns).map(t=>[t,[]]));
 const add=(t,...v)=>{if(v.length!==keys(t).length||v.some(x=>x===undefined))throw Error("Invalid normalized row: "+t);rows[t].push(v);};
 const index=new Map(s.identities.map(r=>[r.id,r])),guides=new Map(s.catalogue.map(g=>[g.id,g]));
 const titles=new Map(),episodeList=new Map(s.episodes.map(e=>[e.id,e]));
 for(const g of s.catalogue)for(const e of g.entries??[])titles.set(e.id,e);
 for(const kind of ["guide","title","episode"])for(const r of s.identities.filter(x=>x.kind===kind)){
  add("catalogue_entities",r.id,r.kind,r.guide,r.parent,kind==="guide"?null:kind==="title"?"guide":"title");
  if(kind==="guide"){const g=guides.get(r.id);add("guides",r.id,kind,required(g.name,"guide name"),str(g.category),str(g.scope),str(g.tagline),str(g.tip),str(g.url),json(g));}
  if(kind==="title"){const e=titles.get(r.id);if(!Number.isInteger(e.year))throw Error("Invalid title year");add("titles",r.id,kind,r.guide,required(e.kind,"title kind"),required(e.title,"title name"),e.year,str(e.continuity),str(e.desc),str(e.cover),json(e));}
  if(kind==="episode"){const e=episodeList.get(r.id);if(!Number.isInteger(e.number)||e.number<0)throw Error("Invalid episode ordinal: "+r.id);add("episodes",r.id,kind,r.parent,required(e.label,"episode label"),e.number,json(e));}
 }
 // Preserve all editorial keys, not only the tracked field subset.
 const provenance=new Map(s.provenance.rows.map(p=>[json([p.record,p.field]),p]));
 if(provenance.size!==s.provenance.rows.length)throw Error("Duplicate provenance mapping");
 const matched=new Set(), sources=new Map();
 const register=(url,inventory=null)=>{
  required(url,"source URL");
  if(!sources.has(url))sources.set(url,{url,inventory:null});
  if(inventory){if(sources.get(url).inventory)throw Error("Duplicate source inventory URL");sources.get(url).inventory=inventory;}
  return sourceId(url);
 };
 for(const rec of s.sourceInventory)register(rec.url,rec);
 const scan=v=>{if(urlLike(v))register(v);else if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==="object")Object.values(v).forEach(scan);};
 // Exact raw URLs, including aliases and evidence references outside the old inventory.
 for(const name of sectionNames)if(name!=="approvedMedia")scan(s[name]);
 for(const p of s.provenance.rows)for(const u of [...p.evidenceUrls,...p.recordReferences])register(u);
 for(const [kind,records,fieldNames,entities] of [["title",s.details,titleFields,titles],["episode",s.episodeFacts,episodeFields,episodeList]]){
  for(const id of Object.keys(records))if(!entities.has(id))throw Error("Orphan editorial record: "+id);
  for(const [id,entity] of entities){
   const f=records[id]??{}, applicable=fieldNames.filter(k=>!(kind==="title"&&k==="runtime"&&/season/i.test(entity.kind)));
   const fields=[...new Set([...Object.keys(f),...applicable,...(kind==="title"?["sources"]:[])])].sort();
   for(const field of fields){
    const has=Object.hasOwn(f,field),v=has?f[field]:null,key=json([id,field]),p=provenance.get(key);
    if(p){if(!has||p.kind!==kind)throw Error("Invalid provenance target");matched.add(key);}
    // No invented unknown values or factual certainty. Null and absent remain distinct.
    add("metadata_fields",id,field,"editorial",0,has?v===null?"explicit-null":"present":"absent",has?json(v):null,null,p?.disposition??"unreviewed",json(p??{}));
    if(p)for(const [relation,urls] of [["explicit-evidence-review-required",p.evidenceUrls],["record-reference-only",p.recordReferences]]){
     urls.forEach((url,i)=>add("field_sources",id,field,"editorial",0,register(url),relation,i,p.claims.filter(c=>c.urls.includes(url)).map(c=>c.basis).join("; ")||null,null,json({url,relation,claims:relation==="explicit-evidence-review-required"?p.claims.filter(c=>c.urls.includes(url)):[]})));
    }
   }
  }
 }
 equal(matched.size,s.provenance.rows.length,"all provenance mappings");
 for(const o of s.orders){
  const g=guides.get(o.guide),branch=g.routes?.find(r=>r.mode===o.mode),mode=o.mode;
  const label=branch?.label??(mode==="clone"?"Clone Wars episode chronology":mode==="television"?"Television continuity":mode==="chronological"&&g.chronLabel?g.chronLabel:orderModes.find(x=>x[0]===mode)?.[1]);
  const evidence=mode==="clone"?"official-reference":"editorial";
  add("order_sets",o.guide,mode,required(label,"order label"),evidence,str(branch?.note??(mode==="chronological"?g.chronNote:null)),json({branch:branch??null,chronologyReview:g.chronologyReview??null,clone:mode==="clone"?s.cloneChronology:null,relationshipGroups:s.relationshipGroups.filter(r=>r.ids.includes(o.guide)),note:"Inherited reference; not new canon verification"}),json(o.ids));
  o.ids.forEach((id,pos)=>{const r=index.get(id);if(!r||r.guide!==o.guide||r.kind==="guide")throw Error("Invalid order member");add("order_items",o.guide,mode,pos,id,r.kind,r.kind==="episode"?"Included episode reference":titles.get(id).kind==="Alternate cut"?"Optional alternate cut":"Included in selected guide");});
 }
 // Preserve relationship-group records for external guides as well in guide-qualified metadata.
 for(const g of s.catalogue)add("metadata_fields",g.id,"relationshipGroups","derived-reference",0,"present",json(s.relationshipGroups.filter(r=>r.ids.includes(g.id))),null,"unreviewed","{}");
 const ledgerByUrl=new Map(s.canonicalRights.map(r=>[r.url,r]));
 for(const [url,data] of sources){
  const ledger=ledgerByUrl.get(url),inv=data.inventory;
  // No canonical URL invented: exact input aliases remain separate.
  add("sources",sourceId(url),url,null,str(ledger?.provider??inv?.id), "unreviewed",str(ledger?.termsChecked),str(ledger?.policyStatus??inv?.status)??"unreviewed",json(inv??{url,scope:"additional reference outside historical inventory"}));
 }
 const rights=(section,kind,ref,r)=>{
  if(r.commercialClearance!==false)throw Error("Non-cleared snapshot importer refuses clearance changes");
  const evidence=Array.isArray(r.evidence)?r.evidence:[];
  add("rights_records",section+":"+sha256(ref),kind,ref,str(r.scope??r.rights),str(r.licence??r.license),str(r.termsChecked),str(r.policyStatus??r.status)??"unreviewed",null,0,json(evidence),json(r));
 };
 for(const r of s.canonicalRights)rights("canonical","source",register(r.url),r);
 for(const r of s.providerRights)rights("provider","provider",required(r.id,"provider ID"),r);
 // Preserve the exact original policy definitions separately; do not mark them approved.
 for(const p of s.sourcePolicies)add("rights_records","policy:"+sha256(p.id),"provider",p.id,str(p.rule),str(p.license),null,str(p.status)??"unreviewed",null,0,json(p.terms?[p.terms]:[]),json(p));
 for(const [name,kind] of [["originalAssets","asset"],["generatedAssets","asset"],["brandProposals","proposal"]])for(const r of s[name])rights(name,kind,required(r.id,"asset ID"),r);
 if(s.approvedMedia.length!==0)throw Error("Approved media migration requires separate review");
 for(const r of s.releaseAnnouncements){
  if(r.availability!=="unverified")throw Error("Availability change requires separate review");
  rights("release","announcement",r.id,r);
  add("release_announcements",r.id,r.guide,r.title,r.date,r.precision,r.region,sourceId(r.source),r.checked,r.availability,json(r));
 }
 add("catalogue_revisions","review:"+snapshot.manifestSha256,null,1,snapshot.manifestSha256,snapshot.manifest.sourceCommit,"validated",null);
 return rows;
}
export const signature=db=>db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all().map(r=>[r.type,r.name,r.tbl_name,r.sql]);
function validateSchema(db){
 const reference=new DatabaseSync(":memory:");try{reference.exec(schema);equal(signature(db),signature(reference),"schema definition");}finally{reference.close();}
}
export function checkRows(db,expected){
 const counts={},hashes={};
 for(const t of Object.keys(columns)){
  const k=keys(t),actual=db.prepare("SELECT "+k.join(",")+" FROM "+t).all().map(row=>k.map(x=>row[x]));
  const a=sortRows(actual),b=sortRows(expected[t]);
  if(a.length!==b.length||a.some((row,i)=>row!==b[i]))throw Error("Parity discrepancy: "+t);
  counts[t]=a.length;hashes[t]=candidateDigest(a);
 }
 const integrity=db.prepare("PRAGMA integrity_check").all();
 if(integrity.length!==1||integrity[0].integrity_check!=="ok"||db.prepare("PRAGMA foreign_key_check").all().length)throw Error("SQLite integrity failure");
 return {counts,hashes,parityHash:sha256(json(hashes)),discrepancies:[],integrity:"ok",foreignKeyViolations:0};
}
// New empty database only; existing validated DB must exactly match every row.
// Caller owns database lifetime. No write to existing data on a repeated import.
export function importCatalogue(db,snapshot){
 const expected=normalizeSnapshot(snapshot);
 db.exec("PRAGMA foreign_keys=ON");
 if(db.prepare("PRAGMA foreign_keys").get().foreign_keys!==1)throw Error("Foreign keys unavailable");
 const version=db.prepare("PRAGMA user_version").get().user_version;
 if(version===0){
  if(signature(db).length)throw Error("Refuse unversioned nonempty database");
  db.exec(schema);
 }else if(version!==1)throw Error("Unsupported schema version");
 validateSchema(db);
 db.exec("BEGIN IMMEDIATE");
 try{
  const revisions=db.prepare("SELECT count(*) n FROM catalogue_revisions").get().n;
  if(revisions){
   const verified=checkRows(db,expected);db.exec("COMMIT");return {...verified,mode:"verified-existing",writes:0};
  }
  for(const t of Object.keys(columns))if(db.prepare("SELECT count(*) n FROM "+t).get().n!==0)throw Error("Refuse partially populated database: "+t);
  // FK dependencies: identity subtypes, source rows before field-source links.
  const order=["catalogue_entities","guides","titles","episodes","order_sets","order_items","metadata_fields","sources","field_sources","rights_records","release_announcements","catalogue_revisions","review_queue","audit_events"];
  let writes=0;
  for(const t of order){
   const k=keys(t),insert=db.prepare("INSERT INTO "+t+"("+k.join(",")+") VALUES("+k.map(()=>"?").join(",")+")");
   for(const row of expected[t]){insert.run(...row);writes++;}
  }
  const verified=checkRows(db,expected);db.exec("COMMIT");return {...verified,mode:"imported",writes};
 }catch(e){db.exec("ROLLBACK");throw e;}
}
export function runOfflineImport(snapshot,outDir){
 // outDir must be new, so never overwrite an existing database or snapshot.
 mkdirSync(outDir,{recursive:false});
 const dbPath=join(outDir,"catalogue.sqlite");
 let db;
 try{
  db=new DatabaseSync(dbPath);
  const first=importCatalogue(db,snapshot),again=importCatalogue(db,snapshot);
  equal(first.parityHash,again.parityHash,"repeat import");
  if(again.writes!==0)throw Error("Repeat import wrote data");
  const pageSize=db.prepare("PRAGMA page_size").get().page_size,pageCount=db.prepare("PRAGMA page_count").get().page_count;
  db.close();db=null;
  const result={...first,repeatMode:again.mode,repeatWrites:again.writes,pageSize,pageCount,databaseBytes:statSync(dbPath).size,manifestSha256:snapshot.manifestSha256,scope:"offline review only",productionAuthorized:false};
  equal(result.databaseBytes,pageSize*pageCount,"file byte size");
  writeFileSync(join(outDir,"source-snapshot.json"),json(snapshot)+"\n",{flag:"wx"});
  writeFileSync(join(outDir,"report.json"),json(result)+"\n",{flag:"wx"});
  return result;
 }finally{db?.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const root=realpathSync(fileURLToPath(new URL("../",import.meta.url))),git=args=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();
 if(git(["status","--porcelain","--untracked-files=all"]))throw Error("Clean checkout required");
 const args=process.argv.slice(2);if(args.length!==2||args[0]!=="--out")throw Error("Usage: node scripts/catalogue-import.js --out /new/directory/outside/repo");
 const out=resolve(args[1]),parent=realpathSync(dirname(out)),target=join(parent,out.split(sep).at(-1)),rel=relative(root,target);
 if(rel===""||(!rel.startsWith(".."+sep)&&rel!==".."&&!isAbsolute(rel)))throw Error("Output must be outside repository");
 console.log(json(runOfflineImport(buildReviewSnapshot(git(["rev-parse","HEAD"])),target)));
}
