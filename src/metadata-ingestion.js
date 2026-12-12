// New metadata proposals only; never mutates the existing catalogue or publishes a candidate.
import {classifySource} from "./source-policy.js";
const properties=Object.freeze({imdbId:"P345",director:"P57",cast:"P161",genres:"P136",language:"P364",date:"P577",runtime:"P2047"});
const fieldValue=(k,v)=>{
 if(k==="imdbId")return typeof v==="string"&&/^tt[0-9]{7,}$/.test(v);
 if(k==="runtime")return Number.isInteger(v)&&v>0&&v<=1440;
 if(k==="date")return typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
 const text=x=>typeof x==="string"&&x.trim().length>0&&x.length<=200&&!/[<>\u0000-\u001f]/.test(x);
 return k==="cast"||k==="genres"?Array.isArray(v)&&v.length>0&&v.length<=50&&v.every(text):text(v);
};
export function assessMetadataProposal(p,existing){
 const reject=reason=>({accepted:false,reason,publish:false});
 if(!p||!existing||!Object.hasOwn(existing,p.recordId))return reject("unknown-record");
 if(!Object.hasOwn(properties,p.field)||p.property!==properties[p.field])return reject("unsupported-field");
 const c=classifySource(p.source);
 // Only structured CC0 Wikidata statements are eligible in this initial gate.
 // Reference-only, unknown, blocked, TVmaze/ShareAlike and other sources stay in review.
 if(c.id!=="wikidata"||typeof p.entityId!=="string"||!/^Q[1-9][0-9]*$/.test(p.entityId)||p.source!=="https://www.wikidata.org/wiki/"+p.entityId||p.license!=="CC0-1.0"||p.licenseUrl!=="https://creativecommons.org/publicdomain/zero/1.0/")return reject("source-or-license-not-approved");
 if(p.method!=="structured-statement"||p.entityMatchReviewed!==true||p.fieldEvidenceReviewed!==true||typeof p.reviewer!=="string"||!p.reviewer.trim()||typeof p.evidence!=="string"||!p.evidence.trim())return reject("review-evidence-required");
 if(!fieldValue(p.field,p.value))return reject("invalid-value");
 const old=existing[p.recordId]?.[p.field];
 if(old!==undefined&&old!==null&&JSON.stringify(old)!==JSON.stringify(p.value))return reject("existing-value-conflict");
 return {accepted:true,reason:old===undefined||old===null?"eligible-missing-field-proposal":"eligible-corroboration",publish:false,recordId:p.recordId,field:p.field};
}
