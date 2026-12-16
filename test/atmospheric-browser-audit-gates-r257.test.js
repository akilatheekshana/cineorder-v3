import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const audit=readFileSync(new URL('../scripts/browser-accessibility-audit.py',import.meta.url),'utf8');
test('R257 browser audit requires Chromium sandbox and never requests disabled isolation',()=>{
 assert.match(audit,/"chromium_sandbox": True/);
 assert.doesNotMatch(audit,/--no-sandbox|chromium_sandbox[^\n]*False/);
 assert.match(audit,/failure = \{"type": type\(exc\).__name__, "message": str\(exc\)\[:2000\]\}/);
});
test('R257 incomplete or blocked browser evidence cannot be reported as passed',()=>{
 assert.match(audit,/failure is None and len\(results\) == expected/);
 assert.match(audit,/r\.get\("pass"\) is True and r\.get\("resizePass"\) is True/);
 assert.match(audit,/observed == matrix/);
 assert.match(audit,/set\(interactions\) == REQUIRED/);
 assert.match(audit,/len\(interactions\) == 12 and all\(v is True for v in interactions.values\(\)\)/);
 assert.match(audit,/"productionAuthorized": False, "independentApproval": False/);
 assert.match(audit,/summary\.json/);
 assert.match(audit,/sys\.exit\(0 if report\["status"\] == "checks-passed" else 1\)/);
});
