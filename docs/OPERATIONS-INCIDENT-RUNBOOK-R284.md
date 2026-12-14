# Incident and rollback readiness — R284

Scope: offline planning for OPS-04. No live operation, account activation, deployment or rollback is authorized by this document.

1. Record affected routes or feature category, observation time and scope, distinguishing unknown from verified observations. Preserve only necessary, access-restricted evidence. Do not paste credentials, personal viewing progress or private logs into public reports.
2. Hold optional changes during an unresolved incident. For data integrity concerns, preserve existing progress; do not overwrite or reset user data as a troubleshooting step. For privacy or rights concerns, escalate to the owner and independent reviewer for appropriate handling.
3. Establish the last independently accepted checkpoint and distinguish it from a merely tested development commit. Verify its source and regression ZIP using the pinned tree and manifest from the trusted commit. A matching archive is not a live rollback target by itself.
4. Rehearse recovery against isolated synthetic data only, with existing permissions, browser restrictions and runtime acceptance gates unchanged. Check data integrity, expected routes, regression, accessibility and privacy boundaries. Preserve the pre-change snapshot. The existing database recovery procedure in PHASE06-A2-ADR-R126.md remains applicable to isolated database work.
5. Record any remaining acceptance, quota, billing, licensing or independent review gap. Actual production recovery requires separate owner authorization, verified environment-specific instructions and a reviewed recovery plan. Never infer approval from an offline report.
6. Close the incident only after owner review of the verified outcome, residual risks, communication obligations and prevention steps. Retain an appropriately scoped record under an agreed retention policy.

Use `node scripts/incident-readiness.js --template` to create a blank scenario and `node scripts/incident-readiness.js --review SCENARIO.json` to produce a local triage checklist. All reported checks are unverified inputs. No provider API, browser navigation or service mutation occurs. Unknown signals remain unknown; normal reported signals do not certify service health. The tool is not a monitoring service, incident ticket system or production rollback implementation.
