import test from "node:test";
import assert from "node:assert/strict";
import {identifierCandidatesR100,matchingIdentifierEvidence} from "../src/identifier-corroboration.js";
import {classifySource,inventorySources,sourceAuditSummary} from "../src/source-policy.js";
import {provenanceAudit} from "../src/field-provenance.js";
import {details,episodes,episodeFacts} from "../src/editorial.js";
import {titles,renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R100 reclassifies priority providers conservatively without approving imports",()=>{
 for(const u of ["https://www.boxofficemojo.com/title/tt0076759/","https://www.starwars.com/a","https://www.20thcenturystudios.com/a","https://press.disneyplus.com/a","https://www.universalpicturesathome.com/a","https://www.dc.com/a","https://www.paramountplus.com/a","https://www.dreamworks.com/a"])assert.equal(classifySource(u).status,"reference-only");
 assert.equal(classifySource("https://www.starwars.com.evil.example/a").status,"unreviewed");
 const a=sourceAuditSummary(inventorySources({details,episodes,episodeFacts}));assert.equal(a.total,2081);assert.equal(a.hosts.length,110);assert.ok(a.statuses.unreviewed<798);console.log("R100 canonical policy counts",JSON.stringify(a.statuses));console.log("R100 remaining unreviewed hosts",JSON.stringify(a.hosts.filter(h=>h.status==="unreviewed").slice(0,20)));
});
test("R100 exact open-data identifier matches preserve old references and reject mismatches or seasons",()=>{
 assert.equal(Object.keys(identifierCandidatesR100).length,6);
 for(const [id,c] of Object.entries(identifierCandidatesR100)){const f=details[id];assert.ok(f);assert.equal(matchingIdentifierEvidence(id,f),c);assert.equal(matchingIdentifierEvidence(id,{...f,imdbId:"tt0000000"}),null);assert.equal(matchingIdentifierEvidence(id,{...f,imdbSeason:1}),null);assert.ok(f.imdbSource);const page=renderRoute("/title/"+id);assert.equal(page.status,200);assert.ok(page.html.includes(c.source));assert.ok(page.html.includes("historical source retained"));assert.ok(page.html.includes(f.imdbSource));}
 const a=provenanceAudit({titles:titles.map(t=>t.e),details,episodes,episodeFacts});assert.equal(a.counts.openIdentifierCorroboration,6);assert.equal(a.counts.total,5921);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);console.log("R100 field provenance counts",JSON.stringify(a.counts));
});
