import {canonicalRightsLedger,providerRightsLedger,rightsLedgerSummary} from "../src/commercial-rights-ledger.js";
import {details,episodes,episodeFacts} from "../src/editorial.js";
const rows=canonicalRightsLedger({details,episodes,episodeFacts});
console.log(JSON.stringify({scope:"Canonical title and episode references only; other guide references and per-field rights unresolved",summary:rightsLedgerSummary(rows),providers:providerRightsLedger(),rows},null,2));
