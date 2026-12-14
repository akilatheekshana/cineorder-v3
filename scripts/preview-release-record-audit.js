// Offline release-record navigation checks; no live source, indexing or deployment verification.
import {pathToFileURL} from 'node:url';
import {editorialPreviewRoutes,headingIssues} from './preview-editorial-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {releaseAnnouncements} from '../src/release-radar.js';
import {releaseRecordHref} from '../src/release-records.js';
import worker from '../src/worker.js';
export function releaseRecordRoutes(){return [...editorialPreviewRoutes(),'/release-radar/records',...releaseAnnouncements.map(r=>releaseRecordHref(r.id))];}
export async function releaseRecordAudit(){const routes=releaseRecordRoutes(),headingFailures=[];for(const route of routes.slice(-(releaseAnnouncements.length+1))){const r=await worker.fetch(new Request('https://audit.invalid'+route));const issues=headingIssues(await r.text());if(issues.length)headingFailures.push({route,issues});}return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),headingFailures};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await releaseRecordAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length||r.headingFailures.length)process.exitCode=1;}
