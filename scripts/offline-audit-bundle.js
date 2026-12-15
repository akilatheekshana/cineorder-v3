// Exact-source offline audit receipts. Not an independent signature or release approval.
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {lstatSync,realpathSync,mkdirSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {resolve,relative,isAbsolute,sep,dirname,basename} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {sourceInventory,sourceDigest} from './regression-evidence.js';
import {releaseRowsValid,queryRowsValid} from './seo-evidence-integrity.js';
const root=fileURLToPath(new URL('..',import.meta.url));
export const offlineAuditNames=Object.freeze(['preview-current-audit','route-integrity-audit','preview-form-audit','preview-security-audit','preview-page-weight','preview-seo-inventory','preview-link-graph','seo-release-review','seo-query-review']);
const hash=v=>createHash('sha256').update(v).digest('hex');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const empty=v=>Array.isArray(v)&&v.length===0;
const positive=v=>Number.isSafeInteger(v)&&v>0;
const boundary={productionAuthorized:false,indexingAuthorized:false,independentApproval:false,browserPerformanceVerified:false};
export function auditReportPassed(name,r){
 if(!r||typeof r!=='object'||Array.isArray(r))return false;
 if(name==='preview-current-audit')return auditReportPassed('preview-seo-inventory',r.metadata)&&auditReportPassed('preview-link-graph',r.graph)&&r.metadata.routes===r.graph.routes&&empty(r.destinations?.failures)&&positive(r.destinations.checkedRequests);
 if(!empty(r.failures))return false;
 switch(name){
  case 'route-integrity-audit':return positive(r.seedRoutes)&&positive(r.checkedRoutes)&&r.checkedRoutes>=r.seedRoutes;
  case 'preview-form-audit':return r.status==='offline-rendered-get-form-sampling'&&positive(r.seedRoutes)&&positive(r.uniqueSubmissions);
  case 'preview-security-audit':return r.status==='offline-checks-passed'&&positive(r.routes)&&r.requests===7*r.routes&&r.independentApproval===false&&r.productionAuthorized===false;
  case 'preview-page-weight':return r.status==='offline-page-weight-review'&&positive(r.scope)&&r.reviewed===r.scope&&r.rows?.length===r.scope&&r.productionAuthorized===false&&r.browserPerformanceVerified===false;
  case 'preview-seo-inventory':return r.status==='offline-preview-only'&&r.indexingAuthorized===false&&positive(r.routes)&&r.rows?.length===r.routes&&empty(r.duplicateTitles)&&empty(r.duplicateDescriptions);
  case 'preview-link-graph':return r.status==='offline-preview-only'&&r.indexingAuthorized===false&&positive(r.routes)&&r.rows?.length===r.routes&&r.reachable===r.routes&&empty(r.unreachable);
  case 'seo-release-review':return r.status==='draft-review-ready'&&r.indexingAuthorized===false&&r.publicationAuthorized===false&&r.redirectsAuthorized===false&&r.structuredDataAuthorized===false&&positive(r.scope?.preferredPaths)&&positive(r.scope.aliases)&&positive(r.scope.legacyRoutes)&&r.rows?.length===r.scope.preferredPaths&&r.aliases?.length===r.scope.aliases&&r.legacyRoutes?.length===r.scope.legacyRoutes&&r.aliases.every(a=>a.defaultHtmlEquivalent===true&&a.redirectAuthorized===false)&&releaseRowsValid(r);
  case 'seo-query-review':return r.status==='draft-query-review-ready'&&r.indexingAuthorized===false&&r.publicationAuthorized===false&&r.canonicalAuthorized===false&&positive(r.uniqueQueryPaths)&&r.rows?.length===r.uniqueQueryPaths&&r.rows.every(a=>a.indexingAuthorized===false&&a.canonicalAuthorized===false&&a.publicationAuthorized===false)&&queryRowsValid(r);
  default:return false;
 }
}
function external(checkout,path,existing){
 const dir=existing?realpathSync(path):resolve(realpathSync(dirname(resolve(path))),basename(resolve(path))),rel=relative(realpathSync(checkout),dir);
 if(!rel||(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep)))throw Error('Audit directory must be outside checkout');return dir;
}
function read(dir,name){const p=resolve(dir,name),st=lstatSync(p);if(!st.isFile()||st.size>16*1024*1024)throw Error('Invalid audit evidence file: '+name);return readFileSync(p);}
export function runOfflineAuditBundle(output,checkout=root){
 checkout=realpathSync(checkout);const dir=external(checkout,output,false),before=sourceInventory(checkout);mkdirSync(dir,{mode:0o700});const reports=[];let release=null;
 for(const name of offlineAuditNames){
  const child=spawnSync(process.execPath,['scripts/'+name+'.js'],{cwd:checkout,encoding:'buffer',maxBuffer:16*1024*1024,timeout:1800000,stdio:['ignore','pipe','pipe']});
  if(child.status!==0||child.signal!==null||child.error)throw Error('Audit failed: '+name);
  const bytes=child.stdout,value=JSON.parse(bytes.toString('utf8'));if(!auditReportPassed(name,value)||name==='seo-query-review'&&(!release||!queryRowsValid(value,release)))throw Error('Audit report gate failed: '+name);if(name==='seo-release-review')release=value;
  const file=name+'.json';writeFileSync(resolve(dir,file),bytes,{flag:'wx',mode:0o600});reports.push({name,file,sha256:hash(bytes),bytes:bytes.length});
 }
 if(!same(before,sourceInventory(checkout)))throw Error('Source changed during offline audits');
 const manifest={schema:1,status:'offline-audit-bundle-complete',node:process.version,sourceDigest:sourceDigest(before),sourceFiles:Object.keys(before).length,reports,...boundary};
 const bytes=Buffer.from(JSON.stringify(manifest,null,2)+'\n');writeFileSync(resolve(dir,'manifest.json'),bytes,{flag:'wx',mode:0o600});return {manifest,manifestSha256:hash(bytes),...boundary};
}
export function verifyOfflineAuditBundle(directory,expectedManifestSha256,checkout=root){
 const dir=external(checkout,directory,true),bytes=read(dir,'manifest.json'),manifest=JSON.parse(bytes.toString('utf8')),source=sourceInventory(checkout);
 if(typeof expectedManifestSha256!=='string'||hash(bytes)!==expectedManifestSha256||manifest.schema!==1||manifest.status!=='offline-audit-bundle-complete'||manifest.node!==process.version||manifest.sourceDigest!==sourceDigest(source)||manifest.sourceFiles!==Object.keys(source).length||Object.entries(boundary).some(([k,v])=>manifest[k]!==v)||!Array.isArray(manifest.reports)||manifest.reports.length!==offlineAuditNames.length)throw Error('Audit manifest or source mismatch');
 const expected=['manifest.json',...offlineAuditNames.map(n=>n+'.json')].sort();if(!same(readdirSync(dir).sort(),expected))throw Error('Audit evidence inventory differs');
 let release=null;for(const [i,name] of offlineAuditNames.entries()){const row=manifest.reports[i],file=name+'.json',b=read(dir,file),value=JSON.parse(b.toString('utf8'));if(row?.name!==name||row.file!==file||row.bytes!==b.length||row.sha256!==hash(b)||!auditReportPassed(name,value)||name==='seo-query-review'&&(!release||!queryRowsValid(value,release)))throw Error('Audit evidence differs: '+name);if(name==='seo-release-review')release=value;}
 return {status:'offline-audit-bytes-matched',manifestSha256:expectedManifestSha256,sourceDigest:manifest.sourceDigest,reports:manifest.reports.length,...boundary,note:'Matches pinned local audit bytes and current source; does not authenticate the runner or replace independent acceptance.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const [op,dir,digest,...rest]=process.argv.slice(2);if(!dir||rest.length)throw Error('Use --run NEW_DIRECTORY or --verify DIRECTORY MANIFEST_SHA256');let result;if(op==='--run'&&!digest)result=runOfflineAuditBundle(dir);else if(op==='--verify'&&digest)result=verifyOfflineAuditBundle(dir,digest);else throw Error('Invalid audit operation');console.log(JSON.stringify(result,null,2));}
