// Extended offline preview metadata and link audit; never publishes or activates indexing.
import {pathToFileURL} from 'node:url';
import {expandedPreviewRoutes} from './preview-expanded-inventory.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {titles} from '../src/site.js';
import {yearIndex} from '../src/catalogue-years.js';
export function yearPreviewRoutes(){return [...expandedPreviewRoutes(),'/search','/compare','/credits','/source-directory','/catalogue-years',...yearIndex(titles).map(g=>'/catalogue-years/'+g.year)];}
export async function yearPreviewAudit(){const routes=yearPreviewRoutes();return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes)};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await yearPreviewAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length)process.exitCode=1;}
