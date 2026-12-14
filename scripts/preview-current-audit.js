// Reproducible full current preview audit; not a sitemap or live browser certification.
import {pathToFileURL} from 'node:url';
import {destinationSeeds,destinationAudit} from './preview-destination-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
export function currentPreviewSeeds(){return [...destinationSeeds(),'/episode-explorer','/universe-effort','/film-connections','/title-evidence','/catalogue-scope','/editorial-standards'];}
export function currentContentRoutes(){return currentPreviewSeeds().filter(r=>!['/watchlist','/data-vault'].includes(r));}
export async function currentPreviewAudit(){const seeds=currentPreviewSeeds(),routes=currentContentRoutes();if(new Set(seeds).size!==seeds.length)throw Error('Duplicate current preview seed');return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),destinations:await destinationAudit(seeds)};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await currentPreviewAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length||r.destinations.failures.length)process.exitCode=1;}
