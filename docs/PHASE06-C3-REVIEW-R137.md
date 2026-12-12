# R137 — Phase 06-C.3 repeated performance evaluation and dependency evidence handoff

Status: executed local regression gate passed; overall acceptance remains open. Base R136 77b73597c28d22bf25ba3147a24ea6e299c514c3. No merge/deploy, publication, authentication, waiver, new cloud resources, billing or production changes. All Phase 03/04/05 unresolved requirements and review gates remain.

## Repeated controlled benchmark; rejected experiment
Reconstructed local R136 executable/configuration trees match GitHub (scripts 66621a8964e1fffe9c37ac5b84ac9d988490df2d, test 7e6042b23a740ebcfb278644eb6d1e5de00ef9d6, src e7a461128bafbb443e7d7121d1777bc98f244671, database 0ca617f1769fa7058f0e16f2a666966c305f9057). Historical evidence-only docs R134–R136 are preserved on GitHub but absent locally. Linux, Node 22.16.0, fresh separate processes, identical maximum-batch fixture, sequential runs with no full suite concurrently. Command: /usr/bin/time -v node --test --test-name-pattern='R134 real 50' test/phase06-candidate-r132.test.js.

Experiment: exact canonical SQLite row multiset using expected-row counts and statement.iterate() instead of storing a second sorted actual table; compare trusted source payload section by section. All four runs passed; same 54,005 rows, 50 proposals, 250 source links, 150 audit events, 36,130,816-byte workspace, 706,457-byte receipt; exact rollback and workspace bytes unchanged; same projection hash 4b9d0474af4251eecd2167cbc44fd64ef680c6b4b778cb8ada7354e445417792 and baseline parity f9429a23fed6b94cc2e0980b236af1dd155c7dd6d9310b7fbe2e28b622d87ae9. Reversal within each checkpoint identical; seals differ across runs because of new audit IDs/times.

| Run | Batch ms | Peak RSS KiB |
|---|---:|---:|
| R136 1 | 38460 | 1025620 |
| R136 2 | 39078 | 1064756 |
| Experimental 1 | 41432 | 1031408 |
| Experimental 2 | 40035 | 1069916 |
| R136 mean | 38769 | 1045188 |
| Experimental mean | 40733.5 | 1050662 |

Experiment 5.07% slower and 0.52% higher mean RSS; rejected, original importer restored byte-identically (0fb7ca4e3fdbd0c5ff25bce6e19b63a55c69fe11). Two runs per variant are not statistically conclusive; no further performance gain claimed. Preliminary full experiment suite was stopped after rejection; no claim of its completion. Only added regression assertions retained.

## Final verified suite
npm test exit 0; 333 tests, 331 passed, 0 failed, 2 skipped, 0 cancelled, duration 80,077.58 ms. R128 test 275 now also checks reversed expected row order yields original parity and equal-count duplicate, missing and additional expected rows all reject. This extends an existing test rather than adding a test count. Original R107 (212), R130 (257), R131 (287), R132 (271), R134 (272), R135 (277–278) and R136 (270) passed. Full suite real max batch 39,457 ms, RSS 1,100,308 KiB (same process includes earlier integration); same projection/parity and all original progress/identity tests retained. Only test file changed, no executable source changes. Local test blob 251f6f3df9da43f959d6363959089c7df9de849f and complete test tree 0b852ec9e1007c068c2293ccb12738009ec12c6f verified against proposed GitHub tree.

## Dependency evidence and exact owner handoff
Historical read-only Cloudflare R131 log evidence now extracted into PHASE06-C3-HISTORICAL-DEPENDENCIES-R137.json. 54 actual recorded installed packages with exact version and declared licence; R106 and R108 passed historically, 11 packages lack located notice files and three scans were bounded. Logs confirm bun install v1.4.4 (38afee6c8) and "Saved lockfile"; no lockfile content or tarball integrity values in available log evidence. Cloudflare API discovery did not expose a read-only build artifact/cache file retrieval endpoint. The JSON is historical metadata, not a generated replacement lockfile, current dependency inventory or rights clearance. No local node_modules, Bun executable, genuine project lockfile or cached packages; registry DNS unavailable. Both dependency tests still skip. No network installation or build trigger.

Owner-provided evidence, preferably from an existing authorized isolated installed checkout:
1. Genuine original bun.lock or bun.lockb (if available from the historical Bun installation), or actual package-lock.json from a separate npm installation; do not manufacture a historical lockfile. Include package.json, source commit, OS/architecture, Node and package manager versions. A Windows/npm install is a new environment baseline, not evidence of the historical Linux/Bun graph.
2. From the repository root of that checkout, run only read-only inventory/tests (no npm run build/deploy): node scripts/phase04-dependency-inventory.js and node --test test/phase04-publication-r106.test.js test/phase04-acceptance-r108.test.js. Save output to files outside the checkout. Include full inventory JSON and test output, including skips/errors. Review for secrets before sharing.
3. For exact reproduction, provide the genuine lockfile and integrity-matched original package tarballs or an authorized scoped offline cache (not an entire home directory, .npmrc, credentials or unrelated cache). For notice review, prioritize exact versions of the 11 missing-notice packages and miniflare/unenv/zod bounded scans as listed in the JSON. Provide actual notice bytes, file paths and hashes or complete original package archives, not screenshots of declared licences. Package distribution/source and applicable obligations must be reviewed independently; do not assume MIT label alone settles LGPL/MPL or bundled/native obligations.
4. If no existing installation or lockfile exists, report that explicitly. A separate fresh free dependency resolution in an isolated checkout, with genuine generated lockfile and exact integrity evidence, can establish a new baseline only with explicit owner agreement; never claim it matches R131 automatically. No production-connected main push, paid service or provisioning necessary.

## Windows and remaining gates
No actual Windows/PowerShell runner or independent Windows ACL security tester available here. Persistent workspace, backup/restore and receipt support remain blocked on Windows by the R135 guard. In-memory editorial mode unchanged, not claimed independently OS-tested. Obtain actual local NTFS test environment with two distinct unprivileged accounts and independent reviewer, or explicit owner agreement to POSIX-only offline operation. Do not share passwords, administrator access or API credentials. Do not disable protections. No changes to dependencies, application source, canonical data, catalogue IDs, user progress, approval or prior requirements. R137 is regression/evidence only; no Phase 06-C.4 transition until acceptance requirements are met.
