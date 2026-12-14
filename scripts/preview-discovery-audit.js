// Offline route inventory; no indexing activation or deployment.
import {pathToFileURL} from 'node:url';
import {moviePreviewRoutes} from './preview-movie-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
export function discoveryPreviewRoutes(){return [...moviePreviewRoutes(),'/discover'];}
export async function discoveryPreviewAudit(){const routes=discoveryPreviewRoutes();return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes)};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await discoveryPreviewAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length)process.exitCode=1;}
