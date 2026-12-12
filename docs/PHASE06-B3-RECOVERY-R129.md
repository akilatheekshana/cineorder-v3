# R129 — offline index, backup and recovery checkpoint

R128 verified: 313/314 passed, zero failed, one optional Pillow skip. Actual 54,005 rows, 31,518,720 bytes, 7,695 pages at 4,096 bytes, zero discrepancies and repeat writes. Manifest 6e664655075c804bd9a7f99c902d16917ff7aa39ccddf37f18ee645952ba7407; row parity f9429a23fed6b94cc2e0980b236af1dd155c7dd6d9310b7fbe2e28b622d87ae9. See JSON for all counts and build evidence.

## Offline audit
Run from a clean checkout using existing Node 22 and a new directory outside Git:
`node scripts/catalogue-recovery-audit.js --out ../cineorder-recovery-R129`

Imports a trusted snapshot into temporary/local schema v1, captures nine query plans and median of five batches of ten executions each, measures allocated/free pages and optional dbstat per-object data. Candidate physical schema v2 adds a metadata lookup index and replaces a source index with a covering composite index. Snapshot format stays v1 and catalogue_revision.schema_version stays 1. Verify all normalized rows, query result hashes, schema and foreign keys before and after. Compare before/indexed/VACUUM storage; index overhead is a tradeoff, not a guaranteed byte reduction. Timings are environment-dependent and not D1 billing. v1 importer still refuses v2; audit runner owns v2 verification only.

## Backup/recovery
Independent VACUUM INTO files before and after migration, full raw snapshot and manifest, SHA-256 and byte count. Restore reads and validates backup first against trusted snapshot and exact schema/data; rejects existing destination, corrupted hash and rehashed changed rows. Restore to new file, not in-place; verify old v1 and new v2 parity. Test forced storage-limit DDL rollback. Local backup hash is not authentication or legal clearance. Keep private backups outside Git, separate storage and retention policy needed before actual operation. No user records migrated.

## D1 dialect
Official docs checked 2026-12-12: https://developers.cloudflare.com/d1/sql-api/sql-statements/ and https://developers.cloudflare.com/d1/worker-api/d1-database/ explain managed transactions and batch. https://developers.cloudflare.com/d1/best-practices/import-export-data/ describes SQL export/import, removal of transaction wrappers. https://developers.cloudflare.com/d1/best-practices/local-development/ describes local emulation; no emulator started or bindings added in this revision. https://developers.cloudflare.com/d1/best-practices/use-indexes/ describes indexing. Local probe replays trusted CREATE objects in SQLite without top-level transaction-control statements in the portable list. D1 must use bounded prepared batches and a separate revision promotion protocol; no raw local PRAGMA user_version/VACUUM INTO/dbstat assumptions. No hosted dialect certification.

R129 CI pending; actual measurement emitted by tests. TECH-01/02, all previous Phase03/04/05 and account/approval gates remain open. No production, database provisioning, bindings, billing, dependencies, catalogue or progress changes.
