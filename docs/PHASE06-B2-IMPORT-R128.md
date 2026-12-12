# Phase 06-B.2 — offline catalogue import (R128)

R127 verified: 309/310 passed, no failures, one optional skip. ADR-006 approval remains offline only. Schema v1 unchanged.

## Run locally
With Node 22.13+ and a clean checkout, run:
```sh
node scripts/catalogue-import.js --out ../cineorder-review-R128
```
Use a **new** directory outside the repository. The command creates a local SQLite file, the exact private source snapshot and a JSON report. No external access, no cloud DB, no publishing. Do not commit these data files. If a run fails, retain its output for diagnosis; do not reuse the directory. The programmatic importer can verify a populated database only if all rows match; no destructive repairs or new revision migration.

## Mapping and acceptance
14 existing tables; all guide/title/episode identities, raw payloads, ordered routes and editorial field values, field-level and record-only provenance, source inventory plus additional exact URL references, original source policies and rights records, all original/generated/brand asset proposals and release announcements. No original source licence is promoted. Missing tracked fields are explicitly absent, null remains null, and existing values are not interpreted as new claims. Existing year and episode ordinals retained. Full source snapshot archive preserves all 18 original sections and ordering; normalized records are checked separately. Source URL hashes and rights row IDs are local derived keys, not new catalogue IDs. No personal custom routes, user progress or credentials.

A manifest hash is not authentication. Rebuild the expected snapshot from the same source modules and compare all sections; reject even rehashed tampering. SQL transaction verifies complete expected table rows, integrity_check and foreign_key_check before commit. Repeat import checks all rows and writes zero; altered rows or partial data fail closed. Schema creation is separate from data transaction, so failed first imports may leave an empty schema. CLI refuses existing output directories. Regression tests use temporary file-backed SQLite, actual catalogue source and synthetic failure cases (disk page ceiling and corrupt data); report includes bytes, pages, counts, hashes and discrepancies. Full CI evidence is pending until R128 verifies. The build environment's local SQLite is not hosted D1. D1 dialect, index/query tuning, independent backup restore, admin/security and actual free-account entitlement remain open.

All Phase03/04/05 and provisioning gates preserved. No runtime, configuration, source catalogue, user storage or production changes.
