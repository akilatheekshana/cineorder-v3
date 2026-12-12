# ADR-006 — Cineorder.Top database architecture (R126)

**Status: proposed; owner approval required.** TECH-01/02 remain open. Approval of this ADR authorizes offline design only; it does not authorize a database, binding, credentials, billing, auth provider, paid service, production release, or waiver.

## R125 verification
302/303 passed; zero failed, one optional Python/Pillow skip. Cloudflare build 0defeb55-35f7-43d9-b2b4-ce607f045d4c, version ca7004c3-1c36-43ac-8cf1-e910e2b38929; 273.68 KiB gzip. R126 CI not yet run.

## Read-only evidence and limitations
- subscriptions: denied (HTTP 403). Plan cannot be certified.
- billable-usage: denied (HTTP 403). Billed usage not certified.
- workers-account: retrieved. Usage model is not subscription evidence.
- worker-usage-model: unavailable (HTTP 415). No usage-model response; no retry or permission change.
- workers-list: retrieved. {"count":2}
- staging-settings: retrieved. {"bindings":0,"compatibilityDate":"2026-12-09"}
- d1-list: denied (HTTP 401). Database count/size unknown. Do not infer zero.
- analytics-introspection: inconclusive. No usable dataset response.
- graphql-workers: retrieved. {"windowUtc":{"start":"2026-12-05T00:00:00Z","end":"2026-12-12T12:23:56Z"},"completeDays":[{"date":"2026-12-09","requests":22},{"date":"2026-12-10","requests":131},{"date":"2026-12-11","requests":346}],"partialDay":{"date":"2026-12-12","throughUtc":"2026-12-12T12:23:56Z","requests":200},"missingDays":"No records for Dec 5–8; do not impute zero.","freeRequestLimit":100000,"conditionalLastCompleteRemaining":99654,"conditionalPartialRemaining":99800,"scope":"Account-level workersInvocationsAdaptive sum.requests, no script filter. Reported analytics, not an invoice or a guarantee of remaining allowance."}
- graphql-d1: retrieved. No returned D1 usage groups; cannot establish DB inventory or certify zero usage.
- build-history: retrieved. Staging Worker only; elapsed created-to-stopped duration, not billed minutes or account-wide headroom.
Account-wide analytics Dec 9: 22, Dec 10: 131, Dec 11: 346, Dec 12: 200 through 12:23:56 UTC. Relative to the *documented* Free limit, 99,654 and 99,800 conditional remaining requests respectively. No zero assumption for omitted dates or D1 groups. Actual subscription, D1 inventory and billable build headroom unknown. 162 staging builds: 163.13 elapsed minutes, 232 sum of per-build rounded elapsed minutes, neither is billed minutes. No new scope granted.

## Decision
Native Worker integration, relational constraints, inspectable SQL and source/rights review; no D1 queries required for normal public browse/search; published snapshots reproducible and recoverable.
Today Git is canonical. After an approved migration, D1 is the single editorial authority, and the approved Git export is an immutable published read model. No visitor dependency on the editorial DB; static assets where practical, snapshot-backed SSR/search otherwise. Do not enable worker-first routes for static pages without quota analysis. A database outage cannot destroy a published snapshot, but hosting quota/outage still affects serving. Keep noindex/no-store and current routes until later authorized work. Local SQLite derived from pinned Git source is the fallback. No Phase07 account/sync provider chosen.

## Logical schema (not executable migration)
| Table | Identity | Fields / invariant |
|---|---|---|
| catalogue_entities | id TEXT PRIMARY KEY | entity_kind (guide/title/episode), parent_id, guide_id; typed identity index. Reject collisions across kinds before import; if found, halt and propose typed composite keys without altering legacy IDs. FK parent references, no cascading deletion. |
| guides | id TEXT PRIMARY KEY REFERENCES catalogue_entities | name, category, scope, tagline, tip, external_url, original_payload_json. 40 guide references: 39 local, Marvel external. Do not merge or fetch Marvel automatically. |
| titles | id TEXT PRIMARY KEY REFERENCES catalogue_entities | guide_id, kind, title, year, continuity, desc, legacy_cover_reference, original_payload_json. 328 titles; year is a year, not an inferred exact date. Legacy cover paths are reference-only, not served media. |
| episodes | id TEXT PRIMARY KEY REFERENCES catalogue_entities | parent_title_id, episode_label, ordinal, original_payload_json. 910 episodes; preserve DVD/broadcast/alternate ordering evidence and exact existing parent associations. |
| order_sets | (guide_id, mode) composite PK | label, evidence_level, note, provenance, source_sequence_json. Store official Clone Wars route separately from editorial chronology; unknown canon stays unknown. Personal custom routes remain local. |
| order_items | (guide_id, mode, position) composite PK | entity_id, classification. Order sequence exact, including alternative cuts and episode-level routes; foreign keys to order_set and entity. Do not de-duplicate meaningful sequence entries. |
| metadata_fields | (entity_id, field_key, qualifier_key, ordinal) composite PK | typed value_json, precision, evidence_state, source record mapping, locale/region/edition qualifiers. Preserve absent vs explicit null vs unknown vs conflicting; store original typed representation without manufacturing empty claims. 7159/7165 tracked slots baseline, not factual certification. |
| sources | source_id TEXT PRIMARY KEY | original_url, canonical_url, publisher, retrieval_state, checked_on, rights_state. Stable deterministic source identity with collision check; preserve source aliases and record-only references separately from field evidence. |
| field_sources | (field identity, source_id, relation_kind, ordinal) composite PK | evidence scope, review reference, original mapping. Do not promote record-only evidence to direct field support. No source URL used as permission. |
| rights_records | rights_id TEXT PRIMARY KEY | asset/source reference, scope, licence, terms_checked, review state, explicit approval reference. Default deny; preserve existing uncleared and review-only decisions; no approval derived from owner architecture choice. |
| release_announcements | id TEXT PRIMARY KEY | guide_id, schedule, precision, region, source, checked, availability state. Six separate radar records baseline; never convert release ID to watched-title identity or infer availability. |
| catalogue_revisions | revision_id TEXT PRIMARY KEY | parent_revision, schema_version, manifest_hash, source_commit, state, reviewer reference. Immutable validated snapshot; no dual mutable catalogue authority; current public revision only changes by approved publish. |
| review_queue | proposal_id TEXT PRIMARY KEY | base_revision, proposed diff, evidence/rights references, state, version, reviewer reference. Draft → reviewed → approved or rejected; stale base revision rejected; no public writes. |
| audit_events | event_id TEXT PRIMARY KEY | actor pseudonymous identifier, timestamp, action, target, previous/new revision hashes, result. Append-only application policy; audit records must not include secrets, personal watch data or full request bodies. |
All SQL constraints, dialect, source mapping and row-level parity need implementation/measurement in 06-B. No new database or schema created.

## Security boundaries
- Public Worker reads published immutable snapshot only; no DB credentials, no writes, no personal data collection.
- Offline import and export process can access only pinned source files and temporary local database. No network requests or provider credentials.
- Future editor role creates proposals, reviewer validates sources/rights, owner approves publication; owner-only admin access with MFA and short sessions, server-side role checks per request.
- Separate least-privilege staging service binding, deny unauthenticated and cross-origin writes; CSRF checks, safe methods, bounded payload and prepared SQL; no raw SQL from browser.
- Audit actor/time/revision/diff hashes; no passwords, access tokens, real watch history or billing data in Git. Do not claim tamper-proof DB audit.
- Private draft data is never included in public snapshots. Review-only asset/rights gates remain default deny.
No secrets requested or stored. Do not assume authentication product free entitlement.

## Offline migration specification
1. **baseline**: Pin R125 Git tree and 90 protected R109–R123 blobs; hash input files and count exact IDs, parents, source mappings, route positions and typed fields.
2. **schema**: SQLite-compatible SQL offline only, PRAGMA foreign_keys=ON locally, unique and check constraints; test unsupported D1 dialect differences before any real import.
3. **export**: Deterministic UTF-8 canonical JSON: stable key ordering, original array order, exact strings, null vs absent preserved, manifest SHA-256 and schema version. Include original payloads so round-trip is lossless.
4. **import**: New temporary local SQLite file; transactional batch, validation before commit, no UPDATE/DELETE of old source, reject orphan, duplicate, invalid shape and invalid IDs; rerun idempotently.
5. **parity**: Compare each guide/title/episode and ordered route, explicit/record-only source relations, rights gates, radar IDs, legacy paths and search/SSR outputs; report discrepancies; zero unexpected differences.
6. **quota**: Measure actual DB file bytes, SQLite page usage, index amplification, representative EXPLAIN QUERY PLAN, export sizes and row counts. Local query plans are estimates of D1 behavior, not measured hosted billing.
7. **rollback**: Restore independent snapshot and SQL dump into second temporary local file; verify manifest hashes, integrity_check/foreign_key_check, route parity and old code/snapshot rollback. Never touch real progress or origins.
8. **negative**: Test duplicate IDs, malformed data, missing parents, unknown fields, missing rights, stale revision, interrupted transaction, corrupted backup, denied operation; fail closed and keep old snapshot.
9. **progress**: Keep cine-progress-v1 and recovery key, localStorage origin, migration fixtures, unknown imported IDs, watched/saved/orders/preferences. No cloud account tables, user data, or progress migration in Phase06.
All acceptance checks must pass before suggesting a cloud import. Recovery should restore a previous approved code/snapshot pair, not reverse browser-local progress.

## Zero-cost safeguards (proposal, not implemented)
| Metric | Documented ceiling | Warn 60% | Pause optional 80% |
|---|---:|---:|---:|
| workerRequests (requests/day) | 100000 | 60000 | 80000 |
| d1RowsRead (rows/day) | 5000000 | 3000000 | 4000000 |
| d1RowsWritten (rows/day) | 100000 | 60000 | 80000 |
| databaseMB (MB per DB) | 500 | 300 | 400 |
| aggregateStorageMB (MB account total (planning decimal approximation)) | 5000 | 3000 | 4000 |
| databaseSlots (databases/account) | 10 | 6 | 8 |
| buildMinutes (minutes/month) | 3000 | 1800 | 2400 |
| assetFiles (files/version) | 20000 | 12000 | 16000 |
If plan, actual headroom or applicable terms unknown, do not provision or run metered imports. Warn at 60%, pause optional work at 80%, reserve room for shared account usage; on quota errors stop admin writes, retain prior snapshot. Do not retry-loop or upgrade. Thresholds are not enforced billing caps.
Query budget proposal: 20 queries/request, 80 params, 80KB SQL, 1MB row, 256KiB payload; verify actual D1 behavior and reject over-limit requests. Daily reset UTC. Actual free account and billing evidence required.

## Official documentation evidence
- [d1-pricing](https://developers.cloudflare.com/d1/platform/pricing/): Free 5,000,000 rows read/day, 100,000 rows written/day, 5 GB aggregate storage. Rows scanned and index writes count; no automatic paid upgrade authorized.
- [d1-limits](https://developers.cloudflare.com/d1/platform/limits/): Free 10 DBs, 500 MB each, 50 queries per Worker call, 100 bound parameters/query, 100 KB SQL, 2 MB row. 7-day Time Travel.
- [workers-limits](https://developers.cloudflare.com/workers/platform/limits/): Free 100,000 requests/day resetting 00:00 UTC, 10 ms CPU, 128 MB memory, 3 MB Worker size; 20,000 static assets/version, 25 MiB each.
- [static-assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/): Direct matching asset requests free; Worker-invoked requests still count; run_worker_first can yield 429 at quota instead of static fallback.
- [builds](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/): Free 3,000 build minutes/month; one concurrent build; 20-minute timeout.
- [d1-recovery](https://developers.cloudflare.com/d1/reference/time-travel/): Free 7-day recovery; keep independent dumps and Git snapshots.
- [d1-metrics](https://developers.cloudflare.com/d1/observability/metrics-analytics/): Read/write rows and storage available via analytics; absent rows are not proof of inventory or billing entitlement.
Retrieved Dec 12, 2026, from cached official snapshots; recheck before provisioning. Not a content licence or commercial-rights clearance.

## Owner approval and remaining requirements
- [ ] Read-only dashboard confirmation of Workers Free (not zone plan) and no paid Workers/D1 subscription or expected incremental charge.
- [ ] Account-wide UTC Worker requests, D1 database count/aggregate and per-DB storage, read/write counters, billed monthly build minutes and applicable free plan evidence; recheck current official terms and limits.
- [ ] Verify authorized identity/least-privilege access and applicable service terms for commercial intent; review no credit-card or paid activation requirement for selected flow.
- [ ] Complete offline dry run, actual storage and query sizing, restore and data preservation checks.
- [ ] Explicitly authorize exact isolated staging database creation/binding as a separate action; no production, paid service, account or billing change.
All Phase03/04/05 gates preserved verbatim in JSON; no waivers, no production authorization. To resolve denied account reads, owner may provide redacted screenshots of Workers plan, usage, D1 overview and build usage; no secrets, tokens, card details or billing activation. Owner architecture approval and provisioning approval are distinct. Next: verify R126, record owner decision, implement only local/offline schema and import dry-run. Actual provider creation remains blocked.
