import {details,episodes,episodeFacts} from "../src/editorial.js";
import {inventorySources,sourceAuditSummary} from "../src/source-policy.js";
const rows=inventorySources({details,episodes,episodeFacts});
const summary=sourceAuditSummary(rows);
console.log(JSON.stringify({scope:"Canonical title and episode source references only; no legal clearance inferred.",distinctUrls:rows.length,summary,rows},null,2));
