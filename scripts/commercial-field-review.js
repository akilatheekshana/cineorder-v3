// Offline reconciliation of existing evidence; no current terms check or clearance.
import {pathToFileURL} from 'node:url';
import {titles} from '../src/site.js';
import {details,episodes,episodeFacts} from '../src/editorial.js';
import {provenanceAudit} from '../src/field-provenance.js';
import {canonicalRightsLedger,providerRightsLedger} from '../src/commercial-rights-ledger.js';
import {classifySource} from '../src/source-policy.js';
import {assetInventory} from '../src/asset-rights.js';
import {approvedMedia} from '../src/approved-media.js';
const held={commercialClearance:false,publicationAuthorized:false};
const order=['blocked-evidence','reference-only-evidence','unreviewed-evidence','conditional-evidence','record-reference-only'];
const unique=xs=>[...new Set(xs)].sort();
export function commercialFieldReview({titleRows=titles.map(t=>t.e),titleFacts=details,episodeRows=episodes,episodeData=episodeFacts}={}){
 const audit=provenanceAudit({titles:titleRows,details:titleFacts,episodes:episodeRows,episodeFacts:episodeData});
 const ledger=canonicalRightsLedger({details:titleFacts,episodes:episodeRows,episodeFacts:episodeData});
 const providers=providerRightsLedger(),byProvider=new Map(providers.map(p=>[p.id,p]));
 const references=new Map(ledger.map(r=>[r.url,{url:r.url,provider:r.provider,status:r.policyStatus,host:r.host,ledgerRecords:[...r.records],fieldKeys:[],recordReferenceKeys:[],...held}]));
 function reference(url){if(!references.has(url)){const p=classifySource(url);references.set(url,{url,provider:p.id,status:p.status,host:p.host,ledgerRecords:[],fieldKeys:[],recordReferenceKeys:[],...held});}return references.get(url);}
 const seen=new Set(),fields=[];
 for(const r of audit.rows){const key=JSON.stringify([r.kind,r.record,r.field]);if(seen.has(key))throw Error('Duplicate field identity');seen.add(key);
  const evidence=unique(r.evidenceUrls),recordReferences=unique(r.recordReferences),statuses=unique(evidence.map(u=>reference(u).status));
  for(const u of evidence)reference(u).fieldKeys.push(key);for(const u of recordReferences)reference(u).recordReferenceKeys.push(key);
  const state=!evidence.length?'record-reference-only':statuses.includes('blocked')?'blocked-evidence':statuses.includes('reference-only')?'reference-only-evidence':statuses.includes('unreviewed')?'unreviewed-evidence':'conditional-evidence';
  fields.push({key,kind:r.kind,record:r.record,field:r.field,state,evidence,recordReferences,identifierCorroborationPending:!!r.openCorroboration,...held});
 }
 fields.sort((a,b)=>order.indexOf(a.state)-order.indexOf(b.state)||a.key.localeCompare(b.key,'en'));
 const urls=[...references.values()].sort((a,b)=>a.url.localeCompare(b.url,'en'));
 const providerGroups=new Map();for(const r of urls){if(!providerGroups.has(r.provider))providerGroups.set(r.provider,{provider:r.provider,policy:byProvider.get(r.provider)??null,urls:0,fieldKeys:new Set(),recordReferenceKeys:new Set(),...held});const p=providerGroups.get(r.provider);p.urls++;for(const k of r.fieldKeys)p.fieldKeys.add(k);for(const k of r.recordReferenceKeys)p.recordReferenceKeys.add(k);}
 const groups=[...providerGroups.values()].map(p=>({...p,explicitFieldCount:p.fieldKeys.size,recordReferenceFieldCount:p.recordReferenceKeys.size,fieldKeys:undefined,recordReferenceKeys:undefined})).sort((a,b)=>b.explicitFieldCount-a.explicitFieldCount||a.provider.localeCompare(b.provider,'en'));
 const assets=assetInventory().assets.map(a=>({...a,...held}));
 const counts={fields:fields.length,byState:Object.fromEntries(order.map(s=>[s,fields.filter(f=>f.state===s).length])),references:urls.length,canonicalLedgerReferences:ledger.length,evidenceOnlyReferences:urls.filter(r=>!r.ledgerRecords.length&&r.fieldKeys.length).length,providers:groups.length,assetInventoryEntries:assets.length,approvedRegistryEntries:approvedMedia.length};
 return {status:'offline-commercial-field-review',...held,currentTermsVerified:false,counts,groups,fields,references:urls,assets,note:'Populated field review only; evidence and record citations remain distinct. Provider policy is historical, not field clearance. Counts overlap across providers. Existing media registry is unchanged; this report does not review or revoke approvals. No import or publication is supported.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(commercialFieldReview(),null,2));
