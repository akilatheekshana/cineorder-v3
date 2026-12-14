// Offline route inventory; no indexing activation or deployment.
import {pathToFileURL} from 'node:url';
import {yearPreviewRoutes} from './preview-year-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {titles} from '../src/site.js';
import {episodesFor,episodeFacts} from '../src/editorial.js';
import {seriesIndex} from '../src/series-directory.js';
export function seriesPreviewRoutes(){return [...yearPreviewRoutes(),'/series',...seriesIndex(titles,episodesFor,episodeFacts).map(g=>'/series/'+g.id)];}
export async function seriesPreviewAudit(){const routes=seriesPreviewRoutes();return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes)};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await seriesPreviewAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length)process.exitCode=1;}
