// Offline preview inventory, never enables indexing or deployment.
import {pathToFileURL} from 'node:url';
import {seriesPreviewRoutes} from './preview-series-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {titles} from '../src/site.js';
import {movieIndex} from '../src/movie-discovery.js';
export function moviePreviewRoutes(){return [...seriesPreviewRoutes(),'/movies',...movieIndex(titles).groups.map(g=>'/movies/'+g.id)];}
export async function moviePreviewAudit(){const routes=moviePreviewRoutes();return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes)};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await moviePreviewAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length)process.exitCode=1;}
