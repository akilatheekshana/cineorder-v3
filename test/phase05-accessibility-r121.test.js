import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import client from "../src/foundation-client.js";
import source from "../src/progress-source.js";
import {createRouteHarness} from "./helpers/route-runtime-harness.js";
import {renderRoute,titles,local} from "../src/site.js";
import {episodes} from "../src/editorial.js";
import {phase03Audit} from "../scripts/phase03-audit-r58.js";
const P=vm.runInNewContext(source);
const run=h=>vm.runInNewContext(client,h.env);
test("R121 actual client initializes static timelines, filters and recovers from invalid storage",()=>{
 const h=createRouteHarness(P);run(h);
 assert.equal(h.states[0].textContent,"Completed");assert.equal(h.states[1].textContent,"Not completed");
 h.nodes["#route-hide-completed"].checked=true;h.nodes["#route-hide-completed"].listeners.change();
 assert.equal(h.rows[0].hidden,true);assert.equal(h.rows[1].hidden,false);
 h.external("{bad");assert.equal(h.rows[0].hidden,false);assert.equal(h.states[0].textContent,"Progress unavailable");assert.equal(h.nodes["#route-progress-meter"].hidden,true);assert.equal(h.writes.length,0);
});
test("R121 custom route focus survives reorder, removal and cross-tab refresh without losing progress",async()=>{
 const h=createRouteHarness(P,"custom");run(h);
 const move=h.control("avatar-1","down");move.focus();await move.listeners.click();
 assert.deepEqual([...P.routes(h.decoded()).items.avatar],["unknown-id","avatar-1","avatar-2"]);assert.equal(h.document.activeElement,h.control("avatar-1","down"));
 const remove=h.control("avatar-1","remove");remove.focus();await remove.listeners.click();
 assert.deepEqual([...P.routes(h.decoded()).items.avatar],["unknown-id","avatar-2"]);assert.equal(h.document.activeElement,h.nodes["#route-feedback"]);
 assert.deepEqual([...h.decoded().watched],["avatar-1"]);assert.deepEqual([...h.decoded().saved],["avatar"]);assert.equal(h.decoded().extra.keep,true);assert.ok(h.writes.every(k=>k===P.key));
 const link=h.control("avatar-2","link");link.focus();h.external(JSON.stringify(h.decoded()));assert.equal(h.document.activeElement,h.control("avatar-2","link"));
});
test("R121 timeline destinations are focusable and featured universe headings are nested",()=>{
 for(const g of local){const html=renderRoute("/watch-orders/"+g.id,{mode:"release"}).html;const rows=[...html.matchAll(/<li class="entry" id="route-entry-[^"]+" data-route-item="[^"]+"[^>]*>/g)];assert.ok(rows.length);for(const m of rows)assert.match(m[0],/tabindex="-1"/);}
 const home=renderRoute("/").html,featured=home.slice(home.indexOf('class="home-featured"'),home.indexOf('class="home-tools"'));assert.equal((featured.match(/<h3>/g)||[]).length,6);assert.equal((featured.match(/<h2\b/g)||[]).length,1);
 assert.equal(local.length,39);assert.equal(titles.length,328);assert.equal(episodes.length,910);assert.equal(phase03Audit().counts.trackedMetadata.populated,7159);
});
