// Offline inventory only; no indexing, browser or production acceptance.
import {pathToFileURL} from 'node:url';
import {releaseRecordRoutes} from './preview-release-record-audit.js';
import {headingIssues} from './preview-editorial-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {filmJourneyIndex} from '../src/film-journeys.js';
import {titles} from '../src/site.js';
import {details} from '../src/editorial.js';
import worker from '../src/worker.js';
export function journeyRoutes(){return ['/film-journeys',...filmJourneyIndex(titles,details).map(j=>'/film-journeys/'+j.id)];}
export async function journeyAudit(){const routes=[...releaseRecordRoutes(),...journeyRoutes()],headingFailures=[];for(const route of journeyRoutes()){const res=await worker.fetch(new Request('https://audit.invalid'+route));const issues=headingIssues(await res.text());if(issues.length)headingFailures.push({route,issues});}return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),headingFailures};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await journeyAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length||r.headingFailures.length)process.exitCode=1;}
