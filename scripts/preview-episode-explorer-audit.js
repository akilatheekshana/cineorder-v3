// Offline coverage of the new episode explorer; no browser or indexing acceptance.
import {destinationSeeds,destinationAudit} from './preview-destination-audit.js';
import {previewInventory} from './preview-seo-inventory.js';
import {previewLinkGraph} from './preview-link-graph.js';
import {headingIssues} from './preview-editorial-audit.js';
import worker from '../src/worker.js';
const seeds=[...destinationSeeds(),'/episode-explorer'],routes=seeds.filter(r=>!['/watchlist','/data-vault'].includes(r));
const result={metadata:await previewInventory(routes),graph:await previewLinkGraph(routes),destinations:await destinationAudit(seeds),headingIssues:headingIssues(await (await worker.fetch(new Request('https://audit.invalid/episode-explorer'))).text())};
console.log(JSON.stringify(result,null,2));
if(result.metadata.failures.length||result.metadata.duplicateTitles.length||result.metadata.duplicateDescriptions.length||result.graph.failures.length||result.graph.unreachable.length||result.destinations.failures.length||result.headingIssues.length)process.exitCode=1;
