// Trusted local-only entry point. No Worker import, routes, canonical writes or publication.
import {canonicalJSON as json} from "./catalogue-export.js";
import {normalizeSnapshot} from "./catalogue-import.js";
import {createOfflineAdmin} from "./offline-admin.js";
import {workspaceDescriptor} from "./offline-workspace-files.js";
import {projectCandidate,verifyProjection,rollbackProjection} from "./catalogue-candidate-core.js";
function withVerifiedInputs(snapshot,principals,workspacePath,checkpoint,selection,run){
 const descriptor=workspaceDescriptor(snapshot,principals);
 if(!checkpoint||json(checkpoint.descriptor)!==json(descriptor))throw Error("External workspace descriptor mismatch");
 const auditor=principals.find(p=>p.role==="auditor");
 if(!auditor)throw Error("Separate offline auditor required");
 const session=createOfflineAdmin(snapshot,principals,{path:workspacePath,create:false});
 try{
  const checked=session.verifyBaseline();
  if(json(checked.audit)!==json(checkpoint.audit))throw Error("External audit checkpoint mismatch");
  const model=session.actors[auditor.id].dashboard();
  if(model.baseRevision!=="review:"+descriptor.manifest||model.publicationAuthorized!==false||model.authActivated!==false)throw Error("Offline workspace boundary mismatch");
  const rows=normalizeSnapshot(snapshot);
  return run({rows,descriptor,audit:checked.audit,principals,proposals:model.proposals,selection});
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
