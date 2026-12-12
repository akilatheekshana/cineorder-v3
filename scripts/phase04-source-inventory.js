import {details,episodes,episodeFacts} from "../src/editorial.js";
import {inventorySources} from "../src/source-policy.js";
const rows=inventorySources({details,episodes,episodeFacts});
const domains={};for(const r of rows){const d=domains[r.host]||{urls:0,status:r.status};d.urls++;domains[r.host]=d;}
console.log(JSON.stringify({scope:"Canonical title and episode source references only; no legal clearance inferred.",distinctUrls:rows.length,domains,rows},null,2));
