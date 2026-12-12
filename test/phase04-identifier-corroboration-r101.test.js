import test from "node:test";
import assert from "node:assert/strict";
import {identifierCandidatesR100,identifierCandidatesR101,matchingIdentifierEvidence} from "../src/identifier-corroboration.js";
import {classifySource,inventorySources,sourceAuditSummary} from "../src/source-policy.js";
import {provenanceAudit} from "../src/field-provenance.js";
import {details,episodes,episodeFacts} from "../src/editorial.js";
import {titles,renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R101 conservative priority-provider review preserves inventory",()=>{
 for(const u of ["https://catalog.afi.com/x","https://about.netflix.com/x","https://www.legendary.com/x","https://amblin.com/x","https://www.sonypictures.com/x","https://www.classification.gov.au/x"])assert.equal(classifySource(u).status,"reference-only");
 assert.equal(classifySource("https://www.007.com/x").status,"unreviewed");
 assert.equal(classifySource("https://www.afi.com.example.com/x").status,"unreviewed");
 const a=sourceAuditSummary(inventorySources({details,episodes,episodeFacts}));assert.equal(a.total,2081);assert.equal(a.hosts.length,110);assert.ok(a.statuses.unreviewed<200);console.log("R101 canonical policy counts",JSON.stringify(a.statuses));console.log("R101 unreviewed hosts",JSON.stringify(a.hosts.filter(h=>h.status==="unreviewed")));
});
test("R101 four exact title identifier corroborations are additive and preserve history",()=>{
 assert.equal(Object.keys(identifierCandidatesR101).length,4);
 for(const [id,c] of Object.entries(identifierCandidatesR101)){assert.ok(!Object.hasOwn(identifierCandidatesR100,id));const f=details[id];assert.equal(matchingIdentifierEvidence(id,f),c);assert.ok(f.imdbSource);assert.equal(matchingIdentifierEvidence(id,{...f,imdbId:"tt0000000"}),null);assert.equal(matchingIdentifierEvidence(id,{...f,imdbSeason:1}),null);const page=renderRoute("/title/"+id);assert.equal(page.status,200);assert.ok(page.html.includes(c.source));assert.ok(page.html.includes(f.imdbSource));}
 const a=provenanceAudit({titles:titles.map(t=>t.e),details,episodes,episodeFacts});assert.equal(a.counts.openIdentifierCorroboration,10);assert.equal(a.counts.total,5921);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);console.log("R101 provenance counts",JSON.stringify(a.counts));
});