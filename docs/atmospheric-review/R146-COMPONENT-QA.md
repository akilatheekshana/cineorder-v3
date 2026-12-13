# R146 — R143–R145 focused component QA checkpoint

Date: 2026-12-13. Existing development branch only; base b9338936ce1e698784d1cb63b010b446bd1d3b0a. All R4 master requirements, R139 security/commercial findings, UI-01–25, independent approvals and previous phase gates remain in force. No production, deployment, main merge, account provisioning, billing, asset publication or data migration.

## Changes and evidence
- R143 100724b3c695a62564e3f8f03afa20e6be9cf17f: dashboard focus preservation and explicit individually watched episode label.
- R144 16c56b8c03b52c2ea132a147341937bf3ab6aca9: three regression cases for refresh focus, disappearing guide/unavailable data and external focus.
- R145 3453a056d96e807a28471125f0496c00bb9c332c: category filter announces result count, handles empty results and provides clear action with focus return. No changes to catalogue or storage.
- R145 b9338936ce1e698784d1cb63b010b446bd1d3b0a: two filter regression cases.

Exact recovered dashboard source Git blob 182c845cdf877d733813965349f8b9128aa5f9ce and luxury-client source da405fdd6360d7b05d760d86d2dc473052a92048 verified against repository. Test files read-back blob c9c836985c431ee8e97c389ed0df3fa01829db48 and 1104ca0e03f441905e2c00df53cfd3b71278637f match locally executed copies after reversing only import-path adaptation. Node 22.16.0 focused suite: 5 pass, 0 fail, 0 skip. This is not the full repository suite or pinned build-toolchain acceptance.

Offline Chromium synthetic fixtures: six dashboard assertions groups passed (counts/unknown IDs, retained focus, removed-guide fallback, unavailable data fallback/clearing, unrelated focus, no page errors). Exact dashboard CSS and exact luxury client exercised at 320, 375, 720, 768, 1440 CSS pixels: 1/2/2/4/4 metric columns, no horizontal overflow, correct filter count/visibility, reset and keyboard focus. Initial repeated-page fixture encountered an assertion failure; corrected harness to use a new document/page per viewport and all five passed. These are component tests with synthetic fixture shell, not full rendered pages or physical-device Safari/Android acceptance.

## Gates remaining
- Private repository checkout unavailable to local runtime (GitHub DNS resolution failure); no full-suite execution or build. Do not claim deployed version matches development branch. Main independently checked unchanged at f23ed2b832ceddbc8013bc5525d3c04edd0dceb0 before checkpoint.
- Full visual, keyboard, screen-reader, contrast, performance and route regression testing remains open. UI-13 category filtering and UI-21/24 dashboard improvements are partial, not whole requirement closure.
- R139 Windows ACL and cross-account persistence protocol, exact dependency archives/notice review, independent review and Phase 06-C.4 remain blocked. No weakening of Windows guard. No rights clearance for review artwork.
- Catalogue verification, all remaining scope, approved media, production readiness and owner approvals still required. No change to commercial metadata rights or existing release authorization.

Next: obtain exact repository checkout in owner-controlled environment and execute full regression suite with required pinned toolchain; review actual rendered routes. Continue source-level improvements on isolated development branch without waiving the gates. Owner-provided Windows lab and dependency evidence are separate requirements.
