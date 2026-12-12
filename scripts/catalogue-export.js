// Offline-only deterministic review snapshot. No Worker import, database connection, or publication.
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import catalogue from "../src/catalogue.js";
import {episodes,details,episodeFacts,cloneChronology} from "../src/editorial.js";
import {orderModes,orderRows,cloneOrderRows,relationshipGroups} from "../src/watch-orders.js";
import {provenanceAudit} from "../src/field-provenance.js";
import {inventorySources,sourcePolicies} from "../src/source-policy.js";
import {canonicalRightsLedger,providerRightsLedger} from "../src/commercial-rights-ledger.js";
import {assetInventory} from "../src/asset-rights.js";
import {generatedTitleAssetRecords} from "../src/title-artwork.js";
import {brandReviewRecords} from "../src/brand-review.js";
import {approvedMedia} from "../src/approved-media-registry.js";
import {releaseAnnouncements} from "../src/release-radar.js";
export const schemaVersion=1;
export const sha256=text=>createHash("sha256").update(text,"utf8").digest("hex");
export function canonicalJSON(value){
 const stack=new Set();
 function encode(v){
  if(v===null||typeof v==="string"||typeof v==="boolean")return JSON.stringify(v);
  if(typeof v==="number"){if(!Number.isFinite(v)||Object.is(v,-0))throw Error("Non-JSON number");return JSON.stringify(v);}
  if(!v||typeof v!=="object"||stack.has(v))throw Error("Unsupported or cyclic JSON value");
  stack.add(v);
  let result;
  if(Array.isArray(v)){
   if(Object.keys(v).length!==v.length||Object.getOwnPropertySymbols(v).length)throw Error("Sparse or non-JSON array");
   result="["+Array.from(v,encode).join(",")+"]";
  }else{
   if(![Object.prototype,null].includes(Object.getPrototypeOf(v))||Object.getOwnPropertySymbols(v).length)throw Error("Non-JSON object");
   result="{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+encode(v[k])).join(",")+"}";
  }
  stack.delete(v);return result;
 }
 return encode(value);
}
const validId=id=>typeof id==="string"&&/^[a-z0-9][a-z0-9-]{0,127}$/.test(id)&&!["constructor","prototype"].includes(id);
export function identityIndex(guides,episodeList,announcements){
 const ids=new Map(),add=(id,kind,guide,parent)=>{
  if(!validId(id)||ids.has(id))throw Error("Invalid or colliding identity: "+id);
  ids.set(id,{id,kind,guide,parent});
 };
 for(const g of guides){add(g.id,"guide",g.id,null);for(const e of g.entries??[]){if(g.url)throw Error("External guide contains local title");add(e.id,"title",g.id,g.id);}}
 for(const e of episodeList){const p=ids.get(e.parentId);if(p?.kind!=="title")throw Error("Missing episode parent: "+e.id);add(e.id,"episode",p.guide,p.id);}
 const radar=new Set();for(const r of announcements){if(!validId(r.id)||!r.id.startsWith("radar-")||ids.has(r.id)||radar.has(r.id)||ids.get(r.guide)?.kind!=="guide")throw Error("Invalid separate release reference: "+r.id);radar.add(r.id);}
 return [...ids.values()];
}
export function buildReviewSnapshot(sourceCommit){
 if(!/^[0-9a-f]{40}$/.test(sourceCommit))throw Error("Pinned Git commit required");
 const identities=identityIndex(catalogue,episodes,releaseAnnouncements);
 const titles=catalogue.filter(g=>!g.url).flatMap(g=>g.entries.map(e=>({g,e})));
 const orders=[];
 for(const g of catalogue.filter(g=>!g.url)){
  const modes=new Set([...orderModes.map(x=>x[0]).filter(x=>x!=="custom"),...(g.routes??[]).map(r=>r.mode)]);
  if(g.id==="percy-jackson")modes.add("television");
  for(const mode of modes)orders.push({guide:g.id,mode,ids:orderRows(g,mode).map(r=>r.id)});
  if(g.id==="star-wars")orders.push({guide:g.id,mode:"clone",ids:cloneOrderRows(g).map(r=>r.id)});
 }
 const index=new Map(identities.map(r=>[r.id,r]));
 for(const o of orders)for(const id of o.ids){const r=index.get(id);if(!r||r.guide!==o.guide||r.kind==="guide")throw Error("Invalid route member: "+id);}
 const input={details,episodes,episodeFacts};
 const sections={
  catalogue,episodes,details,episodeFacts,cloneChronology,relationshipGroups,identities,orders,
  provenance:provenanceAudit({titles:titles.map(t=>t.e),...input}),
  sourcePolicies,sourceInventory:inventorySources(input),
  canonicalRights:canonicalRightsLedger(input),providerRights:providerRightsLedger(),
  originalAssets:assetInventory().assets,generatedAssets:generatedTitleAssetRecords(titles,episodes),
  brandProposals:brandReviewRecords(),approvedMedia,releaseAnnouncements
 };
 const entries=Object.keys(sections).sort().map(name=>{const json=canonicalJSON(sections[name]);return {name,bytes:Buffer.byteLength(json,"utf8"),sha256:sha256(json)};});
 const manifest={format:"cineorder-offline-review-v1",schemaVersion,sourceCommit,purpose:"private-offline-review-not-publication",sections:entries};
 return {manifest,manifestSha256:sha256(canonicalJSON(manifest)),sections};
}
export function verifyReviewSnapshot(snapshot){
 try{
  if(snapshot.manifest.format!=="cineorder-offline-review-v1"||snapshot.manifest.schemaVersion!==schemaVersion||snapshot.manifest.purpose!=="private-offline-review-not-publication"||! /^[0-9a-f]{40}$/.test(snapshot.manifest.sourceCommit))return false;
  if(sha256(canonicalJSON(snapshot.manifest))!==snapshot.manifestSha256)return false;
  const names=Object.keys(snapshot.sections).sort(),rows=snapshot.manifest.sections;
  if(names.length!==rows.length||names.some((name,i)=>name!==rows[i].name))return false;
  return rows.every(r=>{const json=canonicalJSON(snapshot.sections[r.name]);return r.bytes===Buffer.byteLength(json,"utf8")&&r.sha256===sha256(json);});
 }catch{return false;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const git=args=>execFileSync("git",args,{cwd:new URL("../",import.meta.url),encoding:"utf8"}).trim();
 if(git(["status","--porcelain","--untracked-files=all"]))throw Error("Clean checkout required; export outside repository");
 const commit=git(["rev-parse","HEAD"]);
 process.stdout.write(canonicalJSON(buildReviewSnapshot(commit))+"\n");
}
