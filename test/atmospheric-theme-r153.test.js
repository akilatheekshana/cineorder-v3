import test from 'node:test';
import assert from 'node:assert/strict';
import css from '../src/foundation-css.js';
import luxury from '../src/luxury-css.js';
import reference from '../src/reference-fidelity-css.js';
import {baseContrastAudit} from '../scripts/base-contrast-audit.js';
test('R153 cinematic dark-only rules are scoped to explicit dark and dark OS preference',()=>{
 for(const layer of [luxury,reference]){
  assert.doesNotMatch(layer,/html:not\(\[data-mode=light\]\)/);
  const explicit=[...layer.matchAll(/html\[data-mode=dark\]([^{}]*\{[^{}]*\})/g)].map(m=>m[1]);
  assert.ok(explicit.length>0);
  for(const rule of explicit)assert.ok(layer.includes('@media(prefers-color-scheme:dark){html:not([data-mode])'+rule+'}'),rule.slice(0,100));
 }
});
test('R153 light mode controls and dark artwork preserve distinct readable palettes',()=>{
 for(const prefix of ['html[data-mode=light]','html:not([data-mode])']){
  assert.ok(reference.includes(prefix+' .orders a,'+prefix+' .lux-shortcut,'+prefix+' .lux-secondary{background:var(--panel);color:var(--text);border-color:var(--control-line);box-shadow:none}'));
  assert.ok(reference.includes(prefix+' .orders a[aria-current]{background:var(--hero);color:var(--accent);border-color:var(--accent);outline:2px solid var(--accent);outline-offset:-2px}'));
 }
 assert.match(reference,/\[data-lux-panoramic\]\{color-scheme:dark;--panel:#132536/);
 assert.match(reference,/\.home-featured-grid \.lux-external-feature\{color:#f4f5f8;--accent:#f2cc88\}/);
 assert.equal(baseContrastAudit(css).filter(r=>r.ratio<r.minimum).length,0);
});
