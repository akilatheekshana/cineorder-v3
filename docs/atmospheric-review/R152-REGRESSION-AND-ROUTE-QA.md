# R152 — Full partitioned regression and route integrity checkpoint

Date: 2026-12-13. Existing isolated branch, no deployment or merge. R4 and all prior acceptance gates remain in force. Current application source revision R151 9a50c736f33875d52f27e73edeafe9ef965fddbf. Main observed at f23ed2b832ceddbc8013bc5525d3c04edd0dceb0. No approval for production, paid services, new accounts, commercial media, Windows persistence or Phase 06-C.4.

## Exact source and changes

Owner R148 ZIP reconstructed to Git tree 08921d345925e7fd06dc4dbcbb426103d7cecc84. R149 local source/test additions matched Git tree 7f5851769171f02c196ceed6901b49fbc00a0654. R150 bfcc762025647eb6ce368299f1304595bb188da0 adds universe-specific accessible progress names without changing IDs or storage; tested tree f49d6d1e9f04822a9ded12b5370fe0ff3232576c. R151 adds repeatable offline route/link/fragment audit and the shared skip-link target and noindex metadata to media credits; tested tree bd8f33c1ed2c2fd276ea2f900b1438edf9c4751e. Changed blobs matched local bytes before the corresponding fast-forward branch updates. No catalogue fact, rights registry or offline storage guard altered.

## Regression execution (Linux Node v22.16.0; no installed build dependencies)

| Group | Source revision | Pass | Fail | Skip |
|---|---|---:|---:|---:|
| Phase 03 | R149 | 134 | 0 | 0 |
| Phase 04 | R149 | 27 | 0 | 2 |
| Phase 06 | R149 | 32 | 0 | 1 |
| All other test files including Phase 05, new R150 tests | R150 | 154 | 0 | 0 |
| Total distinct partitioned test counts | R149–R150 | 347 | 0 | 3 |

Every test file in the R149/R150 inventory was included in these four completed partitioned invocations; all exited 0. This is mixed-revision evidence, not a new single full-suite run on R151. R151 targeted retest (new media credits case, R105/R108, Worker): 12 pass, 0 fail, 1 skip; overlapping previous tests not added to total. Build dependency tests skip without node_modules; Windows-only R138 rejection test skips on Linux. Earlier incomplete timed runs are excluded. The 50-proposal batch passed with 54,005 rows, 250 evidence links, 706,457-byte receipt, byte-preserving rollback, baseline parity f9429a23fed6b94cc2e0980b236af1dd155c7dd6d9310b7fbe2e28b622d87ae9 and projection hash 4b9d0474af4251eecd2167cbc44fd64ef680c6b4b778cb8ada7354e445417792. Batch 93,386 ms concurrent with other tests, not a controlled performance benchmark. R131 sealed backup/restore passed, corrupt backup and tampered queue rejected. No independent security certification.

Local evidence SHA-256 (raw logs retained outside repo):
- Phase 03: 941d5134f92ec4341faed11824fb5c93c79e702ae8541de8053cc762acd93079
- Phase 04: 5544383d83527ab73e3f4ef52292671590b20d59f88020c04b4e0be85cfa89f2
- Phase 06: c4540f5498a7fbbd0d44e86ea6559ad07da0c9cc8dd1532bf0220e5511ef49e2
- Other tests: 9ea67afad0cc579a1419778f123a5a316f69e51c8d21254b7c37107a72afc4b4
- R151 targeted: 843e1deb7ae6edb224808801fdeafa8bbd023387fc6ab091d98590c7733b4495

## Route audit

Run node scripts/route-integrity-audit.js. Initial R150 run found media credits had a main element but lacked the shared main ID; R151 adds skip link and focusable main target. Final R151: 1,290 seed pages, 7,928 distinct same-origin href destinations including query and fragment combinations, 1,524 distinct Worker requests, zero recorded failures. JSON digest a3d32021cf5a6da510dda2b0e79aba0e0376322ff2856eb41deedfb92b36e61e. Scope: double-quoted generated id/href attributes, seed outgoing destinations, staging header and review-art checks; not a recursive web crawler, browser accessibility certification, external-link verification or deployed HTTP check. Does not inspect client-generated links or all arbitrary query variants.

## Release blockers and next evidence

- Exact R151 full regression retest on owner machine with authorized pinned toolchain, browser audit (localhost policy blocked here), physical device testing, visual/contrast/keyboard/interaction review. Use synthetic progress only. No staging deployment assumed.
- Build and dependency rights: R139 exact npm archive collector protocol, package notices, emitted graph, independent commercial review. No local install or new dependency. Owner must provide evidence from existing trusted cache; never upload credentials or entire cache.
- Windows private persistence remains fail-closed. R139 cross-account NTFS protocol and native adapter design are still unimplemented/unreviewed. Real Windows and independent reviewer required, or explicit separately approved POSIX-only scope. Do not bypass.
- Catalogue/editorial verification, approved art, final UX and production gates remain open. Preserve all earlier findings and requirement IDs. No declaration of complete V3, no authorization to move to 06-C.4.

