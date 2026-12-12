import test from "node:test";
import assert from "node:assert/strict";
import {classifySource,inventorySources,sourceAuditSummary} from "../src/source-policy.js";
import {fieldEvidence,provenanceAudit} from "../src/field-provenance.js";
import {details,episodes,episodeFacts} from "../src/editorial.js";
import {titles,renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R99 distinguishes explicit field evidence from general citations and never infers clearance",()=>{
 const f={director:"Example",rating:"PG",wikidataId:"Q1",wikidataFields:["director"],sources:["https://www.wikidata.org/wiki/Q1","https://www.justwatch.com/x"]};
 assert.equal(fieldEvidence(f,"director").length,1);assert.equal(fieldEvidence(f,"rating").length,0);
 const x=provenanceAudit({titles:[{id:"a",kind:"Film"}],details:{a:f}});
 assert.equal(x.counts.explicit,1);assert.equal(x.counts.recordOnly,1);assert.equal(x.counts.restrictedEvidence,0);assert.equal(x.counts.restrictedRecordReferences,2);
 assert.equal(classifySource("https://en.wikipedia.org/wiki/X").status,"conditional");
 for(const u of ["https://www.bbfc.co.uk/x","https://www.justwatch.com/x","https://www.primevideo.com/x"])assert.equal(classifySource(u).status,"reference-only");
 assert.equal(classifySource("https://en.wikipedia.org.evil.example/x").status,"unreviewed");
});
test("R99 provenance inventory reconciles populated field count and preserves catalogue coverage",()=>{
 const a=provenanceAudit({titles:titles.map(t=>t.e),details,episodes,episodeFacts}),c=a.counts;
 assert.equal(c.total,7159-328-910);assert.equal(c.total,c.explicit+c.recordOnly);assert.ok(c.explicit>0&&c.recordOnly>0);
 assert.equal(new Set(a.rows.map(r=>r.record+":"+r.field)).size,c.total);assert.ok(c.restrictedEvidence>0);
 const inv=sourceAuditSummary(inventorySources({details,episodes,episodeFacts}));assert.equal(inv.total,2081);assert.equal(inv.hosts.length,110);
 assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
 const p=renderRoute("/about.html");assert.equal(p.status,200);assert.ok(p.html.includes("No field is commercially cleared by this audit"));assert.ok(p.html.includes(c.total+" populated content fields assessed"));
 console.log("R99 field provenance counts",JSON.stringify(c));console.log("R99 canonical policy counts",JSON.stringify(inv.statuses));console.log("R99 top unreviewed hosts",JSON.stringify(inv.hosts.filter(h=>h.status==="unreviewed").slice(0,20)));
});
