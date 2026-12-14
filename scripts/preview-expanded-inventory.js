// Expanded offline indexability audit, not a sitemap or publication workflow.
import {pathToFileURL} from 'node:url';
import {previewRoutes,previewInventory} from './preview-seo-inventory.js';
import {local,titles} from '../src/site.js';
export function expandedPreviewRoutes(){return [...previewRoutes(),'/guides/star-wars/clone-wars','/catalogue-coverage','/privacy.html','/terms.html',...local.flatMap(g=>['/watch-orders/'+g.id,'/catalogue-coverage/'+g.id]),...titles.map(({g,e})=>'/catalogue-coverage/'+g.id+'/'+e.id)];}
export async function expandedPreviewInventory(){const result=await previewInventory(expandedPreviewRoutes());return {...result,scope:'Extended public-content and informational preview routes; excludes personal, review-only and query variants'};}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const result=await expandedPreviewInventory();console.log(JSON.stringify(result,null,2));if(result.failures.length||result.duplicateTitles.length||result.duplicateDescriptions.length)process.exitCode=1;}
