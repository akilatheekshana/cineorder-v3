// Offline graph including the comparison hub and its search entry point; no indexing activation.
import {pathToFileURL} from 'node:url';
import {expandedPreviewRoutes} from './preview-expanded-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
export function comparisonPreviewRoutes(){return [...expandedPreviewRoutes(),'/search','/compare'];}
export async function comparisonPreviewGraph(){return previewLinkGraph(comparisonPreviewRoutes());}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await comparisonPreviewGraph();console.log(JSON.stringify(r,null,2));if(r.failures.length||r.unreachable.length)process.exitCode=1;}
