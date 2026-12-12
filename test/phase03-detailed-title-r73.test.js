import test from "node:test";
import assert from "node:assert/strict";
import {titleDetailsThroughR73 as details,titleDetailsThroughR72,wikidataSelectedR73,selectWikidataDetails} from "../src/editorial.js";
import {titleFactsR73} from "../src/editorial-r73.js";
import {detailedCoverage,trackedMetadataProgress,imdbUrl} from "../src/detail-coverage.js";
import {titles,renderRoute,catalogueCoverage} from "../src/site.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
import {readFileSync} from "node:fs";
test("R73 additive CC0 enrichment, field-level provenance, no season credit extrapolation",()=>{
 const report=JSON.parse(readFileSync(new URL("../docs/PHASE03-WIKIDATA-R73.json",import.meta.url),"utf8"));
 assert.equal(report.requestedIds,285);assert.equal(report.uniqueMatchedIds,285);
 assert.equal(Object.keys(titleFactsR73).length,321);
 assert.equal(Object.values(titleFactsR73).filter(x=>x.language).length,320);
 assert.equal(Object.keys(wikidataSelectedR73).length>250,true);
 const additions={director:0,cast:0,genres:0,rating:0,language:0};
 for(const {e} of titles){const old=titleDetailsThroughR72[e.id],now=details[e.id],candidate=titleFactsR73[e.id],selected=wikidataSelectedR73[e.id];
 if(candidate&&/season/i.test(e.kind)){for(const k of ["director","cast","genres","rating"])assert.equal(candidate[k],undefined,e.id+" "+k);}
 if(!selected){assert.equal(now,old,e.id);continue;}
 assert.ok(old.sources.every(u=>now.sources.includes(u)));assert.ok(selected.sources.every(u=>now.sources.includes(u)));
 for(const [k,v] of Object.entries(old))if(k!=="sources")assert.deepEqual(now[k],v,e.id+" "+k);
 for(const k of selected.wikidataFields){assert.equal(old[k],undefined);assert.deepEqual(now[k],candidate[k]);additions[k]++;}
 const page=renderRoute("/title/"+e.id);assert.equal(page.status,200);assert.ok(page.html.includes("Wikidata "+now.wikidataId));assert.ok(page.html.includes('data-watch="'+e.id+'"'));assert.ok(page.html.includes(imdbUrl(now)));
 }
 const c=detailedCoverage(titles.map(t=>t.e),details),old=detailedCoverage(titles.map(t=>t.e),titleDetailsThroughR72);
 for(const [k,n] of Object.entries(additions))assert.equal(c[k],old[k]+n,k);
 assert.equal(c.imdbId,328);assert.equal(c.trailerUrl,8);assert.ok(c.language>=320);
 assert.deepEqual(catalogueCoverage().episodes,{total:910,summary:910,runtime:910,date:910,source:910});
 const a=phase03Audit();assert.equal(a.counts.runtimeApplicablePresent,245);assert.equal(a.counts.trackedMetadata.total,7165);assert.ok(a.counts.trackedMetadata.populated>=6458);
 assert.deepEqual(selectWikidataDetails({a:{director:"Retain"}},{a:{director:"Replace",wikidataId:"Q1",sources:["https://www.wikidata.org/wiki/Q1"]}}),{});
 console.log("R73 selected additions",JSON.stringify(additions));console.log("R73 detailed coverage",JSON.stringify(c));console.log("R73 metadata progress",JSON.stringify(a.counts.trackedMetadata));
});
