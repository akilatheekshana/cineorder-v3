import test from "node:test";
import assert from "node:assert/strict";
import {sourcePolicies,classifySource,inventorySources} from "../src/source-policy.js";
import {details,episodes,episodeFacts} from "../src/editorial.js";
import {renderRoute} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("Phase 04 source policy defaults to unreviewed and never trusts lookalike domains",()=>{
 assert.equal(classifySource("https://www.wikidata.org/wiki/Q1").id,"wikidata");
 assert.equal(classifySource("https://api.tvmaze.com/shows/1").status,"conditional");
 assert.equal(classifySource("https://www.themoviedb.org/movie/1").status,"blocked");
 assert.equal(classifySource("https://www.wikidata.org.example.com/").status,"unreviewed");
 assert.equal(classifySource("javascript:alert(1)").status,"unreviewed");
 assert.equal(classifySource("https://user@wikidata.org/wiki/Q1").status,"unreviewed");
});
test("Phase 04 canonical source inventory deduplicates and preserves record provenance",()=>{
 const rows=inventorySources({details,episodes,episodeFacts});assert.ok(rows.length>0);assert.equal(new Set(rows.map(r=>r.url)).size,rows.length);assert.ok(rows.every(r=>r.records.length&&r.kinds.length));assert.ok(rows.some(r=>r.id==="wikidata"));assert.ok(rows.some(r=>r.status==="unreviewed"));
 const sample=inventorySources({details:{a:{sources:["https://example.org/a","https://example.org/a"]},b:{trailerUrl:"https://example.org/a"}}});assert.equal(sample.length,1);assert.deepEqual(sample[0].records,["a","b"]);
 const page=renderRoute("/about.html");assert.equal(page.status,200);assert.ok(page.html.includes("Sources and media rights"));for(const p of sourcePolicies)assert.ok(page.html.includes(p.terms));assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
 console.log("Phase 04 distinct source URLs",rows.length,"distinct hosts",new Set(rows.map(r=>r.host)).size);
});
