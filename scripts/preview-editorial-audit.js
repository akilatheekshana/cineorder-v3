// Offline metadata, link and simple static heading audit; not browser accessibility certification.
import {pathToFileURL} from 'node:url';
import {discoveryPreviewRoutes} from './preview-discovery-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {editorialArticles} from '../src/editorial-library.js';
import worker from '../src/worker.js';
export function editorialPreviewRoutes(){return [...discoveryPreviewRoutes(),'/editorial',...editorialArticles.map(a=>'/editorial/'+a.id)];}
export function headingIssues(html){const headings=[...html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map(m=>[Number(m[1]),m[2].replace(/<[^>]*>/g,'').trim()]);const issues=[];if(headings.filter(h=>h[0]===1).length!==1)issues.push('Expected one h1');if(headings[0]?.[0]!==1)issues.push('First heading is not h1');if(headings.some((h,i)=>i&&h[0]>headings[i-1][0]+1))issues.push('Heading level skipped');if(headings.some(h=>!h[1]))issues.push('Empty heading');return issues;}
export async function editorialPreviewAudit(){const routes=editorialPreviewRoutes(),headingFailures=[];for(const route of [...routes,'/watchlist','/data-vault']){const r=await worker.fetch(new Request('https://audit.invalid'+route));const issues=headingIssues(await r.text());if(issues.length)headingFailures.push({route,issues});}return {metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),headings:{scope:routes.length+2,failures:headingFailures,note:'Static heading pattern checks only; not a complete accessibility evaluation.'}};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await editorialPreviewAudit();console.log(JSON.stringify(r,null,2));if(r.metadata.failures.length||r.metadata.duplicateTitles.length||r.metadata.duplicateDescriptions.length||r.graph.failures.length||r.graph.unreachable.length||r.headings.failures.length)process.exitCode=1;}
