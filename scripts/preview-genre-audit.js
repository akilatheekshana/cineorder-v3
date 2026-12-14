// Offline route, metadata and heading checks; no indexing or deployment authorization.
import {pathToFileURL} from 'node:url';
import {releaseRecordRoutes} from './preview-release-record-audit.js';
import {journeyRoutes} from './preview-film-journey-audit.js';
import {comparisonRoutes} from './preview-order-comparison-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {headingIssues} from './preview-editorial-audit.js';
import {genreIndex} from '../src/genre-explorer.js';
import {titles} from '../src/site.js';
import {details} from '../src/editorial.js';
import worker from '../src/worker.js';
export function genreRoutes(){return ['/genres',...genreIndex(titles,details).map(g=>'/genres/'+g.id)];}
export async function genreAudit(){const routes=[...releaseRecordRoutes(),...journeyRoutes(),...comparisonRoutes(),'/route-planner',...genreRoutes()],headingFailures=[];for(const route of genreRoutes()){const r=await worker.fetch(new Request('https://audit.invalid'+route));const issues=headingIssues(await r.text());if(issues.length)headingFailures.push({route,issues});}return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),headingFailures};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await genreAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length||r.headingFailures.length)process.exitCode=1;}
