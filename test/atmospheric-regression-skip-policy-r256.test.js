import test from 'node:test';
import assert from 'node:assert/strict';
import {auditPublicSkips} from '../scripts/public-regression.js';
const a='ok 1 - R108 nested licence notice evidence from installed packages # SKIP';
const b='ok 2 - R106 installed dependency licence inventory in installed build environment # SKIP build unavailable';
test('R256 permits only the two existing documented build-environment skips, or no skips',()=>{assert.deepEqual(auditPublicSkips(a+'\n'+b+'\n',2),{names:['R108 nested licence notice evidence from installed packages','R106 installed dependency licence inventory in installed build environment'],unexpected:[],countMatches:true,passed:true});assert.equal(auditPublicSkips('',0).passed,true);assert.equal(auditPublicSkips(a+'\r\n',1).passed,true);});
test('R256 fails closed on unexpected, duplicated or unaccounted skips',()=>{assert.equal(auditPublicSkips('ok 1 - Security gate # SKIP\n',1).passed,false);assert.equal(auditPublicSkips(a+'\n'+a+'\n',2).passed,false);assert.equal(auditPublicSkips(a+'\n',2).passed,false);assert.equal(auditPublicSkips('not ok 1 - X # SKIP\n',1).passed,false);});
