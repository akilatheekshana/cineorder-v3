// Offline inventory of the single new planner route, not publication or browser acceptance.
import {pathToFileURL} from 'node:url';
import {releaseRecordRoutes} from './preview-release-record-audit.js';
import {journeyRoutes} from './preview-film-journey-audit.js';
import {comparisonRoutes} from './preview-order-comparison-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {headingIssues} from './preview-editorial-audit.js';
import worker from '../src/worker.js';
export async function routePlannerAudit(){const routes=[...releaseRecordRoutes(),...journeyRoutes(),...comparisonRoutes(),'/route-planner'],headingFailures=headingIssues(await (await worker.fetch(new Request('https://audit.invalid/route-planner'))).text());return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),headingFailures};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await routePlannerAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length||r.headingFailures.length)process.exitCode=1;}
