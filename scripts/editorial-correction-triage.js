// Offline triage of explicitly supplied structured correction drafts. No submission or publication.
import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {buildFeedbackDraft} from '../src/feedback-draft.js';
import {seoReviewScope,seoReviewAliases} from './seo-release-review.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
const held={publicationAuthorized:false,commercialClearance:false,sourceVerified:false,correctionApplied:false};
export function correctionTriage(drafts){
 if(!Array.isArray(drafts)||drafts.length>100)throw Error('Use at most 100 explicit drafts');
 const paths=new Set(seoReviewScope()),aliases=new Map(seoReviewAliases([...paths]).aliases.map(a=>[a.path,a.preferredPath])),seen=new Set(),rows=[],groups=new Map();let duplicates=0;
 for(const input of drafts){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).length!==7||!['schema','status','category','page','issue','expected','evidence'].every(k=>Object.hasOwn(input,k))||input.schema!==1||input.status!=='local-draft-not-submitted')throw Error('Invalid correction draft');
  const canonical=buildFeedbackDraft(input,'json'),v=JSON.parse(canonical);
  if(Object.keys(v).some(k=>v[k]!==input[k]))throw Error('Noncanonical correction draft');
  const id=hash(canonical);if(seen.has(id)){duplicates++;continue;}seen.add(id);
  const preferred=paths.has(v.page)?v.page:aliases.get(v.page)??null;
  const state=!v.page?'unspecified':paths.has(v.page)?'known-page':preferred?'known-alias':'unmatched-page';
  const row={id,category:v.category,pageState:state,preferredPath:preferred,hasEvidence:!!v.evidence,...held};rows.push(row);
  const key=JSON.stringify([v.category,preferred,state]);if(!groups.has(key))groups.set(key,{category:v.category,preferredPath:preferred,pageState:state,reportIds:[]});groups.get(key).reportIds.push(id);
 }
 return {schema:1,status:'offline-correction-triage',...held,counts:{input:drafts.length,unique:rows.length,duplicates,groups:groups.size,unmatched:rows.filter(r=>r.pageState==='unmatched-page').length},rows,groups:[...groups.values()],note:'No evidence links opened or correction claims verified. Original issue text, evidence URLs and unmatched user-entered paths are omitted from this report. Keep original drafts private; fingerprints are for local matching, not anonymity. All reports require human review.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const files=process.argv.slice(2);if(!files.length||files.length>100)throw Error('Specify 1–100 local JSON drafts');const drafts=files.map(file=>{const st=statSync(file);if(!st.isFile()||st.size>32768)throw Error('Invalid draft file');return JSON.parse(readFileSync(file,'utf8'));});console.log(JSON.stringify(correctionTriage(drafts),null,2));}
