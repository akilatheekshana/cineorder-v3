# R136 — Phase 06-C.3 controlled offline performance optimization

Status: Linux offline regression and performance verification passed; overall acceptance remains open. Base R135 366e58cae1738a6c6ace6cffcffb7a4d08791bbc; isolated development branch only. All unresolved Phase 03/04/05 requirements, independent review, factual/commercial rights and owner approval gates carry forward. No publication, merge, deployment, authentication, provisioning, production or billing changes authorized.

## Exact source basis
Reused the verified R133 archive and locally reconstructed R134/R135 changes. The R135 executable/configuration tree was verified against GitHub: scripts cf2ede1fdd5c1ee2014869e499f8d5a27e700ba4, src e7a461128bafbb443e7d7121d1777bc98f244671, test b107c3156e3283d3754c50958f89ce45103d552e, database 0ca617f1769fa7058f0e16f2a666966c305f9057; all root configuration files also match. Local docs tree lacks the two R134/R135 evidence-only Markdown additions; actual GitHub tree preserves both. No claim of complete local R135 archive equivalence. Node 22.16.0/Linux/Pillow 12.3.0.

## Changes and security invariants
- Database verification compares exact sorted canonical row strings one by one and streams the same canonical SHA-256 bytes instead of materializing two giant serialized arrays. Count, per-table row identity, schema signature, SQLite integrity and foreign-key checks remain.
- Derive immutable catalogue parity from the hashes returned by actual full row verification; reset only the two mutable queue/audit table hashes to their empty baseline values. Fresh baseline verification and complete audit replay remain at each candidate request.
- New privileged local candidateInputs(auditorId, externalAudit) on an offline workspace session requires the auditor role and exact external audit checkpoint. Returns detached normalized rows, descriptor, principals and proposal records after full verification; avoids re-normalizing the same trusted snapshot and copying the unused dashboard history. It is not an authenticated identity or authorization to publish. No cache across requests or checkpoints.
- Clone the baseline table digest descriptors; reuse unchanged non-metadata table hashes only after exact deep comparison of projection tables against the freshly verified input. Recompute metadata digest and full projection hash. Manifest format/seal algorithm unchanged.
- Rollback mutates only the newly regenerated projection after verification instead of making one more full copy. Caller-supplied candidate and baseline are never modified, and restored rows still undergo exact equality and full baseline integrity verification.
- Regression compares optimized digest manifest with independent full recomputation, checks tampering rejection and mutates returned rollback/verification data to prove no alias with caller candidate/baseline. Real workspace regression rejects non-auditor access and checks mutations to detached returned rows/proposals/principals cannot affect the workspace.

## Controlled benchmark (measured, not estimated)
Sequential runs of the identical real-catalogue maximum-batch test on the same local Linux environment, each in a fresh Node process using /usr/bin/time -v node --test --test-name-pattern='R134 real 50' test/phase06-candidate-r132.test.js. Baseline and candidate ran without the full suite concurrently. One run each, not a statistically robust repeated trial. Synthetic temporary proposals against the real catalogue; no actual user data changes.

| Metric | R135 baseline | R136 optimized |
|---|---:|---:|
| Total integration batch ms | 61225 | 40130 |
| Wall time s | 61.60 | 40.42 |
| Peak process RSS KiB | 1159360 | 1106156 |
| Build ms | 5990 | 3408 |
| Verify reversed ms | 5855 | 3614 |
| Save receipt ms | 5619 | 3387 |
| Verify receipt ms | 5940 | 3646 |
| Rollback ms | 6418 | 3639 |

Batch time reduction 34.45%; RSS reduction 4.59%. Both exit 0, one selected test passed, no failures or skips. Both process 54,005 normalized rows, 50 proposals, 250 source links, 150 audit events; workspace 36,130,816 bytes, receipt 706,457 bytes. Identical baseline parity f9429a23fed6b94cc2e0980b236af1dd155c7dd6d9310b7fbe2e28b622d87ae9 and projection SHA-256 4b9d0474af4251eecd2167cbc44fd64ef680c6b4b778cb8ada7354e445417792. Selection reversal yields identical seal within its checkpoint; across runs audit IDs and timestamps differ and seals accordingly differ. Byte-identical workspace before/after and full rollback verified. Peak memory remains substantial (~1.05 GiB in standalone run); no universal device or performance guarantee.

## Actual full-suite results
npm test exit 0: 333 tests, 331 passed, 0 failed, 2 skipped, 0 cancelled, 81,617 ms. R107 real preparation/packaging passed (3 variants, 4,800 bytes), original R130 conflicting approval passed, R131 recovery passed (32,100,352-byte backup; corruption and tampered queue rejected), R132/R134 real candidate and maximum batch passed, R133/R135 storage regressions and R136 new regression passed. Full suite maximum batch: 39,559 ms, process RSS 1,187,828 KiB including the earlier single-proposal integration; identical projection and parity. Existing user progress and catalogue IDs/route regression tests retained. All six changed executable/test Git blobs checked against local tested bytes before branch update.

## Dependencies and Windows acceptance
R106 and R108 explicitly skip when node_modules is absent. Both skipped again. No local lockfile, required cached packages or usable registry DNS resolution found; prior offline install returned ENOTCACHED. No network install, fake package inventory, licence declaration substitution or cloud CI/build trigger. R135 historical R131 evidence remains relevant but is not a current exact dependency tree or legal clearance. 11 packages without located notices and 3 bounded scans remain open. For an authorized existing installed checkout, obtain its actual lockfile/package-manager version, package inventory and notice bytes/hashes, verify exact tarball integrity and run node scripts/phase04-dependency-inventory.js plus both tests locally; keep evidence outside the public repository until reviewed. An npm cache and genuine npm lockfile could support npm ci --offline --ignore-scripts --no-audit --no-fund in an isolated directory, but do not generate or commit a fabricated lockfile. No dependency changes made.

No Windows or PowerShell test environment available. R135 persistent storage guard remains fail-closed on Windows; no ACL implementation, no claim of Windows compatibility or independent OS review. In-memory review is unchanged. Existing Windows storage architecture and independent security test matrix remain open.

## Next gate
Preserve all earlier requirements. Obtain exact authorized dependency artifacts and resolve notice review; actual Windows ACL implementation/independent testing or explicit POSIX-only scope approval remains necessary. Further performance work should use repeated isolated benchmarks and retain full fresh verification. No authorization to move to Phase 06-C.4, merge, deploy or publish.
