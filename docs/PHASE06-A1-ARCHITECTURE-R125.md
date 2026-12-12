# Phase 06-A.1 — architecture research and decision proposal (R125)

## Verified baseline
R124: 300/301 passed, zero failed, one optional Pillow skip; build 7a317d1b-aec4-4629-8131-0fe67decf3a0, version a5c587f4-54c5-4f72-ba17-e20683aafa66. R4 TECH-01/02 and preparation item 05 remain open. 39 local guides + external Marvel, 328 title and 910 episode records; Git catalogue and browser progress remain authoritative. No database binding in source; no runtime changes.

## Public free-tier evidence
- [CF-D1-price](https://developers.cloudflare.com/d1/platform/pricing/) — 5m rows read/day, 100k rows written/day, 5 GB account total; free operations fail at limit, no D1 egress charges; dashboard and imports count; paid overages billed. (official_page; checked 2026-12-12).
- [CF-D1-limits](https://developers.cloudflare.com/d1/platform/limits/) — 10 free databases, 500 MB each, 50 queries per Worker invocation, 100 bound parameters, 100 KB statement, 2 MB row, 7-day Time Travel. (official_page; checked 2026-12-12).
- [CF-D1-recovery](https://developers.cloudflare.com/d1/reference/time-travel/) — 7 days on Free; export independent backups, no reliance on provider restore alone. (official_page; checked 2026-12-12).
- [CF-D1-export](https://developers.cloudflare.com/d1/best-practices/import-export-data/) — SQL import/export workflow; validate on local copy first. (official_page; checked 2026-12-12).
- [CF-D1-security](https://developers.cloudflare.com/d1/reference/data-security/) — Automatic encryption at rest, TLS in transit; application authorization still necessary. (official_page; checked 2026-12-12).
- [CF-D1-prepare](https://developers.cloudflare.com/d1/worker-api/prepared-statements/) — Prepared statement binding supported. (official_page; checked 2026-12-12).
- [CF-worker](https://developers.cloudflare.com/workers/platform/limits/) — 100k requests/day, 10ms CPU/request, 128 MB memory, 3 MB compressed script; daily limit error 1027. (official_page; checked 2026-12-12).
- [CF-assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) — Direct static-asset requests free and unlimited; Worker invocations still counted. 20k files/version, 25 MiB/file on Free per Workers limits. (official_page; checked 2026-12-12).
- [CF-build](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/) — 3000 build minutes/month, one concurrent build, 20-minute timeout on Free. (official_page; checked 2026-12-12).
- [CF-terms](https://www.cloudflare.com/terms/) — Self-serve service access conditional; no resale of access, infringement or card data collection on free-served property; free service may terminate. Not a content license. (official_page; checked 2026-12-12).
- [CF-specific](https://www.cloudflare.com/service-specific-terms-developer-platform/) — Developer Platform terms retrieved; full clause-by-clause review before provisioning. (official_page; checked 2026-12-12).
- [CF-KV](https://developers.cloudflare.com/kv/platform/pricing/) — 1 GB, 100k key reads/day, 1000 writes/deletes/lists per day each; errors at limits. Not relational. (official_page; checked 2026-12-12).
- [SB-price](https://supabase.com/pricing) — $0, 500 MB database, 50k MAU, 5 GB egress + separate 5 GB cached egress, 1 GB file storage, two active projects, pause after one week inactivity; unlimited API requests not unlimited resources. (official_page; checked 2026-12-12).
- [SB-billing](https://supabase.com/docs/guides/platform/billing-on-supabase) — Free projects across owner/admin organizations; organization-level plan; paid plans have compute/usage charges. (official_page; checked 2026-12-12).
- [SB-cost](https://supabase.com/docs/guides/platform/cost-control) — Free tier not charged; restrictions on excess. Pro spend cap applies only to some usage items. (official_page; checked 2026-12-12).
- [SB-size](https://supabase.com/docs/guides/platform/database-size) — Free projects become read-only above 500 MB; organization fair-use restrictions possible; base overhead ~40–60 MB. (official_page; checked 2026-12-12).
- [SB-backup](https://supabase.com/docs/guides/platform/backups) — Daily accessible provider backups on paid plans; Free should make independent dumps. (official_page; checked 2026-12-12).
- [SB-RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) — Postgres row level security; explicit grants and policies needed, no public secret key. (official_page; checked 2026-12-12).
- [SB-terms](https://supabase.com/terms) — Business-purpose access language and restrictions on redistribution of service and infringement; confirm exact order/plan terms for public monetized application; not a content license. (official_page; checked 2026-12-12).
- [SB-changes](https://supabase.com/changelog) — HTML changelog retrieved (markdown unavailable); visible change notes include explicit Data API exposure, SMTP limits, client version changes. Refresh if chosen. (official_page; checked 2026-12-12).
- [Git-plan](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) — Free private repos supported; 2000 Actions minutes/month for personal free account, not an authorization to enable Actions. (official_page; checked 2026-12-12).
- [Git-limits](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) — Normal Git files blocked above 100 MiB; warning above 50 MiB; avoid using repository as media or personal-data store. (official_page; checked 2026-12-12).
- [Git-terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) — Terms, acceptable use, privacy and copyright responsibilities apply. (official_page; checked 2026-12-12).
- [SQLite-license](https://www.sqlite.org/copyright.html) — Core deliverable public domain, commercial use allowed, jurisdiction caveats; extensions separate. (official_page; checked 2026-12-12).
- [SQLite-backup](https://www.sqlite.org/backup.html) — Online backup API supports consistent copies; local storage/host durability responsibility. (official_page; checked 2026-12-12).
- [Neon-price](https://neon.com/pricing) — Official pricing and plan pages (including neon.tech alternative) could not be retrieved; current quota, overage and commercial-use eligibility not verified; not shortlisted for selection. (unavailable; checked 2026-12-12).
These are public official snapshots, not confirmed live account entitlement. Recheck before authorization. Cloudflare and Supabase terms permit business use subject to scope/conditions; not a blanket commercial clearance, do not resell service access. Supabase internal-business wording needs application-specific confirmation if selected. No underlying movie/media licenses granted. Neon not verified. Local SQLite is the additional no-hosting-cost relational option; never expose a laptop database publicly.

## Weighted decision matrix
Weights: cost control 30%, public resilience 25%, admin capability 20%, integration 15%, recovery 10%. Subjective engineering scores (1–5; higher better), not performance measurements.
| Architecture | Cost | Resilience | Admin | Integration | Recovery | /100 |
|---|---:|---:|---:|---:|---:|---:|
| D1-editorial+Git-public | 5 | 5 | 4 | 5 | 5 | 96 |
| Git-only | 5 | 5 | 2 | 5 | 5 | 88 |
| local-SQLite+Git | 5 | 5 | 3 | 4 | 4 | 87 |
| D1-live-read | 4 | 2 | 4 | 5 | 4 | 73 |
| Supabase-live-read | 4 | 2 | 5 | 3 | 3 | 69 |
| KV-only | 4 | 3 | 1 | 5 | 3 | 64 |

Recommend D1 for future editorial workflows, not as the live dependency of every visitor; retain versioned Git snapshots for serving and rollback. Git-only is safest immediately; local SQLite can validate and edit offline. Supabase is worth reconsidering separately in Phase07 because integrated Postgres/Auth/RLS is valuable, but free pause, egress and manual backup are tradeoffs. KV lacks joins/transactional relational model and has 1000 writes/day; unnecessary as primary catalogue. Static assets bypass Worker invocations when directly served; SSR, dynamic search and admin still consume quota. No live DB or provider chosen.

## Illustrative sizing (not measured)
| Views/day | Worker req/day (3/view) | D1 rows/day (20/view) | Full scan rows/day (1238/view) | Uncached backend GB/month (25kB/view) |
|---:|---:|---:|---:|---:|
| 10000 | 30000 | 200000 | 12380000 | 7.5 |
| 50000 | 150000 | 1000000 | 61900000 | 37.5 |
| 100000 | 300000 | 2000000 | 123800000 | 75 |
At 5m daily reads, 20 rows/view implies 250k views before other limits; a 1238-row scan only ~4038. Worker 100k requests/day would bind sooner, especially with dynamic assets. At 25kB per uncached response, 5 GB/month implies 200k responses/month (~6667/day), excluding other traffic. These are not user capacity promises. 500 MB per D1 DB is ample in principle for text catalogue but actual normalized size/index/audit overhead must be measured in offline dry run. Budget warning 60%, pause optional work 80%; do not upgrade, distribute across accounts to evade quotas, or promise availability. Account-wide actual limits and billing remain unverified. Store no artwork binaries in catalogue SQL.

## Proposed migration and security sequence
1. Freeze R124 snapshot and hash exact guide/title/episode IDs, parent associations, release/story/branch order, URLs, source maps, uncertainties and rights records. Preserve all 90 protected blobs and legacy migration fixtures.
2. Design portable SQLite-compatible schema offline: guides, titles, episodes, order_sets/order_items, metadata_fields, sources/field_sources, rights, separate release_announcements, revisions, review_queue, audit_events. TEXT stable existing IDs, foreign keys, unique sequence per route; nullable unknowns, regional/edition qualifiers and evidence state.
3. Offline export/import dry run; immutable manifest, hashes and row-by-row equality, idempotency, transactional import, deliberate rejection of duplicates/orphans; compare full SSR and search results. Do not move user progress.
4. After explicit owner approval and actual free quota/terms verification only, provision isolated staging editorial DB with least privilege, no public DB endpoint. Use prepared statements, limits, server authorization, role separation, audit and review/publish workflow; require source/rights checks.
5. Use approved revision export as immutable Git snapshot; CI renders static guide/title/episode assets where safe and tests dynamic search/SSR against identical snapshot. Keep staging noindex and no-store until approved changes; avoid Worker invocation for direct static asset requests when configured. No dual mutable authority.
6. Retain prior snapshot on failed migration or quota/outage; freeze editorial writes, export SQL and manifest independently; test restore offline and rollback staging code/snapshot together. D1 seven-day recovery is supplemental, not sole backup. Never roll back browser progress.
7. Phase07 separate architecture decision: opt-in accounts/sync, conflict tests, privacy/deletion/export and auth/email quotas; no real user data collected in Phase06.

Admin: private server-side role checks per action, MFA for owner, no shared admin passwords or public secrets, parameterized SQL, CSRF protection, safe method rules, bounded payload/query and request limits, audit actor/time/diff/approval/hash, draft-review-publish segregation and optimistic revision check. No secrets in Git. No service-role credentials in public client. If Supabase chosen later, enable RLS and explicit grants, private schemas, user-scoped policies, no privileged public functions. Backups: each approved revision, before migration, plus periodic independently stored dumps; restore test counts, hashes, foreign keys and routes; never place personal data in Git. Target RPO last approved snapshot and rollback to prior verified release (targets, not measured SLAs).

## Gates and next action
All R124 carry-forward and UX-01–06 open gates retained verbatim in JSON. No owner approval, waivers, database, provisioning, billing, bindings, auth, runtime, catalogue or production changes. Next 06-A.2 present architecture choice and actual plan evidence checklist; only after explicit selection/authorization may resource creation occur. Offline schema design can proceed separately. R125 CI pending.
