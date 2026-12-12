import test from "node:test";
import assert from "node:assert/strict";
import {trailerExceptions,officialAlternatives} from "../src/trailer-exceptions.js";
import {renderRoute} from "../src/site.js";
import {details} from "../src/editorial.js";
import {officialTrailerUrl} from "../src/detail-coverage.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
test("R93 exposes all six unresolved trailer exceptions and separately labels publisher alternatives",()=>{
 const a=phase03Audit();assert.equal(a.counts.trackedMetadata.total,7165);assert.equal(a.counts.trackedMetadata.populated,7159);
 assert.deepEqual(a.rows.filter(r=>r.missing.includes("trailerUrl")).map(r=>r.id).sort(),Object.keys(trailerExceptions).sort());
 for(const [id,reason] of Object.entries(trailerExceptions)){assert.equal(officialTrailerUrl(details[id]),null);const p=renderRoute("/title/"+id);assert.equal(p.status,200);assert.ok(p.html.includes(reason));assert.ok(p.html.includes("Direct official trailer not yet verified"));}
 for(const [id,alt] of Object.entries(officialAlternatives)){const p=renderRoute("/title/"+id);assert.ok(p.html.includes(alt.url));assert.ok(p.html.includes(alt.label));assert.equal(officialTrailerUrl(details[id]),null);}
});
