// Local owner handoff, not an approval or deployment mechanism.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {phase04Acceptance,phase04Gates} from '../src/phase04-acceptance.js';
import {phase05Acceptance,phase05Gates} from '../src/phase05-acceptance.js';
import {verifyPublicEvidence} from './regression-evidence.js';
import {publicGroups,parsePublicSummary,auditPublicSkips} from './public-regression.js';
const root=fileURLToPath(new URL('..',import.meta.url));
const requirements='docs/Cineorder_V3_Master_Requirements_R4.md';
const historical='docs/atmospheric-review/';
// Named remaining acceptance gates from the living register and subsequent checkpoint documents.
const tasks=[
 ['catalogue','03',['CAT-04','CAT-05'],['docs/PHASE03-ACCEPTANCE-E7.json'], 'Complete field-level source and factual review; obtain scope and exception signoff.'],
 ['commercial','04',['OPS-06'],['docs/PHASE04-E1-ACCEPTANCE-R108.json'], 'Verify commercial terms and exact rights for metadata, artwork, fonts, icons, trailers and credits.'],
 ['runtime','04',['TECH-04','OPS-06'],[historical+'R186-CONSOLIDATED-RUNTIME-LICENCE-REVIEW.md'], 'Complete exact build dependency, native notice and bundle evidence in approved isolation.'],
 ['design','05',['UX-01','UX-06'],['docs/PHASE05-OWNER-APPROVAL-R123.md'], 'Approve identity, palette, artwork and visual proposals; verify raster and platform rendering.'],
 ['private-admin','06',['TECH-02','TECH-04'],[historical+'R158-ACCEPTANCE-STATUS.md','docs/PHASE06-C3-REVIEW-R139.md'], 'Complete independent private administration acceptance, including Windows cross-account evidence or explicitly accepted POSIX-only scope.'],
 ['accounts','07',['USR-01','USR-05'],[historical+'R186-CONSOLIDATED-RUNTIME-LICENCE-REVIEW.md'], 'Approve and validate isolated runtime, persistent authentication, account recovery, permissions, export/deletion and hosted synchronization before activation.'],
 ['release-sources','09',['CAT-04','UX-04'],['docs/PHASE05-E2-RELEASE-RADAR-R118.json'], 'Recheck release sources, precision, territory and freshness without inferring availability.'],
 ['indexing','10',['OPS-01','OPS-02'],[historical+'R262-SEO-RELEASE-REVIEW.md',historical+'R264-STRUCTURED-DATA-REVIEW.md'], 'Approve index scope, redirects, canonical and structured data; verify production behavior only after separate authorization.'],
 ['support','11',['OPS-03'],[historical+'R265-LOCAL-FEEDBACK-DRAFT.md'], 'Configure owner-approved public support contact, privacy/terms, corrections and takedown procedure.'],
 ['operations','11',['OPS-04','TECH-04'],[historical+'R266-OPERATIONS-CAPACITY-REVIEW.md','docs/PUBLIC-WORKER-98c023e.json'], 'Verify current free limits, actual billing and usage, monitoring, incident and rollback arrangements.'],
 ['security','11',['TECH-04','USR-05'],[historical+'R263-PREVIEW-SECURITY-AUDIT.md'], 'Obtain independent security review; validate hosted controls and abuse protection before activation.'],
 ['browser','12',['UX-05','TECH-04'],[historical+'R257-BROWSER-AUDIT-GATES.md'], 'Complete permitted real-browser, physical device, keyboard, screen-reader, contrast and reflow verification.'],
 ['staging','13',['TECH-04','OPS-01'],[historical+'R165-STAGING-SPLIT.md'], 'Verify exact approved staging build, public and private acceptance, migration and rollback; obtain separate explicit production approval.'],
 ['monetization','14',['OWN-02','OPS-06'],[requirements], 'Choose revenue model only with owner approval; verify current policies, commercial permissions, privacy/consent and no-cost eligibility before enabling revenue.']
];
export function releaseReadiness(evidenceDirectory,checkout=root){
 const regression=verifyPublicEvidence(checkout,evidenceDirectory,publicGroups,parsePublicSummary,auditPublicSkips);
 const checks=tasks.map(([id,phase,requirementIds,docs,action])=>({id,phase,requirementIds,status:'pending-acceptance',action,evidence:[...new Set([requirements,...docs])].map(path=>({path,sha256:createHash('sha256').update(readFileSync(resolve(checkout,path))).digest('hex')}))}));
 return {status:regression.status==='byte-integrity-matched'?'public-evidence-matched-release-held':'public-evidence-incomplete-release-held',regression,phase04:{complete:false,blocking:phase04Acceptance().blocking,recordedGates:phase04Gates.map(g=>({id:g.id,status:g.status}))},phase05:{complete:false,blocking:phase05Acceptance().blocking,recordedGates:phase05Gates.map(g=>({id:g.id,status:g.status}))},checks,counts:{pendingAcceptance:checks.length},productionAuthorized:false,monetizationAuthorized:false,independentApproval:false,accountActivationAuthorized:false,note:'Current local regression bytes and historical gate references only. Historical evidence is not fresh acceptance. This tool deliberately does not accept approval inputs, check live provider terms, or deploy, enable indexing, accounts or revenue.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){if(process.argv.length!==3)throw Error('Usage: node scripts/release-readiness-review.js REGRESSION_EVIDENCE_DIRECTORY');const r=releaseReadiness(process.argv[2]);console.log(JSON.stringify(r,null,2));if(r.regression.status!=='byte-integrity-matched')process.exitCode=1;}
