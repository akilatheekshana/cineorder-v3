import test from "node:test";
import assert from "node:assert/strict";
import {sourcePolicies,classifySource,inventorySources,sourceAuditSummary,sourceCredits} from "../src/source-policy.js";
import {details,episodes,episodeFacts} from "../src/editorial.js";
import {renderRoute} from "../src/site.js";
test("R98 restricted commercial providers remain reference-only",()=>{
 for(const u of ["https://tv.apple.com/us/show/example","https://editorial.rottentomatoes.com/guide/example","https://www.tvguide.com/tvshows/example","https://api.thetvdb.com/v4/example"])assert.equal(classifySource(u).status,"reference-only");
 assert.equal(classifySource("https://tv.apple.com.example.org/x").status,"unreviewed");
 assert.equal(classifySource("https://www.apple.com/x").status,"unreviewed");
 assert.equal(sourceCredits(["https://www.tvmaze.com/a","https://api.tvmaze.com/b","https://example.org/c"]).length,1);
});
test("R98 host inventory reconciles every canonical source and renders provider attribution without claiming clearance",()=>{
 const rows=inventorySources({details,episodes,episodeFacts}),a=sourceAuditSummary(rows);
 assert.equal(a.total,2081);assert.equal(a.hosts.length,110);
 assert.equal(Object.values(a.statuses).reduce((n,v)=>n+v,0),a.total);
 assert.equal(a.hosts.reduce((n,h)=>n+h.urls,0),a.total);
 assert.ok(a.statuses.unreviewed>0);
 const about=renderRoute("/about.html");assert.equal(about.status,200);assert.ok(about.html.includes("2081 distinct source URLs across 110 hosts"));
 for(const h of a.hosts)assert.ok(about.html.includes(h.host));
 const ep=episodes.find(e=>[e.source,e.scheduleSource,...(episodeFacts[e.id]?.sources||[])].some(u=>classifySource(u).id==="tvmaze"));assert.ok(ep);
 const p=renderRoute("/episode/"+ep.id);assert.equal(p.status,200);assert.ok(p.html.includes("https://creativecommons.org/licenses/by-sa/4.0/"));assert.ok(p.html.includes("applicability under review"));
 console.log("R98 canonical policy counts",JSON.stringify(a.statuses));
});
