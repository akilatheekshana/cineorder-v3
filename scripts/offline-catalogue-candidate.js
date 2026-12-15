// Trusted local-only entry point. No Worker import, routes, canonical writes or publication.
import {canonicalJSON as json} from "./catalogue-export.js";
import {createOfflineAdmin} from "./offline-admin.js";
import {workspaceDescriptor} from "./offline-workspace-files.js";
import {projectCandidate,verifyProjection,rollbackProjection} from "./catalogue-candidate-core.js";
import {writeReceipt,verifyReceipt} from "./offline-candidate-receipt.js";
import {renderPrivateCandidateReview,savePrivateCandidateReview} from "./offline-candidate-review.js";
function withVerifiedInputs(snapshot,principals,workspacePath,checkpoint,selection,run){
 const descriptor=workspaceDescriptor(snapshot,principals);
 if(!checkpoint||json(checkpoint.descriptor)!==json(descriptor))throw Error("External workspace descriptor mismatch");
 const auditor=principals.find(p=>p.role==="auditor");
 if(!auditor)throw Error("Separate offline auditor required");
 const session=createOfflineAdmin(snapshot,principals,{path:workspacePath,create:false});
 try{
  const input=session.candidateInputs(auditor.id,checkpoint.audit);
  if(json(input.descriptor)!==json(descriptor)||input.audit.publicationAuthorized!==false)throw Error("Offline workspace boundary mismatch");
  return run({...input,selection});
 }finally{session.close();}
}
export function buildOfflineCandidate(snapshot,principals,path,checkpoint,selection){
 return withVerifiedInputs(snapshot,principals,path,checkpoint,selection,projectCandidate);
}
export function verifyOfflineCandidate(snapshot,principals,path,checkpoint,selection,candidate,externalSeal){
 return withVerifiedInputs(snapshot,principals,path,checkpoint,selection,input=>verifyProjection(candidate,externalSeal,input));
}
export function rollbackOfflineCandidate(snapshot,principals,path,checkpoint,selection,candidate,externalSeal){
 return withVerifiedInputs(snapshot,principals,path,checkpoint,selection,input=>rollbackProjection(candidate,externalSeal,input));
}
// Persist only the blocked manifest and exact diffs; replay remains mandatory on every read.
// The independent external seal is supplied by the trusted operator, never read from the receipt.
export function saveOfflineCandidateReceipt(snapshot,principals,path,checkpoint,selection,receiptPath,externalSeal){
 return withVerifiedInputs(snapshot,principals,path,checkpoint,selection,input=>writeReceipt(receiptPath,projectCandidate(input),externalSeal));
}
export function verifyOfflineCandidateReceipt(snapshot,principals,path,checkpoint,selection,receiptPath,externalSeal){
 return withVerifiedInputs(snapshot,principals,path,checkpoint,selection,input=>verifyReceipt(receiptPath,projectCandidate(input),externalSeal));
}
// Human-readable reports use fresh projection and the independently retained seal.
export function offlineCandidateReviewHTML(snapshot,principals,path,checkpoint,selection,externalSeal){
 return withVerifiedInputs(snapshot,principals,path,checkpoint,selection,input=>renderPrivateCandidateReview(projectCandidate(input),externalSeal));
}
export function saveOfflineCandidateReview(snapshot,principals,path,checkpoint,selection,reportPath,externalSeal){
 return withVerifiedInputs(snapshot,principals,path,checkpoint,selection,input=>savePrivateCandidateReview(projectCandidate(input),externalSeal,reportPath));
}
