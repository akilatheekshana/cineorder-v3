# Phase 05 owner approval checklist — R123

Review only; no approval recorded. A design choice is not commercial clearance, acceptance of unresolved scope, or production authorization.

- [ ] Choose Sequence, Frame Path, Orbit Route, retain current mark, or request redesign.
- [ ] Approve exact Cineorder.Top wordmark, tagline, palette and typography.
- [ ] Review 16/32/64px marks on actual devices and both themes.
- [ ] Review all universe identities and representative long-title sharing cards; approve style or request revision.
- [ ] Verify ownership, trademark similarity, media/font/icon permissions and Phase 04 evidence. No clearance assumed.
- [ ] Complete full browser, keyboard, screen reader, 200% text resize, 400% zoom/reflow and physical-device QA (UX-05).
- [ ] Run optional offline PNG exporter; review all outputs for text clipping, font rendering and crop. Verify actual platform previews before enabling metadata.
- [ ] Reconcile UX-01–06, catalogue scope, remaining factual/source review and Phase 03/04 blockers.
- [ ] Record explicit owner acceptance with reference; separate explicit production authorization required.

## Free offline raster workflow
With Node, Python, CairoSVG and Pillow already available, run from the repo root:

`python scripts/export-brand-review.py --out brand-review-raster-R123`

Creates a new directory with 381 PNGs (369 social, 3 logo, 9 favicon size variants) and review-only hashes/manifest. Does not install libraries or upload assets. CairoSVG/Pillow are optional development tools; review their licenses if distributing them. Font substitution and platform differences remain possible. Full repository batch execution not verified in this turn.
