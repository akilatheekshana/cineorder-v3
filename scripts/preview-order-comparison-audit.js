// Offline route audit, not indexing or browser acceptance.
import {pathToFileURL} from 'node:url';
import {releaseRecordRoutes} from './preview-release-record-audit.js';
import {journeyRoutes} from './preview-film-journey-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {headingIssues} from './preview-editorial-audit.js';
import {local} from '../src/site.js';
import worker from '../src/worker.js';
export function comparisonRoutes(){return ['/order-comparison',...local.map(g=>'/order-comparison/'+g.id)];}
export async function comparisonAudit(){const routes=[...releaseRecordRoutes(),...journeyRoutes(),...comparisonRoutes()],headingFailures=[];for(const route of comparisonRoutes()){const r=await worker.fetch(new Request('https://audit.invalid'+route));const issues=headingIssues(await r.text());if(issues.length)headingFailures.push({route,issues});}return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),headingFailures};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await comparisonAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length||r.headingFailures.length)process.exitCode=1;}
