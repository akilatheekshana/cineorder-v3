# R178 — Dependency evidence checkpoint and isolated acceptance test plan
2026-12-14. No deployment, provisioning, billing, OS installation or dependency installation authorized or performed. R177 source head 1ee7043be19f8a0100cf61584d56bc34527e38e8; main checked before work f23ed2b832ceddbc8013bc5525d3c04edd0dceb0. Documentation-only revision.

## Evidence actually obtained
- Rechecked all ten local R176 prototype source and test files using git hash-object. Every blob ID exactly matched the R177 GitHub tree. Node v22.16.0, npm 10.9.2, standalone node --test test/*.test.js: 34 tests, 34 passed, 0 failed/cancelled/skipped, duration 299.221854 ms. This was a fresh targeted run, not a complete private or public regression. R169 staging evidence remains stale; R165 is the last deployed staging version.
- Historical Windows inventory contains 53 installed package records and the historical lock has 113 dependency records excluding root. Compared each installed package path, version and declared licence against the historical lock: 0 mismatch(es). 10 installed records have no local notice filename in the inventory. Historical metadata is not actual package archive proof or shipped-bundle clearance; prior R139 archive collection/verification remains outstanding.
- Existing manifest has only the three original devDependencies (cf, Cloudflare Vite plugin and Vite); historical lock has no SimpleWebAuthn entry. Registry query npm view @simplewebauthn/server@14.2.0 version license dist.integrity with zero retries and five-second fetch timeout returned EAI_AGAIN (registry DNS). Direct web registry metadata endpoint also inaccessible. No npm cache evidence available in current environment. Do not invent an integrity digest, lock tree, package notice or advisory clearance.
- Public package listing currently identifies @simplewebauthn/server 14.2.0 and MIT; Snyk reports no known direct vulnerability in this version, not a complete dependency assessment. Upstream advisory index and documentation reviewed; direct package metadata does not establish exact archive or transitive licence/security closure. Candidate remains unapproved. No version installed or added to package.json.
- Sources: https://www.npmjs.com/package/%40simplewebauthn/server ; https://security.snyk.io/package/npm/%40simplewebauthn%2Fserver ; https://github.com/MasterKale/SimpleWebAuthn/security/advisories ; https://simplewebauthn.dev/docs/packages/server ; https://developers.cloudflare.com/d1/worker-api/d1-database/ ; https://developers.cloudflare.com/d1/platform/limits/ .

## Dependency acceptance conditions (all pending except historical metadata comparison)
Obtain an exact candidate dependency lock in an isolated review workspace, verify registry origin and integrity of every applicable archive, retain hashes and licence/notice files for direct, transitive, optional and actually bundled native dependencies; document excluded-platform dependencies and why excluded. Compare against actual build inventory, check current advisories and remediation for the precise tree, complete notice/attribution and commercial-use review. Verify Workers runtime compatibility, size and measured CPU within Free limits before approving any dependency. No owner installation needed at this stage. If the environment cannot retrieve evidence, use a separately agreed read-only collection method; never bypass the evidence gate.

## Acceptance matrix — prepared, NOT executed
All cases below are pending. Synthetic fixtures only; no real users, credentials, catalogue or production connections. Start with local tests; hosted tests require separate express approval and verified free-plan quota headroom. Use independent test principals and preserve distinct human reviewer/owner requirements. Do not expose mocked authentication or development controls through a hosted endpoint.

| ID | Scope | Test condition | Required result |
|---|---|---|---|
| S01 | Persistent sessions | Restart isolated process and reopen durable fixture store | Valid unexpired synthetic state persists; revoked and expired state remains denied |
| S02 | Persistent sessions | Duplicate concurrent login completion and challenge consumption | Exactly one successful completion; no partial sessions |
| S03 | Persistent sessions | Superseded login and credential/role revocation | No stale authentication or access, including asynchronous operations |
| S04 | Persistent sessions | Unavailable store, timeout, ambiguous completion | Denial or unconfirmed result, no alternate authorization path |
| S05 | HTTP | Fresh login/session lifecycle, cookie handling, strict request validation | No session until approved verification, no secrets in logs/response body, no public cache |
| S06 | Passkeys | Real approved verifier with synthetic credentials and isolated origin | Standards-based verification, correct user verification, origin and identity binding; all invalid fixtures denied |
| S07 | Sensitive actions | Independent approval and action-specific fresh assurance | Unapproved role/action or stale assurance denied; no automatic publication |
| D01 | Database | Fresh isolated migration and repeated migration check | Expected schema, indexes and constraints; no other database changed |
| D02 | Database | Single approved fixture command and audit event | Atomic expected state transition and complete audit evidence |
| D03 | Database | Stale version, invalid transition, conflicting approval | No partial command, proposal or audit mutation |
| D04 | Database | Induced failure during transaction and response loss after commit | Rollback on transaction failure; exact retry yields original outcome without duplicate effects |
| D05 | Database | Competing independent requests and revocation during a write | One valid winner or safe denial; authorization enforced within transaction |
| D06 | Database | Baseline and metadata parity | Stable fixture identity, source references and rights flags preserved; no publication |
| D07 | Database | Audit chain and independently sealed checkpoint | Mismatch detected; privileged tampering not claimed impossible |
| D08 | Recovery | Export, isolated restore and simulated interrupted import | Verified parity and safe resumability; restored sessions cannot resurrect revoked access |
| D09 | Cost | Quota, CPU, request size, pagination and failure bounds | Measured within approved Free budget, fail closed, no automatic upgrade |
| D10 | Isolation | Inspect build, bindings, routes, data separation and logs | No production access, private data in public bundle, or mock auth on hosted service |
| D11 | Release gate | Compare exact source fingerprints and full private regression | All required tests passed or explicitly documented permitted skips, independent review pending until signed |

Acceptance evidence per test: exact source commit, fixture/schema hash, runtime and mode, test ID, actual result and failure reason, relevant redacted transaction/usage metadata, evidence hash, independent reviewer status. Record local versus hosted separately. No test passes by default; no security or commercial waiver. Public deployment and D1 provisioning remain prohibited without separate authorization. Existing R171–R177 requirements and rights gates unchanged.
