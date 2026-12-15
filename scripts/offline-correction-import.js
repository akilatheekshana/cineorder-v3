// A manually supplied local correction report is untrusted, not an editorial decision.
import {buildFeedbackDraft} from '../src/feedback-draft.js';
const keys=['category','evidence','expected','issue','page','schema','status'];
export function parseCorrectionDraft(raw){
 if(typeof raw!=='string'||raw.length>20000)throw Error('Invalid correction report size');
 let value;try{value=JSON.parse(raw);}catch{throw Error('Invalid correction report JSON');}
 if(!value||Object.getPrototypeOf(value)!==Object.prototype||Object.keys(value).sort().join('|')!==keys.join('|')||value.schema!==1||value.status!=='local-draft-not-submitted'||value.category!=='catalogue')throw Error('Invalid catalogue correction report');
 // The schema has only scalar values. Count member delimiters outside strings
 // to reject duplicate or escaped-equivalent keys discarded by JSON.parse.
 let count=0,quoted=false;
 for(let i=0;i<raw.length;i++){const c=raw[i];if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false;}else if(c==='"')quoted=true;else if(c===':')count++;}
 if(count!==keys.length)throw Error('Ambiguous correction report keys');
 const normalized=JSON.parse(buildFeedbackDraft(value,'json'));
 if(keys.some(k=>normalized[k]!==value[k]))throw Error('Correction report fields differ from the local export format');
 const match=/^\/(title|episode)\/([a-z0-9][a-z0-9-]{0,127})$/.exec(normalized.page);
 if(!match)throw Error('Correction report requires a preferred record path');
 return {report:normalized,kind:match[1],entityId:match[2]};
}
