# R177 — R176 security, dependency and database readiness review
2026-12-14. Review only. Source reviewed directly at 2d3db013021a3a9714ca2d2874101dc2cf5c5089: synthetic auth, login HTTP wrapper, batch prototype, transaction schema, R176 login tests and requirements; package.json. Main verified unchanged at f23ed2b832ceddbc8013bc5525d3c04edd0dceb0. No code deployment, cloud resource, billing change, OS installation or new dependency. Prior 34/34 prototype test result is recorded evidence, not rerun here. No claim of independent security review.

## Dependency decision
Candidate @simplewebauthn/server 14.2.0: current Snyk listing identifies it as latest and MIT, with no listed direct vulnerability for that version; excludes transitive vulnerabilities. npm indexed listing reports MIT and ten direct dependencies, but full package pages were inaccessible during this review. Upstream README advertises compatible Workers runtimes and Node LTS 22+. The upstream licence and security advisory index confirm that exact version and archive-level checks matter; past advisories concern attestation validation and external network requests. Do not approve or install from this metadata alone. No exact-version dependency tree, lockfile, package archives, integrity hashes, notices, build compatibility, or advisory remediation confirmation obtained. No dependency manifest changes. Existing project dependency evidence gate remains open separately.
References reviewed 2026-12-14:
- https://security.snyk.io/package/npm/%40simplewebauthn%2Fserver
- https://www.npmjs.com/package/%40simplewebauthn/server?activeTab=dependencies
- https://github.com/MasterKale/SimpleWebAuthn
- https://github.com/MasterKale/SimpleWebAuthn/blob/master/packages/server/LICENSE.md
- https://github.com/MasterKale/SimpleWebAuthn/security/advisories
- https://simplewebauthn.dev/docs/packages/server

## Security acceptance hold
R176 contains only a synthetic login model; mock verifier is not authentication and must not be deployed. Source review confirms fixed synthetic origin, secure cookie attributes, bounded body length, explicit origin checks on POST, no real OAuth exchange or signature verification. Before any hosted login: independent approval of the credential enrollment and recovery policy, vetted verification dependency, durable one-use login/session state, login lifecycle revocation, approved provider transport, strict request parsing/time bounds, session and role revocation, and browser acceptance. Keep sensitive approvals and exports disabled until independently reviewed operation-specific authorization exists. No actual identities or credentials required for next offline work.

## Database integration hold
D1 documentation confirms ordered atomic batches and rejection of explicit transaction-control SQL through binding/REST. R175 uses the batch interface but relies on local SQLite tests. R174 schema is runtime-only with fixture actors and baseline rows; not the full catalogue. Before deployment verify isolated D1 migration support, trigger enforcement, retry semantics, cross-request concurrency and rollback with synthetic data. Require current authenticated principal and role epoch within the same transaction as protected writes; do not accept browser-supplied authority. Require baseline revision, source and rights parity, audit checkpoint integrity, bounded read/write costs, independent encrypted backup and restore tests. No automatic publication. Actual current account quota headroom remains unverified; D1 Free quota exhaustion rejects queries, and Time Travel Free retention is seven days, not a substitute for independent backup. No paid upgrades. Sources:
- https://developers.cloudflare.com/d1/worker-api/d1-database/
- https://developers.cloudflare.com/d1/sql-api/sql-statements/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/
- https://developers.cloudflare.com/d1/reference/time-travel/

## Next acceptance checkpoint
Resolve exact dependency evidence and finish isolated persistent-state and catalogue-parity test planning. Only after readiness and explicit authorization consider a separate synthetic hosted trial; no registration or provisioning now. Preserve all prior gates, independent human review, commercial licensing and full private regression. R165 staging unchanged; R169 source-bound evidence stale. No change in estimated completion for review-only work. No owner action required at this point.
