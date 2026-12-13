# R153 — Theme palette correction

Date: 2026-12-13. Development only; no production changes.

The previous cinematic CSS incorrectly treated an unset data-mode as dark even when the OS preferred light. Eleven dark-only rules in the two cinematic stylesheets now distinguish an explicit dark setting from automatic dark preference. Light-mode order buttons, shortcuts and secondary controls use the light palette, with a selected-order indicator. Cinematic artwork intentionally retains a dark panel palette and its light text. The external featured card uses light text on its dark artwork.

Verification on local R151 application tree plus R153 changes (R152 was documentation-only): 63 targeted Node tests passed, 0 failures, 0 skipped. Includes cinematic, Phase 05, Worker and two added theme regressions. Offline Chromium set_content renderings of actual home, universes, Avatar guide, Avatar title and watch orders at 390px passed computed-style checks in four system/explicit theme combinations (20/20). Fourteen selected solid-color control/card foreground/background comparisons passed 4.5:1; minimum 6.04:1. These are static style checks, not a WCAG certification, complete gradient/interaction contrast audit, or live browser navigation test. No full-suite rerun in this revision. No changes to progress storage, catalogue, security policy, licensing or release gates.

Verified tested Git blobs: luxury-css.js f0c54c7c0917bb743147affa0992e32afd704647; reference-fidelity-css.js 6792388387ceaa84c88e315ebc2559d883e8cb51; atmospheric-theme-r153.test.js 87d6df19ef91b9d7e3a0a7d4f1d86d2f83b29b49.
