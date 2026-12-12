import {details,episodes,episodeFacts} from "../src/editorial.js";
import {titles} from "../src/site.js";
import {provenanceAudit} from "../src/field-provenance.js";
console.log(JSON.stringify(provenanceAudit({titles:titles.map(t=>t.e),details,episodes,episodeFacts}),null,2));
