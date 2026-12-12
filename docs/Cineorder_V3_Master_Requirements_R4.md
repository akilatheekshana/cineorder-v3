# Cineorder.Top V3 — Living Master Requirements, Audit & Progress Register

**Revision:** R4 | **Checkpoint date:** 2026-12-11 | **Status:** Staging development; NOT approved for production  
**Owner:** Cineorder.Top | **Additional operating budget:** $0 within lawful free tiers; existing domain renewal excluded  
**Evidence cutoff:** GitHub main commit `ce121dd73f49f9fbfe047d5091579560f8fd32bd` (before this documentation-only checkpoint).

## R4.0 — Authority, continuity and use

R4 is the single active planning reference. It consists of this current checkpoint and the complete, unchanged R3 register below, including its verbatim R1, R2, original V2 audit/conversation and exact brand instruction appendices. All R3 requirements, requirement IDs, preparation items, acceptance criteria and historical decisions carry forward unless explicitly superseded by this checkpoint or a later explicit owner decision. Where an older progress count, status, next action or estimate conflicts with R4, use R4. Historical proposals are not automatically authorized. The older R3 end marker is preserved for archival fidelity, not as a competing instruction. R1's physical HTML cap and free non-commercial TMDB proposal remain superseded. No requirement has been deleted or silently deferred.

Source precedence: latest explicit owner decision > earlier owner decision > agreed requirement > assistant proposal. Evidence is not authorization. Keep the original identifiers OWN, CAT, ORD, UX, USR, SRC, TECH and OPS and the 21 preparation items. Read this register and inspect the actual repository/staging state before every change. Update the evidence, blockers and next action after each completed milestone. Never include passwords, OTPs, recovery codes or private API credentials.

Evidence labels: **VERIFIED-REPO** = directly read from the pinned GitHub revision or verified by repository read-back; **DONE-STAGING** = evidenced by a successful staging build/test or direct staging check for the stated scope; **PARTIAL** = incomplete coverage; **OPEN** = not evidenced complete; **BLOCKED** = unresolved dependency; **OPTIONAL** = proposed but not committed to release scope; **SUPERSEDED** = historical, no longer active. A passing test suite is not proof of complete product functionality or factual accuracy.

## R4.1 — Non-negotiable owner constraints

OWN-01–10 remain active: exact upper-left brand **Cineorder.Top** on every page; commercial intent with future revenue; zero additional operating cost within legal free quotas; no artificial HTML-file cap; rich information for every included movie, series, season and individual episode; immersive world-specific design for every universe with shared accessible controls; protect existing V2, stable IDs and all user progress/preferences; isolated V3 staging until explicit production approval; step-by-step owner-guided work and a living register; maximum achievable quality across content, UX, engineering, search, personalization, SEO and operations. No production, DNS, old repository, paid product, billing-dependent feature or paid upgrade changes without explicit owner approval. Do not infer permission from a staging branch called production by Cloudflare. Do not fabricate unavailable metadata or use unlicensed media. New ideas remain recorded even if not yet selected for release.

## R4.2 — Latest repository evidence and milestone history

Repository: `akilatheekshana/cineorder-v3`, branch `main` (V3 staging). Pinned evidence: [ce121dd](https://github.com/akilatheekshana/cineorder-v3/commit/ce121dd73f49f9fbfe047d5091579560f8fd32bd). Direct GitHub inspection of `src/catalogue.js`, `docs/EPISODE-METADATA-AUDIT.md`, `docs/EPISODE-SOURCE-REVIEW.json` and the repository tree confirms the checkpoint below. The R2 master already in the repo is retained. R3 was supplied separately by the owner and is embedded intact below. V1/V2 source archives and earlier production audit remain historical baselines.

| Metric | V2 historical baseline | R4 repository checkpoint | Evidence/status |
|---|---:|---:|---|
| Local universe guides | 27 (plus external Marvel destination) | 40 | VERIFIED-REPO; +13, +48.1% |
| Watchable entries | 250 | 328 | VERIFIED-REPO; +78, +31.2% |
| TV / animated season entries | 76 | 83 | VERIFIED-REPO: 40 TV + 43 animated |
| Individual episode records | 0 | 910 | VERIFIED-REPO audit; all IDs unique |
| Other entry types | — | 217 films, 24 animated films, 1 alternate cut, 3 shorts | VERIFIED-REPO; sum with seasons = 328 |
| Episode names populated | — | 910/910 | Recorded in metadata audit; not independent factual certification |
| Episode summaries populated | — | 555/910 (355 missing) | Recorded in metadata audit; 61.0% |
| Episode runtimes populated | — | 353/910 (557 missing) | Recorded in metadata audit; 38.8% |
| Episode date facts populated | — | 327/910 (583 missing) | Recorded in metadata audit; 35.9%; includes announced schedules |

Historical milestones remain in R3 section 2.2: Dec 7 V2 audit; Dec 9 staging-only authorization; Dec 11 early 27/27 universe enrichment, 31/250 metadata and 152 episode routes; advanced backup/recovery testing; favicon fix; historical successful 64/64 test build at 13:16 UTC, Worker version `891c34c1-c6a9-4491-979f-58d3b868dbd3`. That log predates the latest checkpoint and does not establish the currently deployed commit. Current Worker configuration targets `cineorder-v3-staging` with workers.dev enabled and no production route in the inspected config. Staging URL: https://cineorder-v3-staging.cineorder-top.workers.dev/ . No new full Node.js suite or live browser/staging smoke test was performed for R4. GitHub Actions listed no runs in the preceding review; Cloudflare Workers Builds are a separate system. Do not claim latest build or deploy success until independently correlated. R3 build metrics remain historical only.

Core code and historical staging tests evidence local-first progress, reversible independent episode tracking, safe merge/replace/reset/recovery, stable legacy ID migration, custom order editing, source-aware runtime totals, fuzzy search/filter/pagination, selected release and chronology routes, reusable SSR templates, responsive shared navigation, distinct original decorative art, exact branding and favicon. These are tested or implemented scopes, not complete acceptance of every guide, device, browser or feature. Cloud accounts/sync, licensed authentic media, comprehensive SEO and operational launch readiness remain open. R3 section 2.4 retains the exact historical regression evidence.

## R4.3 — Current step: 12.14-F2.1-A closed (audit scope only)

Commit `ce121dd73f49f9fbfe047d5091579560f8fd32bd`, message: Reconcile episode source audit and unresolved episode mappings (12.14-F2.1-A). Only `docs/EPISODE-SOURCE-REVIEW.json` changed; read-back blob `c29cffa5606582838884638ab6cbde004341ca02`. Baseline `a3f5aadbce3b1691d2a422c35ed7081fad7c26a4`; compared catalogue `f671cbb054ff37f982e4ec0ed6ab507fb3c935f1`. Offline reconstruction checked exact source references from episode source, scheduleSource and merged fact sources, 910 unique episode identities and unchanged parent/season/number sequence, every URL count, no missing/duplicate rows and unchanged recorded evidence statuses. Committed audit read-back verified. No application data or runtime code changes; no external fact verification, live HTTP tests or full regression execution for A. This closes the reconciliation only, not F2.1 or 12.14.

| Status | Active URLs | Unique affected episode IDs within status | Retired URLs |
|---|---:|---:|---:|
| retrieved | 91 | — | 0 |
| not_reviewed | 142 | 303 | 1 |
| requested_no_result | 19 | 44 | 0 |
| indexed_direct_unavailable | 3 | 23 | 0 |
| direct_unavailable | 5 | 43 | 2 |
| indexed_only | 5 | 20 | 0 |
| limited_content | 0 | 0 | 1 |
| Total | 265 | — | 4 |

Total ledger records 269; historical baseline 261 active distinct URLs, eight new active URLs and four retired. 174 unresolved active URLs affect 339 distinct episodes; the 169 priority URLs (excluding indexed-only) affect 337 distinct episodes. Episode counts overlap across statuses. Retrieval coverage = 91/265 = 34.34%, NOT fact accuracy. The four retired URLs, including the Mandalorian navigation-only highlights snapshot, are retained as archival evidence and do not belong in the active summary. Earlier apparent counting discrepancy was a scope distinction, not a lost source. All stored HTTP statuses remain null (not measured); inaccessible snapshots do not establish 404/410. The ledger holds exact baseline/current episode IDs for every row and the full unresolved ID set; use it as the machine-readable queue rather than duplicate it here.

### Remaining F2.1 substeps (B–G)

| Step | Deliverable and acceptance gate | State |
|---|---|---|
| A | Reconcile complete inventory and IDs; commit/read back audit without content changes | VERIFIED-REPO complete |
| B | Review unresolved Apple TV URLs, actual episode title/number, content, runtime/date and regional/edition differences; record evidence per claim; flag inaccessible URLs | Next editorial substep |
| C | Review official studio/network/streaming sources (Disney, Star Wars, Netflix, Warner/HBO, Paramount and others); prioritize official corroboration and distinguish schedules from availability | OPEN |
| D | Recover missing retrieval and inaccessible sources; verify relevant alternatives, track superseded links, preserve evidence and explicitly mark unresolved limitations | OPEN |
| E | Correct unsupported fields and fill verified missing facts, preserve every ID/parent/number and approved scope; original summaries only; label uncertainty or leave field absent | OPEN |
| F | Run full regression suite, inventory/metadata audits, identity comparison and deterministic tests; resolve failures | OPEN |
| G | Confirm committed revision, actual Cloudflare staging build/version and direct HTTP/browser smoke tests; no production release | OPEN |

During B–E: use bounded batches, verify actual content not just snippets/status codes, avoid duplicate research, use licensed sources and record exact URL, field, regional context, checked date, retrieval outcome and conflicting evidence. Keep retrieved versus fact-verified distinct. Never mark a missing result verified or invent live HTTP. If a source cannot be resolved, preserve an explicit limitation and obtain scope acceptance rather than loop indefinitely. Close F2.1 only with a reconciled evidence ledger and completed F/G validation, or documented owner-approved deferral; do not automatically begin 12.15.

## R4.4 — Proposed 14-phase roadmap and release gates

This planning sequence is proposed, not a replacement for existing requirement IDs or a commitment to a fixed number of future turns. Dependencies may run in parallel. Preserve every R3 backlog item; optional features can be deferred only transparently. Freeze additions to the currently approved catalogue scope until existing coverage is audited, unless the owner approves a specific change. Existing Sonic entries are present; phase-by-phase animation/live-action completeness remains a scope decision, not a claim of completion.

| Phase | Status | Acceptance/deliverable and R3 traceability |
|---|---|---|
| 01 Foundation | Established | Business model, constraints, GitHub/staging, versioned requirements and recoverable V2 backup (OWN; TECH-01/04) |
| 02 Core platform | Substantial; final QA open | Shared SSR routes, local-first tracking, robust migration/backup, custom orders, search, accessibility safeguards (USR-01/04, ORD-03, SRC-01, TECH-01/03/04) |
| 03 Catalogue and chronology | IN PROGRESS | Finish F2.1; source/field completeness dashboard per universe/title/episode, resolve generic descriptions, verify all included orders and explicit scope/exclusions; retain unknowns, stable IDs, direct links (CAT-01–06, ORD-01/02/04) |
| 04 Commercial sources and media rights | BLOCKED/PARTIAL | Approved commercial source/asset license register, attribution, caching and redistribution rules; authentic assets only where permitted; lawful original fallback and owner-approved limits (UX-02, OPS-06, CAT-04/05) |
| 05 Cinematic UX | PARTIAL | Every approved universe has distinct visual identity beyond recoloring; responsive grid/list, interactive timeline/relationship map, spoiler controls, motion/contrast/keyboard checks, logo and social artwork approval (UX-01–06) |
| 06 Database and administration | OPEN | Compare free architectures and quotas; owner approval, versioned canonical catalogue, secure admin/update pipeline, audit logs, backups, caching and rollback (TECH-01/02) |
| 07 Accounts and sync | OPEN/BLOCKED | Secure approved auth and profile design, local-first guest mode, opt-in synchronization, conflict handling, cross-device tests, deletion/export, privacy and server-side authorization (USR-01/05) |
| 08 Personalization | PARTIAL | All agreed watch statuses, recent history, stats/hours, achievements, collections, recommendations, opt-in sharing and privacy (USR-02/03, UX-04, SRC-02) |
| 09 Releases and editorial | PARTIAL/OPEN | Verified calendar/statuses, direct trailer/title links, source rechecks, original articles/editor profiles, corrections, feedback and optional notifications/newsletter (CAT-05–07, OPS-03/05) |
| 10 SEO | PARTIAL/OPEN | Preserve/map legacy 35 URLs, unique canonical/social metadata, sitemap/lastmod, appropriate Movie/TVSeries/TVEpisode/BreadcrumbList JSON-LD, staging noindex, production Search Console only with approval (OPS-01/02/04) |
| 11 Security and operations | PARTIAL/OPEN | Security headers/CSP, safe methods, permissions, rate limits, quota monitoring, privacy/terms/support/takedown, analytics, documented incident/rollback plan; optional PWA/offline, multilingual/community assessed separately (TECH-03–05, OPS-03–06) |
| 12 Final QA | OPEN | Regression, real browser/device and accessibility matrix, performance, data migration fixtures, editorial coverage, rights and cost audit; validate actual staging version (all IDs, R3 section 7) |
| 13 Production release | NOT AUTHORIZED | Final scope and signoff, immutable backup, tested migration/rollback, owner approval before production/DNS changes; verify approved release after deployment (OWN-07/08) |
| 14 Revenue and ongoing improvement | FUTURE | Owner-approved ad/affiliate or other model, licensing/consent review, ongoing update workflow, quotas and issue response (OPS-04–06) |

## R4.5 — Quality assessment (planning estimate, NOT percentage of tasks done)

R3's historical proposed estimate was 63/100; V2's separate historical subjective audit was 55/100. The previous R4 planning review proposed the following revised scores, not measured benchmarks or owner-approved release thresholds. Catalogue growth and evidence reconciliation support a modest directional increase; the full remaining workload is unknown until scope, rights and backend decisions are made.

| Domain | Maximum | Proposed current score |
|---|---:|---:|
| Infrastructure and reliability | 15 | 13 |
| Local tracking and backups | 15 | 12 |
| Watch orders and chronology | 15 | 11 |
| Catalogue and factual verification | 15 | 10 |
| Visual design and accessibility | 10 | 8 |
| Search and discovery | 10 | 8 |
| SEO and indexing | 7 | 3 |
| Accounts and synchronization | 5 | 0 |
| Commercial/launch readiness | 8 | 2 |
| Total | 100 | 67 |

67/100 is a subjective planning quality score with substantial uncertainty, not 67% of implementation complete; do not extrapolate remaining time or costs from it. 100 means evidence for every agreed release gate, not unlimited global catalogue coverage or zero future defects. The previous 64/64 tests are historical test results only.

## R4.6 — Preparation register and owner responsibilities

The original 21 items remain fully traceable in R3 section 4. Current planning counts: 5 established, 6 partial, 10 open/conditional; not all require a new account or owner action now.

| # | Status | Next action / responsibility |
|---|---|---|
| 01 Cloudflare/domain | PARTIAL | Read-only verify actual free plan, staging isolation and production baseline; owner confirms recovery/access |
| 02 GitHub | Established | Owner maintains recovery/access; connector working for V3 repo |
| 03 Private V3 repository | Established | Use version control and pinned checkpoints; never alter old repos |
| 04 Commercial metadata | OPEN/BLOCKED | Research lawful free providers; owner approves any licensing choices |
| 05 Backend/Supabase | OPEN | Compare options and limits before owner creates/connects a free project |
| 06 Google sign-in | CONDITIONAL | Owner authorizes secure OAuth setup only if selected |
| 07 Turnstile | CONDITIONAL | Evaluate free bot protection for approved forms/auth |
| 08 Search Console | OPEN | Owner authorizes production property/indexing at release stage |
| 09 Web Analytics | OPEN | Evaluate privacy-conscious free analytics and obtain approval |
| 10 Contact email | OPEN | Owner provides/approves a public support and copyright contact |
| 11 Logo and design | PARTIAL | Assistant creates proposals; owner approves final logo and themes |
| 12 Brand name | Established | Exact Cineorder.Top text confirmed |
| 13 Business model | Established | Commercial intent confirmed; monetization method still open |
| 14 Marvel integration | OPEN | Owner decides merge versus separate link; provide Marvel source only if merging, plan cross-origin progress migration |
| 15 Catalogue/canon scope | PARTIAL | Owner approves universe, continuity, specials, editions and exclusions; research-backed classifications |
| 16 V2 source backup | PARTIAL | Owner supplies newer live source if existing archives are stale; verify immutable recovery copy |
| 17 Progress protection | PARTIAL | Historical local migration tests exist; validate live-origin migration before launch |
| 18 Staging environment | Established | Historical successful deployment; latest deployed version requires recheck |
| 19 Plugins | PARTIAL | GitHub works; verify Cloudflare/browser permissions as needed; additional connectors only if useful |
| 20 API rights and quotas | OPEN/BLOCKED | Check actual selected product, data and media terms, free limits and billing safeguards |
| 21 Final scope approval | OPEN | Owner approves release scope and acceptance criteria; final production approval separate |

Owner involvement: public contact email, recovery access and approved connections; Marvel decision/source if merged; latest V2 backup if newer; catalogue/canon and final release scope; design/logo approval; backend/OAuth approval and setup when selected; monetization decision later; real laptop/phone testing and explicit production signoff. Owner may offer commercially cleared authentic media sources but need not collect thousands of posters, icons or data manually. Assistant responsibilities: research and cite facts, original summaries, code, open-source icons/fonts with licenses, design proposals/original assets, diagrams, database and API architecture, tests, SEO/security, GitHub and authorized staging work. Never require paid plugins or request private secrets in chat. Prefer least privilege; do not use broad permissions simply because available.

## R4.7 — Commercial licensing and zero-cost constraints

No comprehensive $0 authentic poster/backdrop/episode-thumbnail provider is confirmed. Free access, a public link or a successful retrieval is not commercial reuse permission. Research Wikidata (CC0 structured data candidate), TVmaze (CC BY-SA candidate with attribution/share-alike implications), Wikimedia Commons (individual license checks), official studio references (facts, no automatic reproduction rights), permitted official trailer embeds, and original Cineorder editorial data. TMDB's free non-commercial access remains excluded from commercial integration absent appropriate permission at approved cost. IMDb/ratings/provider availability and other restricted data require specific permissions; no invented values, copied descriptions, unauthorized scraping or unapproved rehosting. Distinguish research citations from redistribution. Verify current terms and quotas before activation; R3's historical numbers are not a current guarantee. License register must include source URL, rights holder, license/version, checked date, allowed commercial use, redistribution/caching/attribution rules, field or asset, limitations and decision. If lawful coverage is incomplete, show honest missing fields and original decorative fallbacks; only owner may accept a release scope deferral. Keep $0 target, no billing activation or paid upgrade; domain renewal excluded. Monitor actual Workers and chosen backend quotas, define headroom and safe degradation. No free service is unlimited or guaranteed forever.

## R4.8 — Acceptance, change control and next checkpoint

All R3 section 7 acceptance criteria remain mandatory for agreed scope. Release gates: 1) data identity/parent/order integrity, original accurate source-linked content, explicit exclusions, uncertainty and region/edition labels; 2) lawful assets/data with license and attribution records; 3) local and approved cloud progress safety, migration and backup recovery; 4) accessible responsive UI and real-device tests; 5) search, runtime and release correctness; 6) SEO, security, privacy, support, monitoring, free quotas and operational rollback; 7) full regression, exact staging build/version and direct smoke-test evidence; 8) owner acceptance of any explicit deferrals and separate production authorization. No phase is complete just because code exists or an individual tool is connected.

Immediate next action after this R4 checkpoint: read-only correlate latest GitHub main with actual Cloudflare staging build, version, test results and HTTP/browser smoke checks (home, health, favicon, representative universe/title/episode/search/backup and unknown route; verify staging noindex and configuration). Then continue 12.14-F2.1-B through G. No new production actions. Keep milestone history and source ledger current; if access prevents verification, record the blocker and ask only for the necessary owner action. Avoid unbounded catalogue growth and increasingly nested substeps without acceptance gates.

Change log: R1 Dec 7 initial commercial/$0/immersive/detail vision and temporary HTML cap; R2 Dec 7 cap withdrawn; Dec 9 staging-only authorization; R3 Dec 11 consolidated original source audit, 21 preparation items, historical build and acceptance criteria; R4 Dec 11 incorporates latest verified 40-guide/328-entry/910-episode catalogue, F2.1-A audit, proposed 67/100 score, 14-phase roadmap, owner dependencies and next checkpoint. R4 documentation commit itself is not evidence of deployment. This update does not authorize a new feature, production change, billing or account connection.

New requirement/change template: ID | date | exact owner wording | approval state | priority | dependency | acceptance criteria | repository/test/staging evidence | production approval | next action. Preserve all prior decisions and record supersession explicitly.

---


## R4.9 — Staging verification checkpoint (2026-12-11)

**State: PARTIAL — build/deployment correlation and representative live content checks passed; billing and complete HTTP/browser validation remain open.** This checkpoint supersedes earlier R4 statements that the latest build and deployment were unverified. It does not close Step 12.14-F2.1 or authorize production.

### Pinned evidence

- GitHub main inspected: `b09397fcd5c8fa960d14958f14624711a8c5fe45` (R4 documentation checkpoint). Master file blob `f951bb12d004c08a377eb4e9bfc422fcc2b6078b`. Cloudflare Workers Builds trigger confirms GitHub repository akilatheekshana/cineorder-v3, branch main, root /, build command npm test && npm run build, deploy command npm run deploy; successful build `ec6cee99-e60a-4fc6-85e9-87fc01f18ac7`, stopped 2026-12-11 16:39:34.294 UTC.
- Build logs: 601 lines, API reports not truncated; Node 22.24.0, Bun 1.4.4, cf 1.0.0, Vite 8.0.0, Cloudflare Vite plugin 2.0.0. Full Node regression suite 90 tests, 90 passed, 0 failed/cancelled/skipped/todo, duration 2911.90538 ms. Build and deploy success. Bundle 731.36 kB / gzip 122.46 kB; Worker upload 714.22 KiB / gzip 121.08 KiB; startup 35 ms. These are build/runtime measurements, not real-user web performance. No new independent local test run; evidence is actual Cloudflare CI logs for the pinned commit.
- Cloudflare deployed version `daec16d4-e77d-4262-992d-5d06ac5cd064` (version number 32); deployment `cfe80c23-e387-4a5e-bd9a-bf3c23494679`, created 2026-12-11 16:39:31.82291 UTC; 100% traffic. Exact version ID appears in the build log. Previous F2.1-A commit ce121dd also passed 90/90 and deployed successfully (build d0521324-d87f-43b3-81aa-ea3eda55b907, version 3a7c0c7b-e2a2-4341-8ade-6a1d5cce2862). A historical F1 build failed before the subsequent fix; latest verified build passed.
- Actual Worker settings: cineorder-v3-staging, compatibility date 2026-12-09, usage_model standard (not proof of billing plan), workers.dev enabled, previews_enabled false, no custom domains returned for this service, script routes reported null, bindings empty, Logpush false, tail consumers empty. Source config also disables observability. No account changes made. Billing subscriptions GET returned HTTP 403, missing Billing Read/Write permission. Free subscription and current quota headroom cannot be certified; request only Billing Read or owner dashboard evidence if needed. No paid service activated; no production or DNS changes.
- Catalogue reporting correction: 40 total guide/destination records including the external Marvel destination; **39 local guides**, 328 watchable entries, 83 seasons. V2 had 27 local guides plus external Marvel. Local guide growth is 12/27 = 44.44%, not 48.1%; the earlier R4 local-count wording is superseded. 910 episode IDs and all source-audit counts unchanged.

### Representative live smoke tests

Fresh retrieval requested (maxAge 0) using Firecrawl against the public staging URL; content and reported HTTP status checked, no forms submitted or storage modified. Standard web retrieval could not access routes; local curl DNS resolution failed; alternate batch fetch timed out. These failures are tool/environment limitations, not proof of staging downtime.

| Route | Observed | Evidence |
|---|---|---|
| / | 200 | Development preview, 39 local universes, 328 entries, 83 seasons |
| /health | 200 | JSON status ok, environment staging |
| /guides/star-wars.html | 200 | Guide, 43 entries, release/chronology controls |
| /title/avatar-2 | 200 | Avatar: The Way of Water, source-labelled metadata |
| /episode/defenders-1-ep1 | 200 | Into the Ring, independent episode tracking control and source-labelled runtime |
| /search?q=A%20New%20Hope | 200 | One exact matching title |
| /data-vault | 200 | Export, merge/replace, recovery/reset descriptions; no data changed |
| /robots.txt | 200 | User-agent: * and Disallow: / |
| /missing-r4-checkpoint | 404 | Custom staging not-found page |
| /favicon.svg | Partial | Retriever reported SVG MIME type but cannot process SVG; actual status/body not independently captured |
| /favicon.ico | Partial | Retriever reported SVG MIME type, consistent with expected redirect; original status/Location not captured |

All seven retrieved HTML routes (including 404) report robots meta noindex,nofollow. Live raw X-Robots-Tag, CSP, Cache-Control, HEAD/405 and exact favicon redirect not independently captured; these are supported by source and passing worker regression tests, not direct HTTP evidence. No interactive browser, physical-device, accessibility or real user progress mutation tests were performed. No external episode source verification in this checkpoint. Firecrawl reported credit consumption for health; no paid website service or plan change made; connector quota/billing not independently audited.

### Next action and change control

The editorial Step 12.14-F2.1-B can proceed independently of billing read access and remaining live header/favicon checks; final staging gate G and production acceptance remain open. Owner can provide a screenshot of Workers Free subscription/usage (redact sensitive details) or authorize Billing Read only. Preserve all prior R4/R3 text and stable IDs. This documentation-only evidence update may trigger the existing automated staging build; the pinned verified build/version above predates the documentation commit, and does not certify a later deployment. No production, DNS, old repository, paid product or runtime changes authorized or performed.


---

## R4.10 — 12.14-F2.1-B Apple TV checkpoint

**PARTIAL — all 111 original unresolved Apple URLs attempted; 21 remain limited or directly unavailable.** 94 returned direct content (90 retrieved, 4 limited); 17 indexed but not directly retrieved. Scope 197 unique episodes. Retrieval does not certify all claims. Ledger observations include field limits; no measured HTTP statuses. One vendor corroboration URL added; original links retained for recovery. Added 13 explicit listing dates and 3 labelled runtimes; corrected two same-source Spy Racers S4 runtimes from 23 to 21; all eight S5 dates retained as 2021-08-13, corroborated by Mikros Animation. Sonic Prime BBFC durations preserved; Apple discrepancies logged. Lanterns regional dates not conflated; Peacemaker SG/US match. Jurassic title variants not overwritten. No copied synopsis, identity, numbering, parent, availability, schedule restriction or policy changes. Coverage: 555 summaries, 356 runtimes, 340 dates of 910 episodes. Active ledger 266, 182 retrieved, 84 unresolved across 253 episodes. Pending: 17 inaccessible indexed URLs, four content-limited pages, claim-level corroboration and regional discrepancies; C/D carry forward. CI/deployment must be verified after commit. No production/DNS/paid service changes.

Pinned input: `b819be311f7c12f744b3a84372de63517622c815`. Supplements R4.9; does not close B or supersede owner constraints. Next: C/D corroboration; verify CI for this change. No requirement removed.

---

## R4.11 — 12.14-F2.1-C official source checkpoint

B regression/deployment evidence: commit b5741b61bab2e95466c809f1efe8f10bcf6d9bf5, build 034de7ff-5bbc-44e5-87db-5d6a83428a8b, 91/91 tests passed after two historical count assertions were updated; staging version 6d35b896-9e26-4e05-82c2-99e884921333 at 100% traffic and three changed episode routes checked. This supersedes R4.10's pending-CI wording for B.

**PARTIAL — all 40 existing unresolved official URLs attempted; 35 retrieved, 2 limited, 3 indexed/direct-unavailable.** Scope 142 distinct episodes. 21 unresolved Apple references unchanged. 23 other non-Apple secondary/government sources remain outside this rights-holder batch. Added two original Clone Wars summaries and two Paramount+ US Knuckles runtimes (30,29); no date or identity changes. Added canonical Netflix final-batch announcement to seven existing Sonic Prime S3 IDs, retaining failed query URL for D. Disney+ Alien: Earth eight identities and premises corroborated. Prime Video Rings of Power S1–3 lists 24 durations consistent with existing; S3 US-facing dates retained, older pre-release snapshot and indexed UK difference logged; Monarch S1 alternate listing differs in dates and first runtime (51 vs 52); retain earlier region-labelled fields until same-region corroboration. Peacock three part dates/runtimes confirmed via alternate content despite geographic redirect; HBO Creature Commandos later finale Jan 9 supersedes initial Jan 16 announcement. Percy S3 indexed official schedule supports existing labels but direct extraction unavailable. No playback availability claim, copyrighted media or copied synopsis. Active ledger 267, 218 retrieved, 49 unresolved across 180 distinct episodes; coverage expected 557 summaries, 358 runtimes, 340 dates of 910. CI/staging verification pending commit. Production, DNS, old repositories and paid services untouched.

Pinned input: `b5741b61bab2e95466c809f1efe8f10bcf6d9bf5`. Next D: recover unresolved Apple and official references and review remaining secondary/government references; preserve all constraints. No requirement removed.

---

## R4.12 — 12.14-F2.1-D recovery checkpoint

C evidence: commit b907336e8e2ed1de8b44feb8c8012a00ed07bb8f, build a2071a1f-d761-422e-aa51-b3bd23bc6a50, 92/92 passed, version bd4958f7-7afa-4994-9136-d93d83717823 at 100% staging traffic; health and four changed pages independently checked. Supersedes C pending-CI wording.

**PARTIAL — 49/49 original unresolved active URLs attempted; 27 now retrieved; 22 still limited or unavailable.** Target scope 180 unique episodes. Three direct official corroboration sources added (Apple Monarch S1 launch, Lucasfilm Tales of the Underworld announcement, HBO August Lanterns schedule); TVmaze Monarch list additionally mapped to S1 ten episodes. Historical links retained; recovered alternatives explicitly linked in ledger, not claimed to repair unreachable original URLs. Five missing Apple US listing dates and runtimes added (Spy Racers S1E7, S2E1/E3/E4/E5). Three conflicting Spy Racers runtime candidates (TV Guide 23 min, TVmaze 24 min) remain audit-only under the existing D2 withholding restriction; existing Apple values retained. Two original Planet of the Apes summaries added. The Liberator's disputed broadcast date remains withheld; 60 min TV Guide slots and 407 min Peacemaker classification with extras are not programme content durations. Monarch US-facing date and 52m earlier listing retained versus 51m alternate; Apple's announced Friday schedule and TVmaze third episode Nov 22 distinguish planned/observed regional listings. Sonic Prime BBFC edition-specific durations retained. Percy S3 official announcement directly retrieved; final two runtimes and playback remain unverified; stale TVmaze direct snapshot distinguished from current indexed content. No IDs, chronology, progress schemas, approved restrictions or release dates already populated changed. Coverage expected: 559 summaries, 363 runtimes, 345 dates of 910. Ledger: 270 active, 248 retrieved, 22 unresolved across 94 episodes. All remaining gaps explicitly recorded; inaccessible does not mean permanently dead. First CI run 92/93 exposed the existing D2 runtime-withholding assertion; contested fields reverted rather than weakening the restriction. Follow-up CI/staging verification pending. No production, DNS, old repository or paid service changes.

Pinned input: `b907336e8e2ed1de8b44feb8c8012a00ed07bb8f`. Next E: final catalogue correction and explicit open-field review. Remaining evidence gaps carry forward. No requirement removed.

---

## R4.13 — Step 12.14-F2.1-E final catalogue correction pass

**Catalogue correction committed; final regression and staging verification pending.** Input catalogue: `d5bd5002c985ab39afa9a47c5da7ec5388526278`; catalogue commit: `c02d848a7759ebbf1f47aaafca699f23fc18de07`. Scope: all 910 episode records, 83 sequential season groups, 283 active source URLs. Exact source URL-to-episode-ID mapping comparison reports zero mismatches. All 910 IDs and sequence positions are preserved. Every populated runtime/date retains a source label and mapped source reference.

Corrections: added five Peacemaker S1 runtimes (E3 39m, E4 47m, E5 42m, E7 39m from TV Guide US, E8 39m from Apple TV US); added Fast & Furious: Spy Racers S3 E4 date (26 Dec 2020); withheld unsupported Planet of the Apes animated S7 E1 runtime because the only exact-duration IAD entry remains unrecovered. Percy Jackson S2 and S3 E1–E6 dates are labelled reported US airdates; S3 E7–E8 remain announced schedule dates with availability and runtimes unverified. Peacemaker S1 dates are labelled US release dates from TV Guide, corroborated by HBO Max schedule.

Regional/edition discrepancies remain explicit: Monarch S1 Prime Video US-facing dates/runtimes versus Apple TV/TVDB; Sonic Prime BBFC versus Apple/TVDB; Spy Racers Apple/TV Guide versus TVmaze; Peacemaker E7 Apple regional 37/39m and E8 Apple US 39m versus TV Guide 45m. The three D2 runtime-withholding restrictions remain unchanged. The Liberator date remains withheld. Raw HTTP statuses are not measured; 22 source URLs remain limited or directly unavailable across 94 mapped episodes. No production, DNS, old repository, progress schema or paid-service changes.

Coverage after correction: 559 summaries, 367 runtimes, 346 dates. The first build passed 97/97 tests and deployed to staging; duplicate test declarations and the final schedule-label assertion are being cleaned up for the final run.

---

## R4.13.1 — E verification correction

Continuation verification: cleanup build c9c111e531df3c2c8bcbb47380d110fe863ce6b4 failed (85 passed, two test-file syntax failures); restored both complete previously passing files and removed duplicate whole test declarations. Both Percy finale labels retain availability not verified. Exact recheck of the 13 E additions: eight relevant directly opened snapshots; five exact indexed matches whose direct opening failed. These five are indexed_direct_unavailable, not retrieved. Revised active ledger: {"retrieved":256,"limited_content":9,"indexed_direct_unavailable":17,"requested_no_result":1}, 27 unresolved URLs across 100 episodes. The Spy Racers TV Guide S3 snapshot supports dates/titles, not individual durations; retain indexed Apple/TVmaze comparison. Corrected the Peacemaker E3/E4/E5/E7/E8 audit ID list and Percy E7/E8 observation mapping. No runtime/date values or identity changes in this continuation. Full regression/build verification pending.

---

## R4.13.2 — E tested deployment evidence

**DONE-STAGING (CI and deployment evidence); PARTIAL (independent live-route verification).** Code/audit revision `c81769c7ae3eb7abe9c0f9dd8eacc44681b39e74`; Cloudflare build `d85ef306-f37f-4acf-8aa2-fde3fd0004cc`, stopped successfully at 2026-12-11T18:26:11.353Z. 95/95 distinct tests passed (0 failed/skipped/cancelled). The earlier 97 count included two duplicate test declarations; the failed cleanup build is retained as historical evidence. Worker version `315b0459-6211-4459-817a-91d306208add`, deployment `41afa70b-aafb-4061-89a8-8b72e197a5db`, 100% staging traffic, 123.90 KiB gzip, 56 ms startup. All 910 episode identities and 283 active source mappings remain intact; 559 summaries, 367 runtimes, 346 dates; 256 retrieved, 9 limited, 17 indexed-direct-unavailable, 1 no usable result; 27 unresolved URLs across 100 episodes. All historical appendices preserved. Cloudflare configuration, package manifest, catalogue, watch orders and progress source unchanged from D. Public GET checks for health, Peacemaker E3/E8, Return to the Planet of the Apes E1, Percy S3 E8 and Spy Racers S3 E4 failed to return usable content through web/TinyFish; local health curl failed DNS resolution. No site outage or HTTP status inferred. This is not independent verification of every summary or of playback/rights. No paid services, production, DNS or old repository changes. Next: F complete final regression gate, followed by G independent live staging validation; unresolved evidence and commercial licensing blockers carry forward. This record documents the verified code revision; a later documentation-only commit may trigger an identical staging build.

---

## R4.14 — Step 12.14-F2.1-F final regression gate

**DONE-STAGING for deterministic regression and structural integrity; G live validation remains OPEN.** Pinned GitHub revision `2fc09dd43dc10a872cff68b6b9cae6117f339061`. Independently retrieved Cloudflare build `7a48e466-5e70-4480-a43b-7bf8efadacf3` and complete logs: 95 distinct tests passed, zero failed/skipped/cancelled, 3251.396299 ms; build and deploy succeeded at 2026-12-11T18:30:40.719Z. Deployment list confirms deployment `80c971bd-463e-495f-b84b-cda8427e364b`, version `daf441d2-a137-4c75-8996-a704e36f57a5`, 100% staging traffic at inspection; upload 123.90 KiB gzip, startup 28 ms. This was the automatic fresh run after the E evidence commit, not a newly triggered manual run.

CI covers exact 910 episode IDs and 83 numbered parent groups, exact source-to-ID sets, labelled populated facts, D2 and other uncertainty restrictions, 39 studio routes, inherited title IDs, V1/V2 fixtures, local progress/recovery, simulated storage errors and cross-tab interactions, search and staging security. Direct comparison with `b907336e8e2ed1de8b44feb8c8012a00ed07bb8f`: all eight imported episode identity-bearing modules unchanged by blob SHA; all 14 identity override records unchanged and contain only name/source/scheduleSource; editorial.js changes only import and fact merge/removals. Base catalogue blob unchanged. Independent ledger recount: 287 unique rows, 283 active, 4 retired, 910 distinct active mapped episode IDs, zero active row count mismatches; active status 256 retrieved, 9 limited, 17 indexed-direct-unavailable, 1 no result; 27 unresolved URLs across 100 episodes. All HTTP status fields null. Coverage remains 559 summaries, 367 runtimes, 346 dates per tested catalogue. No new metadata claims or runtime changes. Existing limitations include unresolved source evidence, factual completeness, rights, free-plan billing confirmation, independent live HTTP and real browser/device tests. No production, DNS, old repository, paid feature or user data changes. Next: G independent public staging checks and browser smoke tests. This documentation-only checkpoint may trigger another automatic staging build; above evidence is pinned to the tested revision, not a claim about a subsequent deployment.

---

## R4.15 — Step 12.14-F2.1-G staging validation checkpoint

**PARTIAL / BLOCKED for independent live HTTP and real browser verification.** Latest tested revision `6157024b498285342a00aab24a05af0b78d59841` (F documentation only), Cloudflare build `097c8030-3c8a-4d45-b7d8-727356b419a7`, successful completion 2026-12-11T18:40:57.173Z. Logs confirm 95/95 tests passed, zero failed/skipped/cancelled, 2944.473413 ms, 123.90 KiB gzip upload, 42 ms startup. Deployment `df894947-afbe-4bb3-a44c-1e19e9315cdd`, version `3f12c654-36a3-4fce-9e3c-b82e0c8b7718` at 100% staging traffic at inspection. Cloudflare read-only account and Worker settings confirm account subdomain cineorder-top, workers.dev enabled, version previews disabled, no bindings. Source configuration and worker tests confirm expected read-only methods, noindex/no-store/CSP, robots, favicon and custom 404 behavior, but these are not live HTTP measurements.

Independent local curl /health failed DNS resolution. Web retrieval for /health, /, /episode/dc-extended-universe-peace1-ep3, /robots.txt, /search?q=A%20New%20Hope and /data-vault reported inaccessible; no HTTP status, response body or headers obtained. Do not infer outage or verified reachability. No metered browser automation or billing-dependent service invoked. A separate downloadable Windows PowerShell smoke-check script was prepared for the owner to run on their own connection, covering 18 GET/HEAD status/header/body-marker cases; script not executed against staging here, and it does not test interactive browser behavior. Next: owner provides HTTP smoke report or another permitted independent live connection; then browser/device interactions, accessibility and progress checks in isolated test storage. Do not close G on the basis of CI alone. Source completeness, commercial rights and free-tier billing confirmation remain open. No production, DNS, old repository, paid service, catalogue, or user data changes. Documentation-only update may trigger staging build; evidence is pinned to the preceding tested revision.

---

## R4.15.1 — G owner-side HTTP smoke evidence

**PARTIAL — intermittent HTTP success; connectivity diagnosis pending.** Owner-supplied PowerShell report `Cineorder-V3-Staging-Results.txt`, started 2026-12-11T18:50:05.3086467Z, confirms 1 PASS, 0 FAIL, 17 BLOCKED across 18 GET/HEAD cases at the staging workers.dev origin. The Peacemaker S1 E8 episode route returned HTTP 200 and passed the checker assertions for X-Robots-Tag, Cache-Control, CSP frame-ancestors, Content-Type and expected episode-watch marker. All other cases returned curl exit 28 (timeout), including health, homepage, assets and HEAD. The original script used 5-second connect and 12-second overall timeouts; the report does not identify DNS/TCP/TLS/server phase or establish the deployed version for each request. This is owner-side observed evidence, not an independently repeated browser test. No outage, code defect or specific network cause inferred. Zero FAIL excludes blocked tests; it does not mean 18/18 passed. Next: open /health in the owner's normal browser and report exact result; compare browser versus curl connectivity before repeating the route matrix with improved diagnostics. Real browser interaction, source coverage, rights and free-plan billing confirmation remain open. Only this documentation checkpoint is changed; no runtime, production, DNS, old repository, paid services or user progress changes. Documentation push may trigger existing automatic staging build.

---

## R4.16 — Owner-directed continuation and catalogue coverage dashboard

Owner instruction: “not again this boring way. after finalized i will help to with ss. untill please complete steps as before you did”. Manual owner screenshot and real-device acceptance checks are deferred to final QA; G remains PARTIAL, not certified. Owner Brave screenshot confirms /health returned {"status":"ok","environment":"staging"} after prior curl timeouts. It does not establish raw headers, exact Worker version, or all routes. Do not repeatedly request screenshots during implementation. Proceed with independent approved roadmap work; all rights, billing, factual evidence and production gates remain.

Phase 03 / Step 12.15A: read-only /catalogue-coverage dashboard with per-universe and per-title drilldowns, per-episode field-presence markers, source reference counts, explicit missing fields, schedule-vs-verification caveats, external Marvel excluded and no invented runtime totals. Linked from universe directory and guide pages. Uses existing catalogue, editorial data and shared shell; no changes to metadata, stable IDs, progress schema, DNS, production, paid services or external repository. Three new deterministic tests cover totals, every guide/title drilldown, representative episode links, invalid parent, external destination, read-only methods and staging noindex. Code and tests prepared on isolated development branch; full staging CI and deployment confirmation pending. Next: verify build and continue source/field completeness and commercial rights register. Preserve all historical evidence and pending QA.

---

## R4.17 — Phase 03 / Step 12.15B.1 Clone Wars metadata enrichment

12.15A verified: Cloudflare build `764f0acd-3fe5-4bde-a842-cf4748978299` on `fe4e879072fa12e8d326296c399fad6e551bd7c1` completed successfully 2026-12-11T19:00:34.214Z; logs confirm 98/98 tests, 0 failed/skipped/cancelled, staging deployment version `407b9bf4-c610-4677-8a07-7cf50bcfbc7c`, 125.21 KiB gzip, 46 ms startup. No independent live-browser acceptance; owner deferral remains.

B1 implementation: 66 existing Clone Wars S1–3 records reviewed against three directly retrieved TV Guide episode listings and TVmaze episode list. 57 brief original editorial overviews, 60 missing individually listed runtimes and 63 dates agreed between the two listings added; 180 populated fields. Dates for S2 E4 (Oct 17 vs Oct 16 2009), S2 E15 (Mar 5 vs Mar 19 2010), and S3 E18 (Feb 11 vs Feb 18 2011) withheld. S1 E1–6 Apple TV US runtime values remain unchanged despite shorter TV Guide listings; new runtimes labelled edition not established. No broadcast-slot runtimes or source ratings imported. No new titles, altered IDs, episode numbering, chronology, legacy data or progress schema changes. No media imported or commercial licence inferred. Active source ledger increases from 283 to 287, 260 retrieved, 27 unresolved across the same 100 episodes; historical E snapshot retained. Expected coverage 616/910 summaries, 427/910 runtimes, 409/910 dates. Two additive regression tests and current-count assertions updated; full CI pending. Raw HTTP statuses not measured. Further independent fact review and commercial rights remain open. Next: verify B1 build; B2 additional missing fields, then 12.15C descriptions, 12.15D canon/continuity, 12.15E final catalogue audit (proposed decomposition approved for continuation, not permission to fabricate facts or deploy production). No screenshots requested before final QA. No paid service activation, DNS, old repository or production changes.

---

## R4.18 — Phase 03 / Step 12.15B.2 Clone Wars S4–7 metadata

B1 build verification: commit `a085c16dd80fd17ba339c8f12d4880abf9aac660`, Cloudflare build `df0b3bee-2789-400a-9761-b6a84678db7b`, completed 2026-12-11T19:06:31.001Z; 100/100 tests passed, zero failed/skipped/cancelled, staging deployment version `02190dbe-e609-4853-849c-2f684a38a7f3`, 128.10 KiB gzip, 32 ms startup. No independent browser acceptance.

B2: 67 existing numbered episodes of seasons 4–7 reviewed from directly opened TV Guide seasonal listings and TVmaze episode-list date comparison. Added 67 short original editorial overviews, 67 individual listed runtimes (edition not established) and 65 mutually matching reported dates, 199 populated fields. S5 E9 (2012-11-24 vs 2012-11-23) and E10 (2012-12-01 vs 2012-11-25) date conflicts withheld; earlier B1 three withheld dates preserved. All 133 Clone Wars numbered episodes should now have summaries and runtimes; 128 should have dates. Expected catalogue coverage 683/910 summaries, 494/910 runtimes, 474/910 dates. Four new TV Guide sources, expanded existing TVmaze list mapping from 66 to 133 episodes, total 291 active sources, 264 retrieved and 27 unresolved across same 100 episodes. No raw HTTP status, verified release availability or licensing claim. Specials not imported, stable IDs and official Clone Wars chronology unchanged. Source ledger, regression expectations and two new tests updated; CI/deployment pending. No production, DNS, old repository, paid services or progress schema changes. Next B3: verify build, then prioritize other Star Wars and Defenders missing metadata. Manual screenshot/device acceptance remains deferred. Phase 03 remains open.

---

## R4.19 — Phase 03 / Step 12.15B.3 Daredevil metadata and B2 regression repair

B2 CI failure retained as evidence: commit `b3e875bc493dc33c8f00725cc8713c5490c96281`, build `81a940a1-677b-4f8f-a28c-0069eca0e7d4`, stopped 2026-12-11T19:11:14.879Z, 101/102 tests passed. A historical test expected Clone Wars S7 E12 runtime to remain absent. Reopened TV Guide S7 and TVmaze episode list: finale individually listed as 23 minutes and dated 2020-05-04. Repaired the obsolete fixture to require the source-labelled runtime and retain a genuine unknown-runtime check using Planet of the Apes animated S7 E1 (runtime deliberately withheld). B2-specific tests now test B2 scope rather than an obsolete global coverage snapshot; global exact totals remain tested. Last verified deployment remains B1 until new build succeeds.

B3: 39 original Netflix Daredevil episodes (parents defenders-1, defenders-3, defenders-11) reviewed from three TV Guide season pages, TVmaze episode guide and TheTVDB S1 listing, all directly retrieved public snapshots. Added 13 original short S1 summaries, 31 missing individually listed runtimes, 25 missing release dates, 69 fields total. All 39 have populated summaries/runtimes/dates after this batch. Previously selected Apple/Disney runtimes and dates preserved, including S1 E1–6 and S2/S3 E1 runtimes. TVmaze S1 uniform 60-minute values not used as individual runtime; TheTVDB S1 E9–13 one-minute differences labelled, S2 E10/E13 TVmaze discrepancies labelled; editions not established. Five new active source URLs and exact mappings, 296 active / 269 retrieved / 27 unresolved across same 100 episodes. Expected totals: 696 summaries, 525 runtimes, 499 dates of 910. All prior source evidence and withholding rules retained. Two new tests, exact global coverage and ledger counts updated. CI/deploy not yet verified. No new API integration, imported media, licence claim, raw HTTP status or availability verification. Shared page checked date remains historical; source-specific review dates are recorded in ledger. No changes to title/episode IDs, chronology, storage, production, DNS, paid services or old repository. Owner manual acceptance deferred. Next: verify repair+B3 staging build, then continue missing facts for other Star Wars and Defenders seasons; Phase 03 remains open.

---

## R4.20 — Phase 03 / Step 12.15B.4 remaining original Netflix Defenders seasons

B3 and B2 repair verified: commit `6fa5032c28302b0918880dca6ec0dc3b700a9ab6`, build `bcc968ba-fa92-48d5-9efa-37a6caad5b9e`, completed 2026-12-11T19:15:25.375Z, 104/104 tests, zero failed/skipped/cancelled, version `9f9e5cd2-9b55-4840-82f3-45784c927e1c`, 131.68 KiB gzip, 54 ms startup. No independent browser acceptance.

B4 reviewed the remaining ten original Netflix Defenders seasons (122 episodes), using directly opened TVmaze guides for Jessica Jones, Luke Cage, Iron Fist, The Defenders and The Punisher. TV Guide direct access restricted, so no dual-source confirmation claimed. Added 113 missing reported dates and 81 missing individually listed durations (194 fields), with explicit TVmaze and edition-not-established labels; 27 missing runtimes withheld because TVmaze listed 60-minute values potentially reflecting placeholders. No change to existing summaries, identity, dates or populated runtimes. Across 13 original Netflix seasons, 161 episodes now have all summaries and reported dates and 134 runtimes. Minor existing title variants (e.g. shortened Jessica Jones S2 E9/Punisher S2 E10) retained for later identity/title audit; no new episodes or reordering. Five new exact source mappings, 301 active URLs, 274 retrieved, 27 unresolved across same 100 episodes. Expected total 696 summaries, 606 runtimes, 612 dates of 910; two new tests. Source-specific evidence and restrictions preserved. No raw HTTP status, playback, API integration or licence claim. No imported synopsis or artwork. CI and deployment pending. Commercial source review and all deferred browser checks remain open. No production, DNS, old repository, paid service or storage changes. Next: verify B4 build and prioritize missing Star Wars fields; continue Phase 03.

---

## R4.21 — Phase 03 / Step 12.15B.5 Rebels and Resistance dates; B4 regression repair

B4 build `2156422b-631c-48e7-851a-6a36dbc168ca` for `036a32a24d37445022d30778817d808586f0cd1c` stopped 2026-12-11T19:20:12.575Z, failed with 105/106 tests passing. Historical Defenders test expected Luke Cage S2 E1 runtime absent; B4 added 56 minutes. Test now requires 56 and TVmaze label, and preserves missing-runtime safeguard on S2 E3. All backup/merge assertions retained. B3 remains last verified successful deployment until new CI passes.

B5: 114 existing Rebels and Resistance episode records across six seasons manually title-matched to directly opened TVmaze episode guides (two new source URLs). Added 106 source-specific reported air dates: Rebels 66/74, Resistance 40/40. Combined-story dates explicitly labelled as shared; no duration split, summaries or runtime additions. Withheld Rebels S1 E1–2 (TVmaze combined special 2014-09-29 versus Wikipedia episode list Disney Channel premiere 2014-10-03) and S4 E1–6 (TVmaze Oct 15/22/29 versus comparison Oct 16/23/30 2017); date discrepancies preserved in ledger, not treated as proven errors. Source dates are not necessarily earliest release, no availability claim or raw HTTP status. No episode ID, title, ordering, existing populated fact or progress schema changes. Expected totals 696 summaries, 606 runtimes, 718 dates of 910. Active sources 303, retrieved 276, unresolved 27 (same 100 episodes). Two new tests preserve exact numbering, dates and unknown durations; B4 historical test corrected. CI/deploy pending. No commercial reuse approval, API integration, imported media, production, DNS, old repo or paid service changes. Next: verify B5 repair, then continue missing metadata prioritizing distinct individual runtimes, original summaries and other Star Wars series. Manual screenshot/device QA deferred per owner. Phase 03 remains open.

---

## R4.22 — Phase 03 / Step 12.15B.6 selected Star Wars facts

B5 build verified: commit `e0f85de45d1a479efe2479014f8de717ff5b8aeb`, build `0eecc7e4-18d4-4eac-b3bf-92f26cf27ae2`, stopped 2026-12-11T19:25:19.620Z, 108/108 tests passed, zero failed/skipped/cancelled, staging deployment version `0082f7c3-05ee-43dc-a90f-cac72e5f9e09`, 134.09 KiB gzip, 40 ms startup. B4 regression repair confirmed. No independent live browser acceptance.

B6: directly retrieved TVmaze episode guides for The Mandalorian, Andor and The Bad Batch, manually reviewed existing 95 numbered episode records across eight seasons; updated 77 episodes with 28 short original editorial overviews, 69 individual listed runtimes and 36 missing reported dates (133 fields). Existing Apple/other source-specific durations and dates preserved even where values differ. Eight repeated Bad Batch S2 30-minute durations withheld (E1–6, E12, E14) as potential placeholders; other individually varying durations labelled TVmaze, edition not established. Andor S2 E9 60-minute duration is an individual variable listing; attempted Apple TV US comparison was inaccessible, no corroboration claimed. No further summaries for Bad Batch S2–3 in this batch. Expected totals 724/910 summaries, 675/910 runtimes, 754/910 dates; three new active source references, 306 active, 279 retrieved, 27 unresolved across same 100 episodes. All existing title/episode IDs, numbering, order, source-specific labels and progress storage preserved. Two new tests plus exact global coverage/ledger expectations; CI pending. No raw HTTP status, playback availability, commercial reuse approval, API integration or imported media. No production, DNS, old repository or paid service activation. Next: verify B6 build, then close remaining metadata gaps in other existing series and audit title descriptions. Manual browser acceptance remains deferred; commercial licensing and Phase 03 remain open.

---

## R4.23 — Phase 03 / Step 12.15B.7 Bad Batch coverage and additive-merge safeguards

B6 CI on `45f4f730fddfe495ba7cdf85f6d06c7b5397c520`, build `b1821d4c-b984-41f9-b554-d6a2195d4927`, stopped 2026-12-11T19:31:26.563Z, failed 109/110 tests because a historical fixture still expected Andor S2 E12 runtime absent. Updated fixture to verify the newly selected 50-minute TVmaze duration and retain explicit unknown-runtime checks on Planet of the Apes animated E1. Last verified staging build remains B5 until new CI passes.

B7: 31 existing Bad Batch S2–3 episodes reviewed; 26 updated with 24 original short editorial summaries and eight previously withheld S2 runtimes. Official Disney+ episode listing, StarWars.com S2 recap and four S3 individual episode guides opened; TV Guide and TheTVDB S2 individually listed durations compared. Five of eight duration pairs agree; E1 23/22, E2 27/25 and E3 29/28 differ; TV Guide values selected and discrepancies explicitly labelled. Apple TV E1/E14 direct opens inaccessible; no Apple corroboration claimed. Existing B6 duration values retained, including S2 E13 29 minutes (other listings differ). No dates changed. All 47 existing Bad Batch episodes now expected to have summaries, runtimes and dates. Overall expected coverage 748 summaries, 683 runtimes, 754 dates of 910. Seven new source URLs, 313 active / 286 retrieved / 27 unresolved across the same 100 episodes. Existing Disney+ mapping unchanged. No raw HTTP status, commercial reuse or playback claim. No imported media.

Engineering: replace shallow cross-batch spread with sequential fillMissingEpisodeFacts; earlier selected fields and accumulated source URLs survive overlapping enrichment. Historical B6 withholding test checks original B6 input rather than asserting a permanently missing runtime after later supported evidence is available. Two new tests verify all Bad Batch fields and additive merge behavior. Existing exact identity, source mappings and global counts tests retained. Full 112-test CI and deployment pending. No production, DNS, old repository, paid services or progress storage changes. Next: verify B7 and complete priority remaining episode gaps; continue title-description and continuity audits. Manual QA deferred per owner. Phase 03 open.

---

## R4.24 — Phase 03 / Step 12.15B.8 Resistance metadata

B7 verified: commit `26146f469664a6121855b73eaedc2d1799832bbf`, build `ae9b66fb-9b33-4339-adaf-6117b1b523f5`, logs confirm 112/112 tests passed, zero failed/cancelled/skipped and successful staging deployment version `6082ed6e-d6cb-4b11-85c5-e07cc6fbb950`, 136.86 KiB gzip, 42 ms Worker startup. No independent browser acceptance.

B8: inspected all 40 existing Resistance records; 39 updated, adding 34 brief original editorial overviews and 38 individually listed durations. Season 1 E3–21: TV Guide single-story listings, 22 minutes each; combined 45-minute premiere not split. Season 2: TheTVDB Disney+ order individually lists all 19 episodes at 25–27 minutes; TV Guide alternative 22-minute durations E1–17 and combined 43-minute finale explicitly distinguished. Separate finale parts 26 and 27 minutes supported by TheTVDB; official StarWars.com individual finale guides support summaries. All 40 summaries and dates, 38 runtimes expected. S1 premiere E1–2 durations withheld: split Apple TV listing indexed but directly inaccessible, as was TheTVDB S1 alternate listing; Disney+ direct page restricted. TV Guide dates for Triple Dark and Fuel for the Fire conflict with previously selected TVmaze-labelled dates; no dates changed; discrepancies noted. Five new active retrieved references, 318 active / 291 retrieved / 27 unresolved across the existing 100 episodes. Additional comparison-only access failures documented separately, not counted as active catalogue sources. Expected coverage 782 summaries, 721 runtimes, 754 dates of 910. Sequential additive merge retained; historical B5 runtime assertions scoped to original data while unknown combined premiere and Rebels durations remain tested. Two new tests, 114 total expected; CI and deployment pending. No raw HTTP status, playback, commercial licensing claim or imported media. No changes to episode/title IDs, chronology, progress schema, DNS, production, old repo or paid services. Next: verify B8, prioritize Rebels and remaining metadata, then title-description audit. Manual QA deferred. Phase 03 remains open.

---

## R4.25 — Phase 03 / Step 12.15B.9 Rebels metadata

B8 build verified: commit `3cf72cc41aa07a630c56ebdec8b44a6576610d36`, build `a3913045-4fff-46dd-8c06-8a978a89ec48`, completed 2026-12-11T19:40:27.081Z; 114/114 tests, zero failed/skipped/cancelled, staging deployment version `91f2120e-9767-47e2-8c95-4d4977f30dde`, 138.14 KiB gzip, 52 ms startup. No independent live browser acceptance.

B9: all 74 existing Rebels records reviewed; 72 updated with 59 short original editorial summaries, 72 source-specific durations and six Disney XD reported broadcast dates (137 new fields). Direct TV Guide and TheTVDB aired-order season listings inspected, plus existing TVmaze guide. TheTVDB individually listed durations selected where title and part align, TV Guide separate S2/S3 premieres and 47-minute combined S4 finale selected; discrepancies labelled (S4 finale TheTVDB two 25-minute parts vs TV Guide 47 and TVmaze 60-minute slot). S1 combined premiere (TV Guide 42 minutes, TVmaze 60-minute slot) not split. Two S1 premiere dates and durations and one part-two summary withheld pending split-specific evidence; alternate TheTVDB and Disney+ regional direct pages inaccessible. Six S4 reported Disney XD dates selected from agreement between TV Guide and TheTVDB (October 16, 23, 30 2017), with TVmaze earlier dates retained in ledger and explicitly distinguished; no earliest-release claim. All previously selected fields and stable IDs retained. No new titles, episode numbering or chronology changes. Expected Rebels coverage 73/74 summaries, 72/74 runtimes, 72/74 dates. Overall expected 841 summaries, 793 runtimes, 760 dates of 910. Eight new active retrieved source references; 326 active, 299 retrieved, 27 unresolved across existing 100 episodes. Two new tests; historical B5 tests scoped to original evidence and actual outstanding unknowns; exact global counts and source mappings updated. CI/deploy pending. No raw HTTP status, playback, commercial reuse approval, API integration or media import. No production, DNS, paid services, old repository or progress changes. Next: verify B9; audit remaining episode gaps and complete movie/season description and continuity review. Manual browser QA deferred, Phase 03 remains open.

---

## R4.26 — Phase 03 / Step 12.15B.10 Jurassic metadata and exact remaining gaps

B9 verified: commit `8c8757a26dcc4177fba60ab7b4b515ed422294a0`, build `7a1d82c2-5003-4fda-ab66-9abce67c3b92`, completed 2026-12-11T19:44:54.223Z; 116/116 tests passed, zero failed/skipped/cancelled, staging deployment version `69dc7112-332d-4b6d-b137-08c644dab5d2`, 140.33 KiB gzip, 61 ms startup. No independent browser acceptance.

B10: audited all 910 existing episode records. Before update, 69 summaries, 117 runtimes and 150 dates absent (336 fields). Reviewed 88 Jurassic episodes; 73 updated with 29 short original Chaos Theory summaries, 27 Camp Cretaceous rounded individually listed durations and 70 missing dates. Camp dates matched between directly opened TVmaze and TheTVDB seasonal listings; Chaos dates sourced from TVmaze individual guide. TheTVDB repeated 24-minute listings explicitly identified as rounded source-specific values, not playback measurement; prior BBFC measurements and other populated fields unchanged. No special added, no title or identity renumbering. All 88 existing Jurassic episode records now expected to have summary/runtime/date. Overall expected coverage 870 summaries, 820 runtimes, 830 dates of 910. Seven newly retrieved active URLs, 333 active / 306 retrieved / 27 unresolved across existing 100 episodes. No raw HTTP status or commercial licensing approval, no API integration or imported media.

Exact remaining-field snapshot `docs/PHASE03-EPISODE-GAPS-B10.json`: 40 summary, 90 runtime, 80 date gaps = 210 fields across 32 parent seasons. Reconstructed from existing source modules and sequential additive merges; new regression independently compares snapshot with live catalogue objects. Snapshot represents B10 only; later batches may reduce counts. Coverage is presence, not factual assurance or commercial rights. Historical Jurassic missing-date test retained on original batch; new selected date and label checked. Two new tests, 118 expected total. Full CI and deployment pending. Next: verify B10; prioritize remaining gaps with reliable evidence (no invented values, no treating scheduled future episodes as released), then description and continuity reviews. No production, DNS, old repo, paid services or progress storage changes; owner manual QA deferred. Phase 03 remains open.

---

## R4.27 — Phase 03 / Step 12.15B.11 selected remaining metadata

B10 verified: commit `ddba84d44e997c8bd831aa8c91434975cce9209d`, build `93fded30-6e4a-413f-af72-57566026247c`, completed 2026-12-11T19:53:20.411Z; 118/118 tests passed, zero failed/skipped/cancelled, staging deployment version `9f893ce1-7401-47e7-bdc6-fb096648dfa8`, 141.64 KiB gzip, 66 ms startup. No independent browser acceptance.

B11: 86 existing episode records updated with 10 short original editorial summaries, 36 individual listing runtimes and 52 reported dates (98 previously absent fields). Four directly opened TheTVDB seasonal listings support all 27 remaining original Netflix Defenders runtime gaps; Luke Cage S2 E3 60 minutes independently matches TVmaze, rather than assuming all 60-minute entries are actual durations. Existing values retained, including Apple-labelled selections. Nine directly opened TVmaze show episode guides support selected Ahsoka, Boba Fett, Skeleton Crew, Acolyte, Pacific Rim, Skull Island, Creature Commandos, Dune: Prophecy and Alien: Earth facts. Alien: Earth E7–8 durations withheld because TVmaze values appear to reflect broadcast slots rather than content durations; dates added only. Original short descriptions are presence improvements, not a complete editorial quality review. No schedule/availability claims, raw HTTP status, commercial reuse approval, media import or API integration. Thirteen new active retrieved source references; 346 active, 319 retrieved, 27 unresolved across existing 100 episodes. Expected coverage 880 summaries, 856 runtimes, 882 dates of 910. Exact post-B11 gap inventory `docs/PHASE03-EPISODE-GAPS-B11.json`: 30 summaries, 54 runtimes, 28 dates missing = 112 fields across 19 parent seasons. Historical B10 snapshot preserved; regression reconstructs its original gaps by including B11 additions. Updated historical Defenders assertions to distinguish old placeholder withholding from new evidence. Two new tests; 120 expected total, full CI/deploy pending. No changes to stable IDs, chronology, storage, DNS, production, old repository or paid services. Next: verify B11, review remaining accessible evidence and unresolved exceptions, then title-description and continuity review. Phase 03 remains open; manual QA deferred.

---

## R4.28 — Phase 03 / Step 12.15B.12 selected historical metadata

B11 verified: commit `63868031b1f0162a70a72d291033f07ae431aff0`, build `20c7f15e-d52a-4910-aae2-172c062b2830`, completed 2026-12-11T20:07:31.700Z; 120/120 tests passed, zero failed/skipped/cancelled, staging deployment version `2c26c95e-ba3c-4ad6-8712-50ddd91f3414`, 142.99 KiB gzip, 140 ms startup. No independent browser acceptance.

B12: updated 36 existing records with 18 short original overviews, 10 title-matched individual runtimes and 10 reported dates (38 fields). Spy Racers TVmaze guide directly reopened: eight summaries and nine missing dates added; uniform 24-minute durations not used to resolve previously conflicting runtimes. Peacemaker S1 five and Planet of the Apes (1974) five missing summaries added using TheTVDB directly opened aired-order listings. 1974 TV Guide 60-minute broadcast slots not imported, disputed The Liberator date left blank. 1975 Return to the Planet of the Apes: TV Guide individual 24-minute durations added for ten title-matched records; previously disputed premiere and two 30-minute entries withheld. Only Tunnel of Fear date selected from agreement with epguides; other historical dates remain unresolved; DVD sequence and all stable IDs preserved. TheTVDB season-specific pages and certain alternate listings could not be directly opened. Public factual citations only; epguides comparison not a license to reproduce its guide. No raw HTTP status, playback or commercial reuse approval, API integration or media import. Three new retrieved active URLs, 349 active / 322 retrieved / 27 unresolved across existing 100 episodes. Existing Spy Racers TVmaze mapping expanded (3 to 19), historical recovery assertion scoped to original mapping; exact current mappings still tested. Expected coverage 898 summaries, 866 runtimes, 892 dates of 910. Gap snapshot `docs/PHASE03-EPISODE-GAPS-B12.json`: 74 fields across 17 parent seasons (12 summaries, 44 runtimes, 18 dates). Historical snapshots preserved; new exact inventory test added. 122 tests expected, CI/deployment pending. No production, DNS, old repository, paid service or progress changes. Next: resolve remaining accessible evidence, explicitly register unavailable/conflicting/future facts, then proceed to title descriptions and continuity review. Manual QA deferred. Phase 03 remains open.

---

## R4.29 — Phase 03 / Step 12.15B.13 metadata checkpoint and exceptions

B12 verified: commit `293111a2c3b9ed22935dd9780fd096ff1f8e8ba6`, build `46d3c5c6-999c-43dd-be46-233d6bba87a4`, completed 2026-12-11T20:11:30.741Z; 122/122 tests passed, zero failed/skipped/cancelled, staging deployment version `ce056e11-f8a1-45c0-8af5-bec5d7994437`, 143.83 KiB gzip, 74 ms startup. No independent browser acceptance.

B13: 16 existing records updated with 3 original short summaries, 11 individually listed runtimes and 5 previously withheld Clone Wars dates, 19 fields. Alien: Earth E7/E8 TV Guide 44/47 minutes; indexed Apple E7 agrees but direct access failed, no direct Apple corroboration claimed. Penguin E7/E8 TV Guide 46/68 vs TVmaze 60/72; Peacemaker S2 E1–7 TV Guide 44/48/38/39/37/36/33 vs TheTVDB 45/48/38/38/37/34/33, matching and discrepant values labelled. Clone Wars S2 E4, S2 E15 and S3 E18 TVmaze and Wikipedia dates agree; S2 E15 US date explicitly distinguished from earlier Canadian and UK broadcasts. S5 E9/E10 Wikipedia reports Nov 24/Dec 1 vs TVmaze Nov 23/Nov 25, selected reported US dates with differences labelled. Historical B1/B2 withholding tests scoped to original evidence. Seven directly retrieved new active source references, 356 active / 329 retrieved / 27 unresolved across previous 100 episodes; no raw HTTP status, verified playback, rights approval, API integration or imported media. Expected coverage 901 summaries, 877 runtimes, 897 dates of 910 (2675/2730, 97.99%). All stable identities and order preserved.

Exact inventory `docs/PHASE03-EPISODE-GAPS-B13.json` and field-level exception register `docs/PHASE03-EPISODE-EXCEPTIONS-B13.json` cover 55 remaining fields across 11 parents: 9 summaries, 33 runtimes, 13 dates; 6 edition-conflict, 14 insufficient-evidence, 28 historical-conflict and 7 split-story fields. Reasons inherited from documented earlier reviews, not an exhaustive new search of every remaining field or confirmation that none can be solved. Withhold until evidence; do not use invented values to force 100%. Historical snapshots remain intact and tests reconcile them. Two new tests, 124 expected total; CI/deploy pending. Step B enrichment checkpoint ready for CI; after verification, proceed with Step 12.15C title-description audit rather than blocking indefinitely on exceptions. Phase 03 remains open, chronology and factual quality audit remain open, commercial licensing unresolved, manual QA deferred. No production, DNS, old repo, paid service or progress schema changes.

---

## R4.30 — Phase 03 / Step 12.15C.1 title-description audit and first corrections

B13 confirmed from Cloudflare build 21ce2997-4e66-4774-a0bc-d9f819965fd4, commit 869440578dcca5ba8b01776a5062349d5b30f7e0: 124/124 tests, zero failed/skipped/cancelled, deployed version aacff385-d6cb-451d-b110-22b8f8915cd2; startup 41 ms, 144.36 KiB gzip. Independent browser QA remains deferred.

C1 inspected all 328 catalogue entries in 40 guide records (one is the external Marvel guide), identifying 158 exact duplicated legacy descriptions in three groups, including 156 generic tracking placeholders. The legacy descriptions were not referenced by inspected site.js, search.js or watch-orders.js; do not count them as missing visible story overviews. Static source inspection estimated 282/328 dedicated title summaries, 46 missing; no duplicate present summaries. Added eight original short overviews for Dark Knight 2–3, X-Men, Deadpool 2, Matrix Resurrections and Conjuring entries 2, 3, 7. Expected 290/328 summaries (88.41%), 38 remaining; one new automated regression test, 125 expected total. Preserve catalogue/order/episode data and progress schema. No raw source copy, images, API, or commercial rights approval.

Source issue: the X-Men studio page has the correct 2000 metadata but describes a sequel in its synopsis; use the separate Wikipedia plot evidence for the new independently written overview. Deadpool 2's studio synopsis is too thin; Apple title listing supplied plot evidence. The earlier HBO press URL for Conjuring 3 could not be opened directly; Apple title listing supplied plot evidence. Existing source URLs are preserved. The other new summaries use directly retrieved Legendary and Apple title listings; no streaming availability claim. This is an initial gap-focused audit, not a full factual revalidation of existing summaries. Do not mark C or Phase 03 complete. CI/deploy pending; no production, DNS, old repositories, paid products or storage changes.

---

## R4.31 — C1 regression repair

Cloudflare build a36dae70-06f9-4d47-b3b3-5c82f71ccc8c for e39e3dbd96d9a798dfd952af54d64c74faebcc8a failed with 122/125 passing. Three assertions were incompatible with additive enrichment: reference equality of historical metadata objects and a historical missing summary assertion. Updated tests to verify every original field by deep equality and preserve every original source URL, while retaining the historical missing-summary assertion against the original batch and requiring the new Deadpool 2 summary. No test removed, no catalogue or runtime code changed. Rechecked Apple listings for Deadpool 2 and The Conjuring: The Devil Made Me Do It; both support C1 summaries. Repair build pending. C2 enrichment deferred until green CI. No production changes.

---

## R4.32 — Phase 03 / Step 12.15C.2 Star Wars season summaries

C1 repair verified: build d19a7982-59ce-4bed-af2c-a4dadefbc44c, commit e899e8be057dd8f9c3b3c166c7ee14f95de6561e, 125/125 tests passed, 0 failed/skipped, deployed staging version 0442a724-e5fd-48db-a3c7-f502a6074331, 145.17 KiB gzip, 51 ms startup. No manual browser acceptance.

C2 fills six previously missing Star Wars season overviews (Rebels S4, Resistance S2, Clone Wars S7, Bad Batch S2–3, Andor S2), with original spoiler-aware prose based on seven directly retrieved official Lucasfilm source pages. Generalized the additive title-summary merge; existing summaries, IDs, source links and other facts remain unchanged. Adjusted the historical Step 12.12-B test from object reference identity to preserved field equality and original source inclusion. Two new tests validate exact missing-title inventory, render routes and additive merge behavior. Expected 296/328 title summaries (90.24%), 32 missing, 127 tests. Inventory docs/PHASE03-TITLE-SUMMARY-GAPS-C2.json is a proposed exact checkpoint subject to CI. The 55 missing episode fields remain unchanged; no full factual or commercial licensing audit completed. No production changes, new API dependencies, imported imagery or paid products. C2 CI/deployment pending. Next: C3 remaining title descriptions after build verification.

---

## R4.33 — Phase 03 / Step 12.15C.3 DC and Mission: Impossible summaries

C2 verified: Cloudflare build f012998f-58b7-4552-86ef-f5d000b18103 for 3af07ae0109e3e566ff6f35dd07323012a23459e, 127/127 passed, zero failed/skipped, staging version 5d7976ab-efc3-40f4-9406-10ca08f715d0, 145.76 KiB gzip, 44 ms startup.

C3 adds eight missing movie summaries using directly retrieved title-specific evidence: Radio Times (Final Reckoning; Apple/Paramount listing only provided tagline), Apple TV (Batman v Superman, Aquaman and the Lost Kingdom), Seven Bucks Productions (Shazam!, Black Adam), DC (The Suicide Squad, Supergirl), official Warner Bros. Clayface synopsis. Several direct DC/WBD links were inaccessible; original links retained but alternative evidence added. No copied promotional descriptions, no streaming availability assertion or release date change. Kept C2 historical gap test scoped to the actual C2 merge; current C3 regression verifies all prior fields, sources, 328 title IDs, 910 episodes, route rendering and exact remaining gaps. Expected 304/328 summaries (92.68%), 24 missing, 128 tests. C3 build pending. Manual browser QA, full factual audit, commercial rights review and 55 episode exceptions remain open. Next: Jurassic and Spy Racers descriptions. No production, DNS, paid product or progress schema changes.

---

## R4.34 — Phase 03 / Step 12.15C.4 Jurassic and Spy Racers summaries

C3 verified: Cloudflare build 0334b1cd-03c2-4d8a-b1cc-e35a0cdd6ebc, commit 8fd78640b144aba0649d9054b3798120d56fa355, 128/128 passed, zero failed/skipped, staging version 9478852e-e1ec-4779-9d8a-7c5b1c793689, 146.57 KiB gzip, 94 ms startup.

C4 fills nine missing title overviews: Battle at Big Rock, Camp Cretaceous S3, Chaos Theory S2–4, Spy Racers S2,3,5,6. Independently written short summaries based on directly retrieved Amblin, Jurassic Outpost Encyclopedia, TheTVDB and Rotten Tomatoes title/season or episode pages. Some alternative URLs were inaccessible; TheTVDB non-www retrieved page has incomplete S4 records, so S4 uses Rotten Tomatoes episode evidence. No third-party text or artwork imported, no license or streaming availability claim. Preserve C3 historical gap assertions via C3 snapshot. New regression verifies all previous fields and sources and current exact gap inventory. Expected 313/328 overviews (95.43%), 15 missing, 129 tests. C4 CI pending. Manual browser QA, commercial licensing and 55 episode exceptions remain open. No production, DNS, paid services or progress schema changes. Next C5: Defenders seasons.

---

## R4.35 — Phase 03 / Step 12.15C.5 Defenders season summaries

C4 verified: Cloudflare build 938299c2-9bc1-4b78-bc39-97c9007dce3d, commit 2580c2e42862efbd5f975bac7f280c0f4c09de50, 129/129 passed, zero failed/skipped, staging version ba022081-380d-4c17-b5be-3321092f2db3, 147.37 KiB gzip, 46 ms startup.

C5 adds nine original, spoiler-aware Defenders season overviews: Jessica Jones S1–3, Daredevil S2–3, Punisher S1–2, Luke Cage S2, Iron Fist S2. Five directly opened Wikipedia series/season pages provided plot evidence, including season-specific premise or episode text. Official Marvel search returned mostly unrelated comics, so secondary references were selected; Disney+ original references retained. No verbatim synopsis imported; no independent primary-source corroboration, commercial rights approval or streaming availability claim. Preserve C4 snapshot and regression checks. New regression verifies all prior fields/sources, exact gap inventory and route rendering. Expected 322/328 title summaries (98.17%), six missing, 130 tests. C5 CI pending. Remaining: Penguin, Pacific Rim The Black S2, Planet of the Apes live-action and animated TV, Alien Earth, Predator Killer of Killers. Manual browser QA, commercial licensing, chronology and full factual review, 55 episode metadata exceptions remain open. No production, DNS, paid products or progress schema changes.

---

## R4.36 — Phase 03 / Step 12.15C.6 final title overview gaps

C5 build f1cf9dea-5f85-4bfc-81bf-baa41ac459a9, commit d185c8a21600d628ebca6c0934307bb342eb7441: verification pending when C6 prepared; do not infer deployment success.

C6 adds six independently written overviews for The Penguin, Pacific Rim: The Black S2, Planet of the Apes (1974), Return to the Planet of the Apes (1975), Alien: Earth S1, and Predator: Killer of Killers. Seven directly retrieved supporting pages from Sky, Rotten Tomatoes, Wikipedia, TheTVDB, Disney corporate newsroom and 20th Century Studios; HBO Max and Crunchyroll direct opens were inaccessible, so alternate evidence was used. Existing URLs and prior facts remain intact. No streaming availability or license claim. C5 historical checkpoint tests scoped to C5 snapshot; historic missing Predator summary assertion retained against C5 and enriched record checked. Two additional tests target exact gap closure, uniqueness, preservation and rendering of every 328 title routes with source and watch control. Expected 328/328 nonempty distinct title overviews (100%), zero missing, 132 tests. This is coverage, not proof of complete factual accuracy, commercial permissions, comprehensive metadata or full franchise inclusion. C6 build pending. 55 episode exceptions, 158 repeated legacy descriptions, chronology/canon audit, full metadata quality, commercial licensing and manual browser QA remain open. No production, DNS, paid products, storage or progress schema changes. Next: verify C6 then follow remaining Phase 03 requirements.

---

## R4.37 — Phase 03 / Step 12.15D.1 structural order audit and Middle-earth routes

C5 confirmed from Cloudflare logs: build f1cf9dea-5f85-4bfc-81bf-baa41ac459a9, 130/130 passed, zero failed/skipped, version 7799c833-4f3f-4afa-9bc1-d1243480bcf4, 148.09 KiB gzip, 45 ms startup. C6 confirmed: build e4724969-0356-428b-8196-6b2c13179d4d for aaf9ab3ef040975ccf41dfde606337d33644d72d; 132/132 passed, zero failed/skipped, staging version 0d5b77ad-3045-4464-907b-baf416ee0fd4, 148.68 KiB gzip, 45 ms startup. Title overview presence and rendering 328/328 achieved; no full factual certification.

D1 inspected all 39 local guides, 328 titles, 15 existing branch routes. No invalid chronological permutations, release-year inversions or invalid branch references found. Frozen structural snapshot docs/PHASE03-ORDER-BASELINE-D1.json preserves release/story sequence and previous branch IDs. Middle-earth: retain original combined sequence but label as Story-era comparison, add two dedicated routes (seven film entries in inherited story-era order, three Rings of Power seasons), show limited chronology evidence on guide and studio. Directly opened Amazon film guide and official War of the Rohirrim film page support Hobbit-before-original trilogy and Rohirrim's 183-year relative setting. Exact relative placement against Hobbit not independently re-established in this batch; inherited era placement retained. No assertion that the television adaptation is film canon. Two new regression tests, 134 expected, 17 total branch routes. D1 build pending. No new title IDs, no changes to existing release/story sequences, episode records, progress schema, production, DNS or paid services. Next: verify D1 then audit further guide-specific continuity and classification. Full chronology, factual quality, 55 episode gaps, 158 legacy placeholders, commercial licensing and manual browser acceptance remain open.

---

## R4.38 — Phase 03 / Step 12.15D.2 Wizarding World and Indiana Jones

D1 verified: Cloudflare build ac43b97c-ec18-4bdc-832e-21c22bf34952 for 1db087815b611d26b03500d5f6c7326ccc175db5, 134/134 passed, zero failed/skipped, staging version 504858f9-db79-498e-b1be-1f87b2727543, 149.19 KiB gzip, 57 ms startup.

D2 reviewed two existing guides (16 titles). Official Wizarding World articles support Fantastic Beasts preceding Harry Potter and identify the third film. Added two dedicated collection routes (8 Harry Potter and 3 Fantastic Beasts titles); these are groups within one world, not independent canons. The direct official film collection page yielded navigation only; used two accessible editorial articles for chronology and third-film evidence, retained existing collection order, did not certify precise story dates. Lucasfilm articles and production listings support Temple of Doom before Raiders, Last Crusade following the earlier adventures, Crystal Skull in the late 1950s and Dial in 1969. Exact Temple/Last Crusade main-adventure years not established by retrieved official pages; no new numeric year data. Added limited evidence panels, explicit main-adventure/flashback distinctions, same-world collection copy and two regression tests. No changes to inherited release/story sequences, title/episode IDs, scope or progress. 19 branch routes, 136 tests expected. CI pending; manual browser QA and commercial licensing remain open. No production, DNS or paid services. Next: verify D2 and audit further continuity groups.

---

## R4.39 — Phase 03 / Step 12.15D.3 Planet of the Apes

D2 verified: Cloudflare build f7cc4deb-bcf2-4c2f-93ba-6b187e43a389 for 7e3a07cef0a0af2aeae02d0b2921842a0db64897, 136/136 passed, zero failed/skipped, staging version 5295b6d9-edc9-4c9c-9206-a67a5529ae7c, 149.95 KiB gzip, 51 ms startup.

D3 reviewed two existing Apes guides (11 title entries). Original five features, two television productions, 2001 remake and reboot trilogy distinguished by the directly opened Oxford Bibliographies extract. The four modern studio listings support the Caesar arc and Kingdom's later era. The 2006 DVD Talk collection review and animated-series reference support different television premises; no definitive canon claim for the 1974 series. Hulu guide indexed but direct retrieval redirected to Disney+ home; not used as direct evidence, retained historical source. Classic chronological mode renamed Release-order comparison with unchanged query key, sequence and progress. Added three editorial viewing routes (five classic films, 1974 live-action TV, 1975 animation). The modern sequence is unchanged, with sourced continuity explanation. No new fictional years or spoilers necessary, no changes to approved catalogue scope (2001 remake remains excluded), stable IDs, episodes or progress schema. Historical D2 count scoped to D2; two new tests, 138 expected, 22 dedicated branches. Five guides reviewed in D1–D3. CI/deploy pending; no manual browser acceptance, production, DNS, paid services or commercial licensing changes. Next: verify D3 and continue continuity audits.

---

## R4.40 — Phase 03 / Step 12.15D.4 DC continuity and Justice League editions

D3 verified: Cloudflare build 6631c46b-d854-4992-bbfb-49cc96934fbc for 8c8caf38e51ce6872e1db1733e5238b4e4bc89ff; 138/138 passed, zero failed/skipped, version 4030d617-c1c2-435c-a6cc-dc53cab5456b, 150.63 KiB gzip, 81 ms startup.

D4 reviewed selected continuity relationships for four DC guides (28 existing title entries). Six distinct directly retrieved DC pages support Nolan trilogy order, Reeves film/series continuation, the distinction from the new DCU, two Justice League editions and limited Peacemaker carryover. DC.com viewing articles are editorial, not blanket studio canon certifications. Snyder-cut announcement direct open failed; both film listings and Batman editorial used instead. Added source panels and explicit limits; two single-edition DCEU routes each retain 16 of 17 selected entries, avoiding double counting alternate cuts, with remaining inherited approximate story placements unchanged. Generalized optional route note/intro presentation. DCU story mode labelled Release-order comparison, retaining query key and sequence. No reverified release dates or exact fictional timeline, no claim that later DCEU films follow Snyder cut or all legacy events are DCU canon. All inherited release/story orders, title IDs, episodes, scope and progress untouched. Historical D2/D3 counts scoped; three new tests, 141 expected, 24 branch routes. Nine guides have D-series source-based reviews (D4 is limited relationship audit, not full ordering certification). CI pending; commercial licensing, manual browser QA, further chronology and metadata audits remain open. No production, DNS, paid services or old repo changes. Next: verify D4, continue continuity audit.

---

## R4.41 — Phase 03 / Step 12.15D.5 Time travel and alternate continuities

D4 verified: Cloudflare build 3b946b81-7369-4bad-a2f9-36cc7fa5c4ea for 074c2e778e863ed38ac04d14e86ef4289eb584ce; 141/141 passed, zero failed/skipped, version 48a02603-bcbf-4563-88ac-78f888131b7d, 151.74 KiB gzip, 104 ms startup.

D5 reviewed three guides (14 existing films). Directly retrieved Entertainment Weekly and GamesRadar editorial references support the three inherited Terminator branches; historical TIME URL returned unrelated sponsored content in the retrieved extract and is not used as fresh evidence. Five Sony Pictures title pages support Ghostbusters viewing groups; three Universal title pages support Back to the Future narrative sequence rather than sorting visited years. Added evidence panels, labels Release-order comparison (Terminator, Ghostbusters) and Narrative sequence (Back to the Future), and five branch-specific route notes. Existing 24 branch routes, all IDs, release/story sequences, catalogue scope and progress schema preserved. Three new deterministic tests; 144 expected. D-series source-based guide coverage 12/39; limited review, not exhaustive canon verification. CI/deployment pending. No independent manual browser acceptance, new media, licensing claim, production, DNS or paid service changes. Next: verify D5 and continue franchise chronology review.

---

## R4.42 — Phase 03 / Step 12.15D.6 Avatar, Mummy and Narnia

D5 verified: Cloudflare build 93790454-9d87-4aa5-9f15-cffabe342098 for e04d398376a7f1a3b8733a60f5adce79aa39e428; 144/144 passed, zero failed/skipped, staging version 82cc7738-d29d-497f-b3f7-6cfefc331a6c, 152.58 KiB gzip, 47 ms startup.

D6 reviewed three existing guides (nine films) using 12 directly retrieved official sources: three 20th Century Studios Avatar film listings and Avatar.com continuation article; three Universal Mummy title listings and trilogy collection; two Disney Narnia film listings, 20th Century Studios Dawn Treader listing and D23 Prince Caspian reference. Added chronology evidence and scope notes; all three release and story sequences retained. Avatar future release schedules not reverified; Mummy scope clarified as the released 1999–2008 trilogy, without asserting future sequel canon; Narnia film order distinguished from book chronology. No precise fictional dates added to metadata. Existing catalogue IDs, episodes, 24 branch routes, progress schema and approved scope preserved. Three additional deterministic tests, 147 expected; CI and staging verification pending. D-series limited source-based review coverage 15/39, not a full canon certification. No media imported, commercial licensing claim, production, DNS or paid services. Manual browser QA remains deferred. Next: verify D6 and continue franchise continuity review.

---

## R4.43 — Phase 03 / Step 12.15D.7 broad continuity review coverage

D6 verified: Cloudflare build 65c3f8dc-8385-4283-b9d8-259660dd516d, commit b0205c95633683cab03b32a935b913ffe5bbb33c, 147/147 passed, zero failed/skipped, version c6b0fd41-4389-4647-b76e-7057feff88e9, 153.27 KiB gzip, 72 ms startup.

Owner requested continuing until 100%. Interpreted as guide-level limited continuity review coverage, not entire V3 or full canon certification. D7 reviewed the remaining 24 local guides using retrieved public pages and indexed source excerpts (distinguished in the machine-readable manifest docs/PHASE03-CONTINUITY-D7.json and visible evidence panels). Direct Peacock Fast & Furious redirected to regional restriction, Paramount Transformers direct open failed, and Percy Jackson season 3 trailer direct open failed. Indexed evidence is not full page verification. Added scope-appropriate order labels, explicit overlap/anthology/branch caveats and specific notes for existing routes, preserving every inherited release/story permutation, 24 branch IDs/sequences, 328 title IDs, 910 episode IDs and progress schema. No new scope or media. The manifest includes unresolved claims; no exact chronology or all-source verification asserted. 39/39 guides expected to carry source-linked review notes, 25 new deterministic tests, 172 expected. CI pending. Next: verify D7 deployment, then Phase 03 12.15E final catalogue audit; review remaining source and factual exceptions rather than mark all canon verified. Manual browser QA, commercial licensing, 55 episode metadata exceptions and legacy placeholders remain open. No production, DNS, paid service or old repo changes.

---

## R4.44 — Phase 03 / Step 12.15E.1 final structural audit and legacy cleanup

D7 verified: Cloudflare build c5b4fff8-3352-4fd2-aeba-661ecaa979b6 for df6361d8a0f9cc9605eb148d02e4768a59f648ee; 172/172 passed, zero failed/skipped, staging version a468eb74-7288-43ba-8a3f-7af3f1b20df5, 156.53 KiB gzip, 45 ms startup. 39/39 local guides carry limited continuity reviews. This is not full canon certification.

E1 removed exactly 158 repeated legacy desc fields (79 season tracking placeholders, 77 franchise tracking placeholders, two repeated adaptation notes); archived exact removed text and IDs in docs/PHASE03-LEGACY-DESCRIPTIONS-E1.json. All other catalogue entry properties are byte-for-byte equal after JSON parsing; all existing title summaries remain canonical in editorial.js. Retained 170 unique historical descriptions. Inspected site, search, watch-orders, worker, foundation client and selected expansion/search/worker tests: no desc consumers found. Full repository dependency scan exceeded connector call cap; no exhaustive dependency claim. New audit register docs/PHASE03-FINAL-AUDIT-E1.json reconciles prior coverage and open quality gates; three new regression tests check removal, exact 55-field exception inventory and all guide/title/episode route rendering (175 expected). CI pending. No new external facts, media, services, catalogue scope, IDs, chronology, storage, production or DNS changes. Phase 03 not closed: remaining 55 episode exceptions, 27 historical unresolved episode source URLs, 14 indexed-only and one mixed D7 reviews, exact chronology and commercial rights/manual browser checks remain open. Next: verify E1 then assess outstanding evidence and release-gate disposition.

---

## R4.45 — Phase 03 / Step 12.15E.2 Maul episode evidence recovery

E1 verified: Cloudflare build fd805bb6-d40d-4c8a-bad7-5868de3bcaa3 for 8453988071c869fb97d252adc66ad5def8c26323; 175/175 passed, zero failed/skipped, staging version 50ada472-a91a-4606-84b2-1c57a61d17d7, 156.29 KiB gzip, 50 ms startup.

E2 directly opened TVmaze and TV Guide Maul episode guides, matched existing episode numbers and names. Added six original short summaries (4,5,7–10) and four individual listing runtimes (7–10: 23,26,23,24 minutes), explicitly labelled; providers may share upstream data. No changes to existing dates, names, IDs or selected values. Two new retrieved active source mappings, expected 358 active/331 retrieved/27 unresolved. Historical B10–B13 and E1 snapshots scoped to facts through B13; active coverage tests updated. Expected 907 summaries, 881 runtimes, 897 dates of 910; 45 remaining fields across ten parents. New exact gap/exception snapshots. Alternative historical Apes episode-list direct opens were inaccessible, no changes there. No paid services, production, DNS, media import, licence or streaming availability claim. Two new tests, 177 expected; CI pending. Next verify E2 and continue source-specific exceptions. Manual QA, commercial licensing and full factual certification remain open.

---

## R4.46 — Phase 03 / Step 12.15E.3 split premiere runtimes

E2 verified: Cloudflare build debfb29a-4480-4187-ba0c-0b73026ecca6 for 32967b2d13627af345e10f86aef9c0c227ae9128; 177/177 passed, zero failed/skipped, staging version f6d0c900-33d9-44ea-a329-7d6ef9a46c8e, 156.70 KiB gzip, 101 ms startup.

E3 retrieved two Apple TV US Rebels individual pages (22/21 minutes) and Apple TV UK Resistance show page with split-specific 21/21-minute listings. Newer indexed UK excerpt lists 25/24 minutes; selected retrieved snapshot labelled with discrepancy, not definitive edition. Apple US Rebels pages list May 15 2015; do not treat as original 2014 broadcast; date gaps retained. Part 2 retrieved synopsis is generic and alternative split-specific pages inaccessible; no summary added. Return to Planet of the Apes TVmaze and TV Guide dates still disagree by title; TV Guide two 30-minute entries remain ambiguous; no historical dates added. Epguides, BCDB, IMDb and other comparative historical direct opens inaccessible. Four new runtime fields, three active retrieved source URLs; expected 361 active, 334 retrieved, 27 unresolved. Historical assertions scoped to E2; live coverage updated. Expected 907 summaries, 885 runtimes, 897 dates of 910; 41 remaining fields across nine parents. No new IDs, altered prior selected values, paid services, production, DNS, imported media or licensing claim. Two new tests, 179 expected; staging CI pending. Further source checks, final catalogue audit, rights and manual QA remain open.

---

## R4.47 — Phase 03 / Step 12.15E.4 historical Apes duration recovery

E3 verified: Cloudflare build 57bfcdc4-fde9-4149-9458-725be05f44df for 720d63af12648b0f7fd1f8051c72cad5a606cb15; 179/179 passed, zero failed/skipped, staging version f454c532-f099-45fe-8474-164841d0391e, 156.94 KiB gzip, 116 ms startup.

E4 directly inspected the DVD Journal Fox Home Video review and TV Guide animated-series listing. Escape from Tomorrow receives approximate 48-minute reviewer-reported DVD duration; Flames of Doom receives title-matched 24-minute listing, with indexed IMDb corroboration and conflicting 30-minute Plex entry noted. No generic 50/60-minute or 30-minute slot assigned to other episodes, no division of season totals, no disputed broadcast dates added. Other historical listings were inaccessible or inconsistent by title/edition. The Liberator's original US airdate remains withheld (DVD review reports no first-run US broadcast). New DVD review source mapping, existing TV Guide source retained. Expected 362 active episode source URLs, 335 retrieved, 27 unresolved; 907 summaries, 887 runtimes, 897 dates, 39 fields missing across nine parents. Historical E3 snapshot scoped; active coverage and source ledger tests updated. Two new tests, 181 expected. CI pending. No production, DNS, paid services, ID/schema changes, media import or licensing claim. Next: verify E4; consider remaining Spy Racers and recent episode exceptions, and document historical unresolved evidence rather than indefinitely forcing completeness.

---

## R4.48 — Phase 03 / Step 12.15E.4-R1 regression repair

E4 CI build 2e463adf-3399-4874-9338-6ca88180803d for cae4354496a07fec04cd237e7f12222229d09144 failed: 181 tests, 176 passed, five failed, zero skipped; no E4 deployment. Five existing assertions in editorial.test.js, episode-expansion-12-14.test.js, and B3/B6/B7 metadata tests expected the old absent Flames of Doom runtime. E4's two new tests and all other tests passed. R1 scopes historical missing-value assertions to the pre-E4 snapshot and checks the new 24-minute source-labelled runtime; current route tests also retain missing-value assertions against Trail to the Unknown (DVD entry 9). No catalogue, source ledger, runtime, production, DNS, progress, or paid-service changes. Expected 181 tests; verify repair CI before starting E5. Last successful staging version f454c532-f099-45fe-8474-164841d0391e (E3). E4 coverage remains committed but not deployed until repair passes. 

---

## R4.49 — Phase 03 / Step 12.15E.5 Rebels combined premiere dates

E4 repair verified: Cloudflare build 4806215c-a811-4ba5-bd40-1402af578cf4 for fabed3e3436f6a14fa166dde07720bfbcb56da7c; 181/181 passed, zero failed/skipped, staging version a733e81c-9e03-43ab-a275-857617d496e1, 157.12 KiB gzip, 104 ms startup.

E5 directly retrieved Lucasfilm's October 2024 anniversary retrospective and September 24 2014 streaming announcement. Both split Spark of Rebellion records receive October 3 2014 combined-story television premiere, explicitly distinguished from September 26 restricted streaming preview. No new standalone Part 2 summary: TheTVDB indexed excerpt was not directly accessible, and official retrospective discusses combined story. Existing durations and identities preserved. Two new active retrieved source URLs, expected 364 active/337 retrieved/27 unresolved; 907 summaries, 887 runtimes, 899 dates; 37 fields missing across nine parents. Historical E4 snapshot scoped and current coverage assertions updated. Two new tests, 183 expected; CI pending. No production, DNS, paid services, media import, licensing or progress changes. Next verify E5 then investigate Spy Racers and Percy Jackson exceptions; avoid indefinite repeated searches of unresolved historical sources.

---

## R4.50 — Phase 03 / Step 12.15E.6 transparent exceptions and acceptance readiness

E5 verified: Cloudflare build 8b21295a-054b-4f40-b712-c42b1288dc7a for 652cf037131d715e96f60cd354ac1b6c7aee6086; 183/183 passed, zero failed/skipped, staging version db6bc004-84f2-4e00-81f6-9050e6805bf9, 157.26 KiB gzip, 61 ms startup.

Owner requested phase percentage and continuation. Phase 03 has no approved numeric weighting; ~95% is an explicitly subjective implementation estimate, not a measured completion or acceptance score. A/C/D implemented in limited scope; B field presence 2693/2730 (98.64%), E final audit open. F2.1 unresolved source/review and deferred manual browser acceptance still require disposition.

E6 direct research reopened TVmaze Spy Racers (uniform 24 minutes), TV Guide S5 (uniform 23 minutes), TheTVDB series list (no duration) and attempted direct opening of indexed Rebels Part 2 and Percy Jackson S3 sources. Direct opens for latter failed. Detailed exact URL and retrieval outcomes in docs/PHASE03-EVIDENCE-E6.json. No new metadata or active source mappings accepted; 37 missing fields across nine parents, 364 active references / 337 retrieved / 27 unresolved retained. New public pending-field explanations on affected episode pages and per-season coverage drilldown; scoped exception counts and links on catalogue and guide dashboards. Current field presence filters stale exceptions. No unsupported values, catalogue ID, chronology, progress schema, paid service, production or DNS changes. Two new deterministic tests, 185 expected; CI pending. Next verify E6, prepare final acceptance decisions with explicit unresolved facts/source and canon limitations, avoid indefinite retries; owner-approved deferral required to close outstanding scope. Commercial rights remain Phase 04 gate.

---

E6 follow-up: static read-back identified missing `episodes` import for the aggregate coverage page. Added import before claiming build success. No data changes; verify latest repair revision (185 expected tests).

---

## R4.51 — Phase 03 / Step 12.15E.7 final engineering acceptance checkpoint

E6 initial build 4e6d12a6-1488-48b1-b6bb-0af919c482e2 failed three tests (182/185) from missing episodes import; repaired build 80a778eb-711f-4706-8cd4-bcbc50821dab for 62eb224523c1e2261da19fc2f922895223edfd1b passed 185/185, zero failed/skipped, staging version 28d91d35-84bd-44d9-9efb-594d6c1a34dd, 158.27 KiB gzip, 47 ms startup.

E7 creates final acceptance register docs/PHASE03-ACCEPTANCE-E7.json, reconciling all existing inventory, 2693/2730 episode metadata facts (98.64% field presence), 37 withheld fields across 32 episodes/nine season entries, 364 active episode-source URLs (337 retrieved, 27 unresolved affecting 100 episodes), 39 limited chronology reviews (D7 14 indexed-only, one mixed, nine retrieved-page category) and 24 branch routes. Preserves CAT/ORD outstanding requirements explicitly: no claim all detailed title metadata or direct links/availability are verified; no external Marvel integration or excluded-scope expansion. Two deterministic tests reconcile live imported catalogue/ledger and exercise 1707 distinct catalogue route GET requests via the in-process Worker, staging headers, progress controls, health, HEAD, rejection and 404. 187 expected; final E7 CI pending. Direct web retrieval of staging homepage, coverage and pending episode failed; container curl health could not resolve hostname (no HTTP status). Not proof of site downtime; independent external browser/device acceptance remains open.

Owner asked to continue and complete. Treat E7 as final bounded engineering implementation checkpoint, not authorization to silently waive unresolved facts, source verification, scope, manual QA or rights. A/C/D implemented in their limited scopes; B has explicit evidence exceptions; E engineering audit concluded subject to CI. Full Phase 03 acceptance remains conditional on owner disposition of those open gates; preserve unknowns instead of fabricating or repeatedly searching indefinitely. Phase 04 commercial source/rights remains separate and can be prepared without production authorization. No new metadata, catalogue, progress schema, production, DNS, paid services or previous repository changes. Next: verify E7 CI and record explicit owner acceptance/deferral, then proceed to Phase 04 rights register.

---

## R4.52 — Phase 01–03 closure audit and legacy route restoration

E7 verified: Cloudflare build 34ca50c8-03ac-43ec-9f1d-54ddc9c01eaf for 2b7c0e15de5d95c23d22b0c5b408b0fc692405bc, 187/187 passed, zero failed/skipped, staging version ac2302c1-0231-4334-a37e-92e590b2750a, 158.27 KiB gzip, 128 ms startup. The 1707 in-process route checks passed.

Owner requested completing first three phases, not production authorization or permission to invent facts. Phase 01 archive audit: both supplied V1/V2 ZIPs tested with CRC validation; hashes, file counts, exact V2 250 title IDs across 27 local guides and 35 HTML paths extracted from actual archive, stored in docs/V2-ARCHIVE-MIGRATION-FIXTURE.json. All 250 IDs found in same V3 guide. Archive integrity established, not byte-identical live production backup.

External staging retrieval using TinyFish succeeded on six pages including health, homepage, coverage, Star Wars order, data vault and historical episode. Five V2 information URLs returned 404. Restored about, FAQ, viewing guide, privacy information and disclaimer routes and shared footer; privacy/terms expressly preview-only pending later legal review. No copied V2 outdated claims, new services or production changes. Three new tests cover 35 old routes, exact V2 watched/saved/order migration and theme/legacy preference storage non-mutation, and footer discoverability. Prior test fixture used current catalogue rather than exact V2 IDs; now independently anchored to V2 ZIP. Existing description visibility preference not used by V3 compact guides; retained key unchanged. 190 expected tests, CI pending. Evidence docs/PHASE01-03-EXTERNAL-SMOKE-R52.json. Real cross-browser/device interaction and production-origin migration remain open (Phase 12/13).

Phase 03 acceptance: 39 guide-level reviews, 328 summaries, 2693/2730 episode facts; 37 withheld fields and 27 unresolved source URLs remain. External coverage retrieval also shows only 97/328 title runtimes and 116/328 exact title dates/schedules populated (sum of displayed per-guide counts; season runtime intentionally may be absent). Full title metadata, exact chronology and direct media links are not complete. No unconditional 100% claim; retain all CAT/ORD open items. Next verify new compatibility build and recheck restored routes; then address outstanding title-level metadata/acceptance before claiming all first three phases complete. Rights, final QA and launch gates remain separate. No paid services, production, DNS or old repo changes.

---

## R4.53 — Phase 01–03 closure: verified legacy compatibility and title metadata first batch

R52 verified: build d3c4b778-2366-45af-90e5-939232af9c84 for bd95a2d11e81753798c3b655c46d8b6e2f936c74, 190/190 passed, zero failed/skipped, staging version 9f6959d6-6bf0-41e9-ae20-7578b20354e5, 159.90 KiB gzip, 53 ms startup. External read-only TinyFish retrieval of all five restored pages and health succeeded with no errors; page metadata remains noindex,nofollow. No real browser interactions or device acceptance claimed; metered browser automation not used. Phase 01 foundation and Phase 02 compatibility implementation verified; cross-device interaction remains final QA gate.

R53 adds 18 selected film records' previously absent dates and expected 17 missing runtimes plus missing directors, strictly additive, for all 11 Wizarding World and seven main Jurassic films. Apple TV regional listings directly retrieved for nine titles plus directly opened Secrets of Dumbledore (142 min); dates from retrieved Wizarding World reference table, region varies, not earliest worldwide claims. Universal Pictures At Home individual Jurassic film pages directly retrieved (2–7), first Jurassic runtime and US dates from retrieved Jurassic Park franchise table. Original Dominion 147 minutes directly supported by Australian Classification original DCP public exhibition; studio home-video listing 161 min not treated as original. Other editions not independently established; factual values only, no copied synopsis/art/rating aggregate or licensing claim. New provenance labels; existing selected facts preserved, first Potter's 152-minute runtime unchanged. Adds distinct season evidence panels to all 83 season pages (known subtotal, coverage, first numbered entry date only if present, not season premiere claim); season runtime fields remain absent where appropriate and not double counted. Coverage dashboard adds non-season title runtime-applicable denominator. Two new tests, 192 expected; historical priority identity test scoped to pre-R53 snapshot. No episode or chronology changes, no production/DNS/paid service or old repository changes. Full Phase 03 remains incomplete: missing title facts, 37 episode fields, 27 source URLs, canon/rights and acceptance gates remain. Exact revised coverage to be confirmed in CI. Owner request to complete does not itself waive evidence gaps. Continue with larger title batches or explicit owner-approved scope deferral, not fictitious 100%.

---

## R4.54 — R53 regression repair

R53 Cloudflare build cf5445a1-31b3-4bb0-9979-ac88f1067b19 for b47a1c9f8603bb664c992a7cf67c181bf7c79e97 failed: 191/192 passed, one failed, zero skipped. Both new R53 tests passed. Runtime count 114/328, date count 134/328, summaries and source references 328/328 in R53 test output. Historical C6 exact equality test compared current details to its pre-R53 snapshot; repair uses the existing titleDetailsThroughC6 snapshot for the historical test only, while retaining live route/story assertions. No metadata, production, DNS or cost changes. Expected 192 tests; staging remains R52 until repair succeeds. Do not claim Phase 03 accepted until remaining title-level metadata and open scope have been addressed.

---

## R4.55 — Official James Bond archive enrichment

R54 repair verified: Cloudflare build 0d535064-3b64-4364-9ecd-ac2409b12b71 for 2ac6259bc0907341ad670d7629664d6133069fd2 passed 192/192 tests, zero failed/skipped, staging version 222c1d00-95fd-40bc-88a9-338d5dabe4ab, 161.57 KiB gzip, 55 ms startup. R53 film metadata and season evidence panels deployed.

R55 directly retrieved all 25 official Eon Bond film archive title-specific pages through TinyFish and public web; two TinyFish extracts lacked release fields, independently obtained from direct official web page retrieval. Add 24 missing UK release dates and 24 directors; existing No Time to Die date/director retained. Store individual official links and review label; select UK release, not premiere/US dates. Runtime and direct trailer URLs not established by this batch; do not assert full title completion. Preserve all other metadata and stable identities. R53 historical exact-equality assertions scoped to R53 snapshot; live title/season checks retained. Expected 158/328 title dates, 114/328 runtimes; 193 tests expected, CI pending. Further title facts, unresolved episode/source evidence and detailed editorial completeness remain open. No production, DNS, paid integration or rights claims. Next verify R55 then target remaining title metadata and acceptance. No change to previously stated requirement scope.

---

## R4.56 — Indiana Jones and Mission: Impossible factual enrichment

R55 verified via Cloudflare build 732b27f5-ed19-4ccf-9370-31327125c1c3: 193/193 tests passed, none failed/skipped; staging version 3f86a3f4-123d-4c65-af6e-4b13bda9432f, 162.41 KiB gzip, 47 ms startup. Confirmed 158 dates and 114 runtimes across 328 titles.

R56 adds 13 source-specific theatrical dates, six missing runtimes, US ratings for the five Indiana Jones films and first Mission: Impossible, and the missing Raiders director, where not already selected. AFI and Disney Movies supply Indiana Jones facts; AFI supplies the first Mission: Impossible's Los Angeles opening and 111-minute listed duration (other listings differ); Box Office Mojo supplies remaining domestic theatrical dates. Ghost Protocol distinguishes initial December 16 from wide December 21 release. Preserve pre-existing runtimes and all earlier fields and links. R55 historical counts tested against R55 snapshot. New R56 route, source, and preservation test expects 171/328 dates and 120/328 runtimes, 194 tests; CI pending. No artwork, trailer completeness, rights, production, billing or DNS changes claimed. Next verify R56 and continue remaining catalogue gaps.

---

## R4.57 — Back to the Future, Pirates and Hunger Games film facts

R56 verified by Cloudflare build e72f49af-c46b-415f-8684-79c91df2a81e: 194/194 tests passed, zero failed/skipped, staging version b4232067-0468-4ae0-b101-42a8225d0752, 163.02 KiB gzip; 171 title dates and 120 runtimes confirmed.

R57 adds 10 exact dates and four runtimes across 13 titles: AFI theatrical release dates for the Back to the Future trilogy; Disney Movies and D23 for Pirates, including D23's 151-minute Dead Man's Chest (Movies Anywhere lists 150, so explicitly label chosen source); Box Office Mojo domestic dates for all six Hunger Games films, with Lionsgate's announced North American date corroborating Sunrise on the Reaping. Its runtime remains unverified. No imported images, third-party descriptions, bulk API or commercial rights claims. Preserve all previously selected metadata and stable title IDs; scope R56 historical assertions to its snapshot. Expected 181/328 dates and 124/328 runtimes, 195 tests, CI pending. No production, DNS or paid service changes.

---

## R4.58 — Phase 03 final engineering handoff and remaining evidence

Owner requested completion of Phase 03. R57 verified: Cloudflare build a2b0b790-07f4-484f-8ba9-2efaa0906a5e, commit d6b383727c3d47d50b82b610d0e7ee3e36c7e96e, 195/195 tests, no failures/skips, Worker version 0d1a10c5-e0b2-4130-afcb-76ab0ccf758d, 163.75 KiB gzip. Independent TinyFish extraction (freshness 0, 2026-12-12) retrieved homepage, /health, /catalogue-coverage and /title/pirates-2 with zero reported errors; health returned staging/ok, title returned 2006-07-07 and 151 min, aggregate page returned 37 unresolved episode fields. Web direct opens failed; TinyFish content retrieval is not a raw HTTP status or real browser interaction/device matrix.

R58 adds 14 release dates and 22 runtimes expected across 34 existing titles, from Box Office Mojo domestic franchise listings, AFI, an Animation World Network report of the Animatrix DVD/VHS release announcement, and two Bond specialist sources. Preserve seven conflicting Bond runtime entries unfilled (IDs 1,2,3,4,6,13,20); other 18 agree. Animatrix anthology date is home video, not theatrical; runtime differs by source/edition and remains withheld. Preserve all previous selected facts/IDs. Scope R57 snapshot tests to their original checkpoint. Expected 195 title dates, 146 runtimes; 197 tests, CI pending. No new catalogue scope.

Added deterministic field inventory script: node scripts/print-phase03-audit-r58.js; per-title IDs and missing fields, season applicability (245 non-season entries; 83 seasons), first episode date as distinct evidence, exact episode field gaps. It reports field presence, not verified rights or factual completeness. Historical E7 register retained; new handoff docs/PHASE03-HANDOFF-R58.md records explicit open gates and no silent deferral. Engineering acceptance remains conditional on latest CI; full Phase 03 factual/owner acceptance is not established. Do not mark 100% or move to production. No paid product, DNS, live site or earlier repository changes.

---

## R4.58 verification — engineering checkpoint passed

Cloudflare build 4f99ea4e-9ce9-4f69-b55e-674f1a8f3a7b for 483fc6eea38b684d4794b5eed57ce2a56b8e9124 passed 197/197 tests, zero failures/skips; staging version 34e115f5-bfde-4a6f-aded-7a940e29c587, 164.51 KiB gzip, 37 ms startup. The final dynamic inventory confirmed 195/328 title dates, 146/245 applicable runtimes, all 83 season first-episode dates/schedules and the 37 episode field exceptions. Independent content extraction confirmed five R58 staging routes, no reported extraction errors; not a device/interaction matrix. Updated handoff and machine-readable verification record. Bounded Phase 03 engineering checkpoint VERIFIED; full editorial acceptance OPEN: 133 title dates, 99 applicable runtimes, 37 episode fields, 27 unresolved source URLs, chronology/canon and further detailed field/link evidence. No owner waiver inferred. This documentation-only checkpoint is not a new code deployment; previous verified version remains evidence. No production, billing or DNS changes.

---

## R4.59 — Six franchise film metadata batch

Continued Phase 03 after the verified R58 handoff. Reviewed 28 individual Box Office Mojo title pages via public web retrieval for Middle-earth (seven films), MonsterVerse (five films), Dark Knight (three), Pacific Rim (two), Terminator (six), and Ghostbusters (five). Add 21 missing earliest listed theatrical dates (regions/market counts explicitly labelled), 28 missing reference runtimes, and US MPAA ratings when listed and missing. Preserve already selected dates and other facts, all catalogue identities and previous source references. Runtime edition not independently established; extended cuts must not be conflated. Factual values only, no copied summaries, artwork, bulk API integration, or licensing claim. These are staging records, subject to Phase 04 commercial source review. R58 regression assertions now scoped to R58 snapshot. New R59 tests check additive data, labels, rendered routes, 245 runtime-applicable entries and unchanged episode exceptions.

Expected 216/328 title dates and 174/245 applicable runtimes (21 and 28 more than R58). 198 tests expected, CI pending. The prior R58 handoff is a historical checkpoint; current remaining title gaps expected 112 dates and 71 applicable runtimes. Episode, source, detailed metadata, chronology and real-browser acceptance gates remain open. No production, DNS, billing or paid changes.

---

## R4.60 — R59 regression repair and additional film enrichment

R59 build 5bbe58e2-18c5-4d01-b572-c1dff5b9d3fc failed: 196/198 passed; R59 data audit itself confirmed 216/328 dates, 174/245 applicable runtimes. Two historical tests asserted that Middle-earth-4 runtime and MonsterVerse-5 date must remain undefined forever. Scope absence assertions to earlier evidence and retain live positive assertions; correct malformed Hobbit source URL (directly retrieved canonical page, 169 min). Preserve prior selected factual fields. R59 exact-count regression now uses its snapshot; current R60 coverage checked separately. Last previously successful deployment is R58 documentation checkpoint.

R60 adds expected 27 dates and 18 runtimes across 29 existing titles. Box Office Mojo domestic franchise table and individual title pages for all 15 DCEU theatrical films (avoid anomalous earliest-region listings); separate official March 18 streaming premiere and HBO Max Aruba 243-minute listing for Snyder Cut (other sources 242, explicitly labelled). All 11 Fast & Furious theatrical dates from domestic franchise table, no shorts dates assumed; Predator original title page gives 1987-06-12 and 107 min; Apple TV Singapore gives Deadpool & Wolverine 128 min, with regional uncertainty. Existing title fields are not overwritten. Alien films already have dates and runtimes; season metadata not assumed. All source facts for staging only; licensing remains open. Expected 243/328 dates, 192/245 applicable runtimes, 199 tests, CI pending. No production, DNS or paid changes. Remaining episode/source/chronology/detailed title and real browser requirements remain open.

---

## R4.61 — Animated and remaining franchise film metadata

R60 build db31e732-ad9d-412a-814f-948a1d6fe468 succeeded: 199/199 tests, no failures or skips, 166.21 KiB gzip, 49 ms startup, staging version d4ee0ce9-5c8b-4fbf-81e6-1701ebea9358. Confirmed 243/328 title dates and 192/245 applicable runtimes; previous historical test fixes deployed.

R61 reviews domestic franchise tables and individual Box Office Mojo title or domestic release pages (direct web retrieval and TinyFish). Adds 31 dates and 33 missing durations expected across 43 existing records: Shrek/Puss in Boots (6 dates/5 durations), How to Train Your Dragon (4/3), Kung Fu Panda (4/2), Despicable Me/Minions (7/7), The Mummy (3/0), Narnia (0/2), Conjuring (7/6), Fast & Furious (0/8). Existing values retained even where alternate sources report different durations (e.g. Kung Fu Panda 2, The Hidden World, The Mummy). The selected source duration is not universal across cuts; no new artwork, summaries or API integration, commercial source rights remain Phase 04. R60 regression is snapshot-scoped and R61 tests current field totals. Expected 274/328 dates, 225/245 applicable durations, 200 tests; CI pending. Outstanding title date gaps 54, applicable durations 20; episode, source, chronology, full detail, rights and browser gates remain open. No production, billing, DNS or paid changes.

---

## R4.62 — Remaining film facts and first-numbered episode date evidence

R61 verified: Cloudflare build ddff5d1e-727f-4fd8-a50e-d876f3dca036, 200/200 tests, zero failures/skips, gzip 167.19 KiB upload (168.78 kB bundle), startup 42 ms, staging version cb9e427c-d269-4c38-aef6-b30fa45bd6f1. Confirmed 274/328 title dates and 225/245 applicable runtimes.

R62 adds 8 film dates and 11 applicable runtimes across 14 films using public web evidence from Box Office Mojo, Lucasfilm, Australian Classification, AFI/20th Century, and Singapore cinema/AP listings. Supergirl 108-minute listing distinguished from 110-minute alternate reference. Sunrise on the Reaping 158-minute listing now supported; Mandalorian and Grogu 132-minute original DCP from Australian Classification. No claim of worldwide date or identical editions. Also deterministically reuses 42 existing dated first-numbered episode records for otherwise undated seasons: labels retain source-specific date/schedule qualification and explicitly deny that this necessarily establishes a premiere. Retain previous facts, IDs, source links, and episode dates; no fresh independent certification of reused evidence. All 83 season records expected to have dates after this. Update historical missing-fact assertions to historical snapshots, retain current positive checks. Expected 324/328 title date or first-episode date/schedule fields and 236/245 applicable runtimes, 201 tests. Remaining four dates and nine applicable runtimes to audit; 37 episode fields/27 source URL gaps, full title detail, chronology, rights and browser gates open. No paid, production or DNS changes. CI pending.

---

## R4.63 — Remaining title date/runtime evidence and R62 regression repair

R62 build fe611af5-0770-4e9a-b72f-265a72633ce7 failed 200/201 tests: an older test required Clone Wars S1 source array to contain only its chronology link, despite the newly added episode-date evidence. Repair assertion to preserve original link and require added evidence. R62 data audit confirmed 324/328 dates, 236/245 applicable runtimes and exact remaining gaps. R62 historical coverage regression scoped to snapshot; R63 tests current totals and preserved facts/IDs.

R63 fills the 12 remaining title records: four dates (Battle at Big Rock FX premiere, Turbo Charged Prelude US DVD, Los Bandoleros US DVD/Blu-ray, Clayface North American theatrical); nine runtimes (Clayface Singapore listing, Animatrix Region 4 PAL DVD documented by Indiana University library and corroborating Australian DVD listing; seven BBFC UK cinema entries with exact seconds in labels and integer minutes rounded nearest). For three Bond titles the cinema classification explicitly indicates cuts; other editions differ. No universal runtime claim. Original sources and prior fields preserved. Sources retrieved via public web search and opened pages where accessible; library catalogue direct open unavailable but indexed metadata and corroborating edition listing support selection. Expected 328/328 title date/schedule fields and 245/245 applicable runtimes, 202 tests, CI pending. This is presence, not full factual certification. All 37 episode gaps and 27 unresolved episode source URLs remain open, as do detailed metadata, chronology, commercial rights and real-browser checks. No production, billing, DNS or paid changes.

---

## R4.64 — Episode source recovery and six selected runtimes

R63 verified on Cloudflare build 712c56e9-d6e1-4bb0-87de-7fa92a6e99d0, commit 6d52ef9f54655c041804ef57bee29fc85100908b, 202/202 tests, zero failures/skips, staging version bd019459-e779-42a2-a357-cfc9657fa078, 168.92 KiB upload gzip, 59 ms startup. Confirmed 328/328 title dates/schedules and 245/245 applicable title runtimes.

R64 fresh TinyFish recheck of all 27 formerly unresolved active episode URLs: 26 returned content, one timed out; 14 relevant scoped content returns and 12 limited. This is not claim-by-claim certification. Exact URL, previous status, affected episode IDs, limited evidence notes and no raw HTTP status are recorded in docs/PHASE03-EPISODE-RECHECK-R64.json. Preserve original E5 ledger as historical; current mapping is its active union with six R64 runtime additions. Apple TV UK/Canada title-specific listings give Spy Racers S2E8 23, S3E8 21 and S4E1 21 minutes. TV Guide individual listings give S5E3, S5E7 and S6E10 23 minutes; TVmaze gives 24 for all six. Select source-specific durations and explicitly retain alternate value/edition uncertainty. No prior selected field or identity changed. Historical E5 tests scoped to snapshot; current tests and route checks retained. R62 derived season date evidence pinned to E5 source facts so runtime-only additions do not mutate historical title snapshots. Expected 893/910 episode runtimes, 31 missing episode fields (3 summaries, 17 durations, 11 dates), 203 tests, CI pending. Percy Jackson, split Rebels summary, historical Apes and deeper source/chronology details remain open; no production, billing, DNS or paid changes.

---

## R4.65 — R64 regression repair and final episode summary coverage

R64 build 830496cf-9ee2-485f-999d-4c1405ddd9a3 failed 201/203 tests; R64 audit itself confirmed 893/910 runtimes and 31 missing episode fields. Correct outdated coverage expectation and historical absence assertion (retain positive check). R63 remains last verified deployment. Fresh TinyFish extraction on December 12 returned Percy Jackson S3E7/E8 individual entries in TVmaze full-series and season guides, 38 and 48 minutes respectively, with plot descriptions. Apple TV Qatar individual Rebels S1E2 listing resolves split-story summary; preserve existing combined-story date and runtime. Add original paraphrased summaries for all three; existing dates/schedule and availability qualifiers preserved. TVmaze sources are same provider, not independent corroboration. TV Guide 1974 Apes episode listings report 60-minute broadcast slots, not measured programme runtimes; do not fill historical conflicts on this basis. Expected episode coverage 910/910 summaries, 895/910 durations, 899/910 dates, 26 missing fields in two classic Apes entries (15 durations, 11 dates). Preserve original episode IDs and all earlier facts. R64 snapshot tests pinned; current source union and exception rendering checked separately. New report docs/PHASE03-EPISODE-RECHECK-R65.json. Expected 204 tests; CI pending. No production, billing, DNS or paid changes; chronology, detailed metadata and full browser/rights gates remain open.

---

## R4.66 — Historical episode reference completeness

R65 verified: Cloudflare build 444537d3-1e0e-4598-bf39-d23a5a451229, 204/204 tests, zero failures/skips, 169.44 KiB upload gzip, startup 65 ms, staging version edb08fcf-0597-410d-8a22-e0b50d25004c. R66 adds 15 source-specific durations and 11 reported dates across 23 episode records. Télé Star title-matched French listings provide 47 minutes for the 13 remaining live-action episodes, distinguished from 60-minute slots and unknown cut. The Liberator uses reported January 12 1975 UK transmission, explicitly not certified first airing; disputed December 6 1974 US listing preserved in label. Animated TVmaze title-matched dates selected with each differing TV Guide date explicitly displayed in label; no claim that either is definitive. TheTVDB individual listings provide 25 minutes for Trail to the Unknown and Mission of Mercy; the latter direct open unavailable, indexed content supports reference value only. No assumed broadcast numbering. Preserve prior facts and IDs. R65 snapshot pinned; live coverage and exception checks updated. Expected 910/910 episode summary/runtime/date/source field presence, 205 tests, CI pending. Historical accuracy conflicts remain in docs/PHASE03-EPISODE-RECHECK-R66.json, as do prior source review limitations, detailed metadata, chronology, rights and browser acceptance. No production, billing, DNS or paid changes.

---

## R4.67 — Detailed title links and coverage

R66 verified: 205/205 tests, zero failures/skips, build 039cb2bb-b7d8-4d4b-85fd-0745aebf0e57, version 5a5d73c4-a8df-489b-a934-eefd8bf89a2b, 170.20 KiB upload gzip, startup 59 ms. Primary fields complete in presence only; historical disagreements persist. R67 derives 92 distinct IMDb identifiers from previously selected title-specific Box Office Mojo or IMDb references in R56–R63; no bulk API, ratings import or fresh independent validation of every destination. Direct title links are explicitly source-matched, not certified reachable. Five MonsterVerse films receive additive director, selected cast and genre evidence from Legendary and title-specific credits listings. Existing selections preserved. Separate detailed field coverage panel for global, guide and title drilldowns; missing director, cast, genre, rating, IMDb, trailer and language fields are exposed without implying universal applicability. Direct official YouTube link validation helper requires a source; two studio-linked trailer embed attempts failed direct retrieval, so no new trailer asserted. Source rights and playback remain unverified. R63 historical snapshot pinned. Expected 206 tests; CI pending. No production, DNS, billing or paid changes.

---

## R4.68 — Individually matched film identifiers and first attributed trailer links

R67 verified: build 595eb53a-b004-4087-8372-e6383fa6b602, 206/206 tests, zero failures/skips, version e183d9c8-0588-4fe7-9fac-02fecf236483, gzip upload 172.82 KiB, 58 ms startup. Detailed baseline: 184 directors, 163 selected cast, 142 genres, 140 age ratings, 92 IMDb identifiers, zero trailers/languages. R68 directly retrieved 32 title-specific Box Office Mojo pages via TinyFish with matching titles: 11 Star Wars, 11 Wizarding World, 3 Avatar, 7 Jurassic films. IMDb list direct extraction unavailable; these are identifier matches, not independent IMDb destination verification. Adds three direct YouTube trailer links with attribution notes for Avatar: The Way of Water (indexed publisher 20th Century Studios UK), Avatar: Fire and Ash (official franchise announcement plus credited independent reporting), Jurassic World Rebirth (indexed video and corroborating reporting including KQED embed). Direct YouTube extraction unavailable or generic; playback/region not verified. Links only, no embed/rehosting. Additional selected cast/director evidence for Fire and Ash and Rebirth; preserve earlier selected fields. R67 historical snapshot pinned; R68 tests expected 124 IDs and three attributed trailer links, 207 total tests, CI pending. No production, DNS, billing or paid changes; full Phase 03 acceptance and source rights remain open.

---

## R4.69 — James Bond, X-Men and Transformers identifiers

R68 verified: Cloudflare build a5970e68-cc6b-4449-8840-4d69d7a9d316, 207/207 tests, zero failures/skips, staging version f8afac7e-fedf-40da-a0fc-13949a2ca34c, gzip upload 174.15 KiB, startup 66 ms. Detailed field baseline: directors 184, cast 164, genres 142, ratings 140, IMDb IDs 124, trailers 3, original languages 0. R69 individually retrieved and matched 46 Box Office Mojo title pages (25 Eon Bond, 14 X-Men, 7 Transformers). No direct IMDb destination verification or ratings import. Selected factual cast names for all 25 Bond titles from 23 retrieved official film archive extracts and direct web retrieval of From Russia with Love and On Her Majesty's Secret Service; existing cast selections retained. Three new attributed external trailer links: verified Marvel Entertainment indexed publisher for Deadpool & Wolverine, Universal Pictures Ireland indexed publisher for No Time to Die, indexed Transformers Rise of the Beasts trailer with Paramount and independent corroboration (direct YouTube open unavailable). Playback/region not verified, no embedding or rehosting. Expected 170 IMDb IDs, six trailers, 208 tests; exact cast coverage measured by CI, not presumed. R68 snapshot pinned; current primary field counts and title identity preserved. No production, billing, DNS or paid changes. Commercial permission and full Phase 03 remain open.

---

## R4.70 — Further film identifier matching

R69 verified: Cloudflare build a570b175-8ba4-41e3-b0fa-b5170c01af28, 208/208 tests, zero failures/skips, staging version d6cecb03-798a-4b3b-99f8-00b6119d446d, gzip upload 176.50 KiB, startup 47 ms. Actual cast coverage remains 164 because prior selections already existed; 170 identifiers and six attributed trailers. R70 matches 55 further non-season film IDs across 13 franchises. 50 individual title/year headings retrieved via TinyFish; five indexed title-specific references (Hunger Games 1–2, reboot Apes 1/3, Predator 2) separately labelled. Rejected mismatched tt0099582 (Flatliners); correct Predator 2 tt0100403 indexed reference. The Animatrix duplicate/segment ambiguity and remaining title/season matches deferred rather than guessed. No new trailer, language or cast claims. Source matched IDs do not certify direct IMDb destination availability. R69 snapshot pinned; R70 test expects 225 unique IDs, six trailers, 209 tests, CI pending. Existing title/episode identities and primary coverage preserved. No production, DNS, billing or paid changes. Full acceptance, source rights and deeper details remain open.

---

## R4.71 — Final non-season identifiers and first season-specific links

R70 verified: Cloudflare build ee42faa5-18aa-4e5b-b5a1-6726b7ecd900, 209/209 tests, no failures/skips, version f903b068-dd41-47c9-bda1-f58332fe34c8, 177.72 KiB upload gzip, 50 ms startup. Baseline tracked field presence = (4869 primary field slots + 861 detailed slots) / (4869 + 2296) = 5730/7165 = 79.97%. Equal weight per slot, not phase acceptance or all field applicability. R71 matches all 20 remaining non-season identifiers (11 direct title/year headings and nine indexed or cross-referenced title records). AFI directly links the anthology Animatrix to tt0328832; IMDb direct click returns robot verification. AFI English/Japanese language listing distinguished from Apple TV US English original audio. Select Supergirl tt8814476 supported by Box Office Mojo despite duplicate IMDb result. Introduce shared series identifier and season selector for seven Clone Wars and four Rebels entries based on indexed series episode guides; not unique season title IDs or independently verified individual destination availability. Render source-qualified language and season link labels. Expected 245/245 non-season identifiers, 11/83 season references, 256/328 total, 1 language, six trailers; 5762/7165 = 80.42% measured slots if CI passes. Historical R70 snapshot pinned; 210 tests expected. Phase acceptance remains open (chronology, scope, link/source verification, credits, release status, browser and commercial rights). No production, billing, DNS or paid changes.

---

## R4.72 — Complete reference-link field coverage and explicit outstanding detail status

R71 verified: build 761ca1e0-9a86-40fb-9e6b-0978a0e2c985, 210/210 tests, zero failures/skips, version e5c09201-b3b3-42b8-a403-568c32b4e6bd, 178.77 KiB upload gzip, startup 107 ms. Measured field presence 5762/7165 = 80.42%; no official weighted phase percent defined. R72 adds 72 remaining season reference URLs, matched from indexed individual series references; series IDs reused with distinct season selectors, no claim of unique season IDs or direct destination verification. Penguin duplicate indexed title resolved by selecting tt15435876 episode guide, duplicate noted. Historical Apes DVD sequence differs from IMDb ordering. Adds 12 source-qualified original-audio fields from directly retrieved six Apple TV series pages (series-level, not per-episode verification), and two official publisher-attributed YouTube trailer links from verified Warner Bros. and Star Wars indexed video metadata. No playback, embedding, rehosting or availability certification. All title pages expose missing tracked detail fields explicitly; existing selections, IDs and progress remain unchanged. Expected 328/328 IMDb reference URLs, 13/328 language, 8/328 trailer, 211 tests. Expected measured slots 5848/7165 = 81.62%; field slots counted equally, not all are applicable. Full Phase 03 acceptance NOT completed; user requested 100% but unresolved scope, detailed metadata, chronology certification, source retrieval, live browser testing and commercial rights cannot honestly be waived. Preserve current requirements and no production, billing, DNS or paid changes. CI pending.

---

## R4.73 — Bulk CC0 structured metadata enrichment and measured progress

R72 verified: build d67a5013-e4aa-4d59-b2c5-b297978859e1, 211/211 tests, zero failures/skips, staging version 27162ea8-cf15-4b9a-b854-0cd25886d15a, 180.83 KiB gzip, startup 58 ms. 5848/7165 measured field slots = 81.62%, all 328 IMDb references populated, 13 language fields and eight trailers. R73 confirmed Wikidata official licensing (https://www.wikidata.org/wiki/Wikidata:Licensing, structured data CC0; no media rights implied) and used 16 bounded public SPARQL queries for all 285 distinct stored IMDb IDs. All returned unique Q matches, no reported query errors; 321 catalogue candidate records, 320 language, 241 director, 222 selected cast, 245 genres and 225 US MPA rating candidates. Sources are exact item URLs; field selections are additive, only prior undefined fields, with explicit field provenance and selection limitations. Series-level language only, no series-level cast/crew/rating/genre copied into seasons. Alphabetical cast subset is explicitly not billing order. US rating jurisdiction and edition limitations labelled; no IMDb scores, image rights, third-party rehosting or independent underlying statement certification. Query ledger in docs/PHASE03-WIKIDATA-R73.json; selection tests count actual additions, preserve prior data and progress IDs. Audit now emits a reproducible tracked field count (equal weight, not full phase acceptance). Expected >=6458/7165 = >=90.13% field presence, exact value determined by CI; 212 tests expected. Full 100% phase remains open: trailer evidence, missing details, chronology, scope, rights and browser/device acceptance not waived. No production, DNS, billing or paid changes.

---

## R4.74 — Source-specific season credits, final language gaps and official studio trailer pages

R73 verified: build abfc2dbd-691b-4bdf-89fc-f7bdb89fbc15, 212/212 tests, zero failures/skips, staging version 1af2bde5-d16b-4043-9e4d-81d7a8c224dc, gzip upload 207.47 KiB, 55 ms startup. 715 fields added, 6563/7165 tracked = 91.60%; 602 unpopulated. R74 queried season entities with P527/P179 and P1545 ordinal and P31 television season; 42 linked season records, 13 candidate seasons with director/cast/genre facts. Merge only missing fields, preserve separate season item provenance. Added remaining eight qualified language fields (five Camp Cretaceous and two Pacific Rim series-level Netflix original audio references; Turbo Charged Prelude largely silent, archival dialogue caveat). Wikidata P1651/P3831 trailer-qualified candidate query returned 27 items; all 32 attempted YouTube oEmbed checks failed invalid_redirect_url; candidate ledger preserved, not treated as verified official. Instead 14 Lucasfilm title-specific direct trailer pages, one official Superman trailer page and one indexed verified 20th Century Studios YouTube trailer for Predator Badlands selected. Studio URL allowlist and exact source/evidence requirements, separate display labels, links only, no embedding/rehosting or playback certification. Expected 328/328 language field coverage, 24/328 official trailer links, >=6587/7165 (91.93%) slots before season additions; 213 tests expected, CI pending. User requests full 100%; no waiver of remaining chronology, scope, source/rights and browser acceptance. No production, DNS, billing or paid changes.

---

## R4.75 — Episode-linked season credits, official trailer expansion and external staging retrieval

R74 verified: build d1e0b3fc-0d47-4a70-8d87-afd56b73c393, 213/213 tests, no failures/skips, version 969bb08e-a27a-43d5-92cd-59f32d349a3a, 209.58 KiB gzip upload, 59 ms startup. 6602/7165 tracked slots = 92.14%; 563 missing. R75 queries Wikidata episode entities linked through P4908 to exact series/season ordinals, records 26 candidate season records (26 director and 12 cast candidates), one batch timeout; select missing credits only and label partial evidence with source episode record counts and item URLs. No propagation of entire-series credits. See docs/PHASE03-EPISODE-CREDITS-R75.json. Seven new trailer references: Final Reckoning, Alien Romulus, live-action How to Train Your Dragon, John Wick Chapter 4, Ballerina, Fast X and Dead Reckoning. Studio exact route validation extended to Lionsgate, Fast X official website and Paramount Plus dedicated trailer routes. Indexed vs retrieved limitations noted; no playback or rehosting. Seven staging routes independently returned expected text content; prior external retrieval blocker resolved for tested routes, no raw HTTP status or interactive/visual/browser-device acceptance. See docs/PHASE03-STAGING-SMOKE-R75.json. Expected at least 6609/7165 field slots (92.24%), 31 trailer references, exact added credits measured by CI; 214 tests expected. Full Phase 03 acceptance remains open; missing evidence, scope and chronology not waived. No production, billing, DNS or paid changes.

---

# Preserved R3 register and historical appendices (verbatim)

The entire source R3 follows. Read its requirements and acceptance criteria as inherited by R4. Its old progress numbers, score and next-step recommendation are historical where R4 provides newer evidence. Its R1/R2/audit appendices remain archival and do not reactivate superseded constraints. The original uploaded V2 audit/conversation, R1, R2 and brand instruction were compared with R3 appendices A–D and match after trimming surrounding whitespace; the supplied original conversation ends mid-sentence and is preserved without inventing missing text.

# Cineorder.Top V3 — Living Master Requirements, Audit & Progress Register

**Revision:** R3 | **Updated:** 2026-12-11 | **Status:** V3 staging development, not approved for production  
**Owner:** Cineorder.Top | **Budget:** $0 additional operating cost within lawful free tiers (existing domain renewal excluded)  
**Purpose:** The single active planning reference for every future Cineorder upgrade. Preserve all source requirements, track actual implementation, prevent regressions and never silently drop a requested feature.

## 0. How to use this document

- R3 supersedes R1 and R2 as the active requirements register. The historical documents and original audit/conversation are reproduced in the appendices for completeness; they are not additional active instructions when superseded here.
- Source precedence: latest explicit owner decision > earlier owner decision > agreed requirements > assistant recommendations. A test or deployment log is evidence of implementation, not a new owner instruction.
- Status definitions: **DONE-STAGING** = evidenced in staging or its successful build/tests; **PARTIAL** = implemented only for some scope or tests; **OPEN** = not evidenced complete; **BLOCKED** = depends on an unresolved permission/resource; **OPTIONAL** = previously proposed, not committed to final scope; **SUPERSEDED** = historical instruction no longer active. Do not mark a feature complete merely because code was written or a tool is available.
- Keep every new idea in the register with ID, date, owner approval state, acceptance criteria, dependencies, implementation/test evidence and next action. Never delete earlier decisions without a change record. Do not store passwords, OTPs, recovery codes or secret API credentials in this file.
- Work in small owner-guided steps. Before any real changes, read this register and check the latest approved scope and actual repository/deployment state. After each step, update status and evidence. Preserve previous release and a recovery path.

## 1. Active owner decisions and hard constraints

| ID | Requirement | Status |
|---|---|---|
| OWN-01 | The exact upper-left brand name on every page is **Cineorder.Top**. | Confirmed; staging brand tested |
| OWN-02 | Commercial website, intended to earn income after it reaches a good quality level. Monetization method not yet chosen. | Confirmed |
| OWN-03 | $0 additional operating cost; use only genuinely free and commercially permissible services within quota. Existing domain renewal separate. Do not enable paid products, paid upgrades or billing-dependent features without explicit owner approval. | Confirmed |
| OWN-04 | No artificial 74/75 physical HTML file cap. The original cap was withdrawn in R2; follow actual Cloudflare limits and use efficient reusable templates. | Confirmed; supersedes R1 |
| OWN-05 | Rich, comprehensive information about each covered movie, TV series, season and individual episode. | Confirmed; partial |
| OWN-06 | Give **every** universe its own immersive world-specific feeling, not just a recolored common page. Retain a coherent accessible site shell and tracking controls. | Confirmed; partial |
| OWN-07 | Keep the live V2 website available; protect existing viewing history, watchlists, orders, IDs and preferences. | Confirmed |
| OWN-08 | V3 work is staging-only until owner explicitly approves production. Do not modify production, DNS, old repositories or enable paid services. | Confirmed Dec 9; ongoing |
| OWN-09 | Guide preparation and development one step at a time; owner can add ideas at any time. Maintain a living master file and do not lose older shortcomings or preparation tasks. | Confirmed |
| OWN-10 | Aim for the highest achievable quality across content, UI, technical reliability, search, personalization, SEO and operations, not a cosmetic upgrade alone. | Confirmed objective |

Cloudflare limits recorded in R2 (not freshly verified here): Pages Free 20,000 total deployed files per site, 25 MiB per asset, 500 builds/month, 100 projects/account. The current staging deployment is Workers, so apply the limits of the actual selected product, not Pages limits indiscriminately. Check official quotas before deploying or changing architecture. Reference: https://developers.cloudflare.com/pages/platform/limits/

## 2. Evidence and current milestone (2026-12-11)

### 2.1 Sources and limitations

- `Cineorder-v2.0 (3).zip`: version 2 source baseline previously audited; `Cineorder-v1.0.zip`: older migration reference. The historical audit below is not a fresh inspection of the production website.
- `Pasted text.txt`: complete available V2 audit, initial V3 preparation proposal, user decisions and roadmap. Last sentence is truncated in the supplied source.
- `Cineorder_V3_Master_Requirements(1).md`: R1; `Cineorder_V3_Master_Requirements_R2.md`: R2, authoritative removal of HTML cap; `pasted.txt`: exact brand wording.
- Recovered prior project conversation records dated Dec 9–11: staging-only authorization, private GitHub repository, milestone/backup reports. These are historical reports, not a new direct account inspection.
- `cineorder-v3-staging.production.ea3fbc2f-3898-47fb-a073-6504bdb8b8ec.build.log`: retrieved from Library and read in full; 446 lines, timestamp 2026-12-11 13:15–13:16 UTC. Strongest available staging build evidence and newer than the earlier favicon-pending report. No live browser smoke test or fresh repository/settings inspection was performed in this document-writing task.
- The word `production` in the log filename and Vite build mode does not authorize public production deployment. The logged Worker name and URL explicitly identify staging.

### 2.2 Milestone timeline

| Date | Event/evidence | Status |
|---|---|---|
| Dec 7 | V2 audit: 35 pages, 28 franchise destinations (27 local + external Marvel), 250 watchable entries, 76 TV seasons; 55/100 subjective baseline. | Historical |
| Dec 7 | Commercial model, detailed title/episode data, themed universes, initial 74-file cap then withdrawn in R2; exact brand. | Confirmed |
| Dec 9 | Staging only; production, DNS, old repositories and paid services prohibited from changes. | Active constraint |
| Dec 11 earlier | Private GitHub `cineorder-v3`; reported commit `aba8e246` with 27/27 universe enrichment, 31/250 title metadata, 152 episode routes and 13 Daredevil episodes; 35/35 tests passed in that build. | Historical intermediate snapshot |
| Dec 11 earlier | Step 12.7.9.7: reported commit `a4629f9`; manual backup verification 9 watched, 1 saved, 2 orders, valid JSON and recovery available. Staging traffic 100%, no extra bindings, Logpush disabled; no production/DNS changes reported. | Historical intermediate snapshot |
| Dec 11 earlier | `/favicon.ico` 404 identified; local gold icon, route/fallback and regression test prepared; deployment then pending. | Superseded by later build evidence |
| Dec 11 13:16 UTC | Later build: 64/64 tests passed, Vite build and staging deploy succeeded, including favicon regression. | DONE-STAGING; live HTTP recheck still desirable |

### 2.3 Latest verified build facts

- Staging URL: https://cineorder-v3-staging.cineorder-top.workers.dev
- Worker: `cineorder-v3-staging`; version ID `891c34c1-c6a9-4491-979f-58d3b868dbd3`.
- Node.js 22.24.0; Bun 1.4.4; Vite 8.0.0; `@cloudflare/vite-plugin` 2.0.0; `cf` 1.0.0. Build `npm test && npm run build`; deploy `npm run deploy` (`cf deploy --prebuilt`). These describe the logged staging implementation, not a mandate to use these versions forever.
- Tests: 64 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo. 17 modules transformed. Bundle 228.74 kB (gzip 55.49 kB); Worker upload 223.38 KiB (gzip 54.31 KiB); startup 24 ms. These are build/runtime figures, not measured end-user performance.
- Exact latest Git commit is not identified by this build log. Do not assume the earlier `a4629f9` is the deployed commit. Verify it from GitHub/Cloudflare when continuing.

### 2.4 Implemented staging scope evidenced by regression tests

| Area | Evidence in latest log (test numbers) | Scope/status |
|---|---|---|
| Local progress and migration | 1–7, 14–15, 29–44, 54–57: preservation of legacy data until explicit mutation, separate reversible episode tracking, advanced export/merge/reset/recovery, unknown ID/field retention, invalid/corrupt backup handling, stale preview and quota failure safeguards, legacy fixtures, cross-tab refresh, custom route recovery. | DONE-STAGING for tested scope; cross-device cloud sync and all real-world browser migration not proven |
| Catalogue continuity and expansion | 8–9, 15–18, 20–25, 27–28, 61–62: preserved IDs; Percy film/TV adaptations distinct, 3 TV seasons and 24 episode references; Clone Wars 133 episodes plus film official order, names and stable IDs; Daredevil S1 13 separate references; all existing local universes enriched; 255 baseline IDs preserved plus 20 new source-linked titles in a later test batch. | PARTIAL: comprehensive coverage not finished; counts are test scopes, not a fresh full catalogue count |
| Design and identity | 10–13, 58, 64: distinct decorative cinematic artwork for all local universes, shared responsive CSS and controls, 3:1 interactive border contrast on both theme surfaces, exact brand, favicon and fallback. | PARTIAL: original decorative artwork is not verified authentic film imagery; full world-specific design and accessibility/device audit remain |
| Watch orders | 16, 18, 25, 51–57: official Clone Wars episode order, Terminator/Ghostbusters branch routes, 33 studio release/story orders preserve inherited IDs/sequences, custom route builder with labels/progress/recovery, unknown runtime excluded from totals, no unjustified canon claims. | PARTIAL: inherited sequences are not proof of factual accuracy of all orders |
| Search and discovery | 26, 45–50: local personalization excludes completed/paused titles, all guides/titles/episodes indexed without duplicate IDs, exact/alias relevance, bounded typo matching, multiword episode search, filters and sourced people search, pagination and hostile input escaping. | DONE-STAGING for tested functions; full alternate titles, people data, trends/history, Marvel local indexing remain open |
| Infrastructure and safety | 19, 58–64: staging protections, health, unknown paths/write methods rejected, inherited routes/legacy pages/local search/robots/assets, local favicon. | DONE-STAGING for tested functions; production SEO/security/monitoring and owner approval still open |

### 2.5 Current situation and estimated quality score

This is a **proposed weighted planning assessment**, not a measured percentage of completed tasks, not a live audit, and not a promise of perfect software. The baseline V2 score of 55/100 came from a different subjective rubric. The new estimate scores staging against the complete V3 vision, so the difference is directional rather than a mathematically exact improvement.

| Domain | Maximum | Estimated points | Reason |
|---|---:|---:|---|
| Infrastructure, reliability and regression testing | 15 | 13 | Isolated deployment and strong automated regression coverage; full security and performance/operations validation pending. |
| Local tracking, backups and UX tools | 15 | 12 | Safe progress, episode tracking, custom routes and recovery tested; wider real-world testing and features pending. |
| Watch orders and chronology | 15 | 10 | Selected official/branch orders and many inherited routes; every order not editorially verified. |
| Catalogue breadth, detail and factual verification | 15 | 7 | Meaningful enrichment and episode expansion, but comprehensive fields and universe scope remain incomplete. |
| Visual design and accessibility | 10 | 8 | Distinct artwork and responsive shell; authentic licensed media, deep universe-specific themes and complete accessibility audit remain. |
| Search and discovery | 10 | 8 | Relevant fuzzy search, pagination, filters and personalization tested; incomplete source fields and external catalogue. |
| Production SEO and indexing | 7 | 3 | Route foundations and robots tests; structured metadata, indexability and full production audit not established. |
| User accounts and cloud synchronization | 5 | 0 | No evidence of complete deployed account/cloud sync feature. |
| Commercial licensing, operations and launch readiness | 8 | 2 | Commercial intent and staging isolation confirmed; image/data permissions, support, analytics, admin/update workflows and launch approval remain. |
| **TOTAL** | **100** | **63** | **About 63/100, with uncertainty; functional staging platform, not commercially complete.** |

Suggested uncertainty band: 55–70/100 depending on how much weight is placed on licensed media, catalogue depth, and untested real-world quality. Production V2 remains the previously audited 55/100 baseline until separately re-audited. Passing 64/64 tests is 100% of that test suite only, not 100% of the project. A score of 100 means all agreed scope and release gates have evidence, not infinite worldwide catalogue coverage or zero possible future bugs.

## 3. Historical V2 baseline and outstanding audit traceability

The audit in Appendix A preserves all 12 original sections, priorities, exact counts, limitations and examples. The following register maps all of those shortcomings into active requirements; anything not evidenced remains open. Priority labels are recommendations, not new owner decisions.

### 3.1 Catalogue and editorial (CAT)

- [ ] CAT-01 Expand beyond the 27 local guides and external Marvel destination. Decide Marvel integration versus separate site, including its own origin and progress migration. Do not modify the separate site without authorization. **OPEN**.
- [ ] CAT-02 Support every included continuity's films, TV, seasons, episodes, animation, specials, crossovers and editions; disclose deliberate exclusions. **PARTIAL**. Specifically revisit Indiana Jones television; X-Men TV spin-offs; Alien/Predator crossover films; Defenders later MCU continuations; Transformers separate continuities. Preserve separate Percy adaptations. For Sonic or other new universes, consider phase-by-phase animation/live-action release orders as a candidate (not a confirmed site inclusion).
- [ ] CAT-03 Replace all generic/incorrect descriptions with original, spoiler-aware descriptions. V2 had 156/250 generic descriptions (79 season + 77 chapter; 62.4%); 94 other descriptions. Verify progress on every entry, especially animation incorrectly described as seasons. **PARTIAL**.
- [ ] CAT-04 Detailed individual movie, TV series, season and episode routes; synopsis, exact dates/region where verified, language, genres, duration, age ratings/region, cast/crew, identifiers, credits, alternate titles, trailer, editions, post-credit guidance, source/last-verified date, explicit missing fields. **PARTIAL** (routes and selected metadata evidenced).
- [ ] CAT-05 IMDb direct title links and official direct trailer links when verified; replace generic IMDb/YouTube search links (250 each at baseline); distinguish external search fallback. Ratings must be licensed and correctly labelled; streaming availability by country only from permitted reliable sources. **OPEN/PARTIAL**.
- [ ] CAT-06 Exact release dates rather than only year, upcoming/released/delayed/unknown state, release radar/calendar, sources, scheduled rechecks and last-verified dates; distinguish region, platform and event type. **OPEN/PARTIAL**.
- [ ] CAT-07 Original editorial articles/news, author/editorial profiles, sources, corrections policy and transparent inclusion/canon policy. No fabricated facts or claims. **OPEN**.

### 3.2 Watch orders and runtime (ORD)

- [ ] ORD-01 Verify every inherited release and chronological order; resolve approximate placements, cite trustworthy references (12 baseline guides lacked supporting editorial references; examples X-Men, Indiana Jones, Transformers, Alien, Predator, Matrix). Separate different timelines; explain each placement and uncertainty. **PARTIAL**.
- [ ] ORD-02 Canon/non-canon, essential/optional, alternate cuts, recommended order, timeline-specific and cross-universe orders; use clear definitions and do not imply official status for editorial routes. **PARTIAL**.
- [ ] ORD-03 Custom orders, reorder/remove title-specific accessible controls, preserve IDs and preferences, export/merge/reset/recovery. **DONE-STAGING tested**, final cross-device validation open.
- [ ] ORD-04 Accurate total marathon/runtime estimates; distinguish known subtotal from full total, exclude unknowns and double-counted season/episode rows; provide viewing duration where reliable. **PARTIAL**.

### 3.3 UI/UX and discovery (UX)

- [ ] UX-01 Distinct, immersive design for every universe; centralized theme engine for palette, typography, decorations, animations, visual effects, timeline styling and original/licensed artwork; common layout controls and accessible fallback. **PARTIAL**.
- [ ] UX-02 Authentic movie posters, episode thumbnails, actor photos and cinematic backgrounds only when commercially cleared. Original artwork fallback clearly decorative, responsive images, sizes, lazy loading and missing image fallbacks. **BLOCKED** for comprehensive authentic assets.
- [ ] UX-03 Individual title views, poster grid, compact list, interactive visual universe maps and graphical title connections; explore continuities interactively; spoiler controls. **PARTIAL** for details; map/grid completeness open.
- [ ] UX-04 Homepage featured upcoming releases, discovery, local personalized suggestions, continue-watching by recent activity (not catalogue order), useful empty states. **PARTIAL**.
- [ ] UX-05 Mobile layout prioritizes timeline instead of long preceding sidebar; responsive desktop/tablet/mobile layouts, keyboard access, focus, meaningful labels, contrast, reduced motion, no intrusive effects. **PARTIAL**, automated evidence not full audit.
- [ ] UX-06 Brand name, approved logo, favicon, original design system, dark/light themes, title/universe-specific sharing art. **PARTIAL**, exact brand and favicon tested; logo approval and full social asset coverage open.

### 3.4 Progress, accounts and personalization (USR)

- [ ] USR-01 Preserve local-first guest functionality; optional registration, sign-in, personal profiles, cross-device sync and conflict handling after approved secure backend. **PARTIAL/BLOCKED** for cloud.
- [ ] USR-02 Watched/watching/planned/paused/dropped; season and episode-level separate reversible progress, viewing history, hours watched, statistics, activity charts, achievements. **PARTIAL**.
- [ ] USR-03 Watchlists, personal collections, custom routes, optional opt-in shareable lists/public profiles, privacy controls. **PARTIAL**.
- [ ] USR-04 Safe versioned backup/import/export (merge and replace), clear previews and reset warnings, data recovery/undo, no silent overwrite on corrupt/null data, write failure feedback, cross-tab updates without reload, stable legacy ID migration. **DONE-STAGING for tests**, production-origin migration remains gated.
- [ ] USR-05 Account data export/deletion, permissions, abuse prevention, server-side validation, no public visibility by default, no credentials exposed. **OPEN** for account system.

### 3.5 Search (SRC)

- [ ] SRC-01 Typo-tolerant fuzzy search, exact and relevance ranking, year/type filters, actor/director search on sourced fields, alternate titles/aliases, pagination beyond first 40, all local guide/title/episode coverage. **DONE-STAGING for implemented search functions**, data completeness partial.
- [ ] SRC-02 Optional search history and trending suggestions with privacy controls; local Marvel search only if integration approved. **OPEN/OPTIONAL**.

### 3.6 Architecture and V2 code defects (TECH)

- [ ] TECH-01 Single canonical catalogue model; remove JS/HTML duplicate content; reusable server-rendered or static-generated indexable routes, stable IDs and scalable data updates, no artificial file cap. **PARTIAL**: dynamic SSR/route tests evidenced; full duplication audit open.
- [ ] TECH-02 Database/auth decision and admin dashboard, update pipelines, versioned migrations, audit logs and backups. Avoid loading whole catalogue on every page; static/cached delivery when practical; monitor actual free quotas. **OPEN/PARTIAL**.
- [ ] TECH-03 Fix `v2.js` null/corruption handling, incorrect storage success, cross-tab reload, relevance sorting, inefficient reordering on filter/check changes, catalogue-order resume, animation descriptions, outdated V1 privacy metadata, unlabeled universe search. **PARTIAL**: storage, relevance, cross-tab and discovery tests exist; specific remaining items require targeted verification.
- [ ] TECH-04 Automated regression, documented build/deploy, staging and rollback; custom 404, security headers and CSP, safe methods, bot/rate limit protection, observability. **PARTIAL**: 64 tests and staging deploy evidenced; full operational validation open.
- [ ] TECH-05 PWA manifest, service worker and safe offline mode where useful; avoid stale or unsafe user data. **OPTIONAL/OPEN**.

### 3.7 SEO and operations (OPS)

- [ ] OPS-01 Preserve V2's 35 canonical URLs, sitemap and robots.txt; map legacy URLs to new routes/redirects, generate indexable detail pages, correct canonical and social metadata. Staging must remain non-indexable; production behavior separately verified. **PARTIAL**.
- [ ] OPS-02 Appropriate JSON-LD Movie/TVSeries/TVEpisode/BreadcrumbList, sitemaps with accurate modification dates, original descriptions, title-specific social images (25/35 pages used Star Wars artwork in V2), verified dates and authors. **OPEN/PARTIAL**.
- [ ] OPS-03 Contact page/email, feedback, error reporting, privacy policy, terms/disclaimer, source credits, copyright/takedown and correction processes. Preserve existing legal pages and correct V1 references. **OPEN/PARTIAL**.
- [ ] OPS-04 Search Console, privacy-conscious free analytics, quota monitoring and operational incident/rollback plan. **OPEN**.
- [ ] OPS-05 Optional newsletter, release notifications, multilingual features and moderated community features. Keep backlog even if deferred for free-tier capacity. **OPTIONAL/OPEN**.
- [ ] OPS-06 Monetization approval and commercial licence register for every metadata source, image, font, icon, trailer and other asset; consent/privacy and ad/affiliate policy review before revenue features. **BLOCKED/PARTIAL**.

## 4. Full preparation checklist (21 original items, updated statuses)

This retains the original 21-item structure. A check means the named preparation item has evidence; partial work is explicitly distinguished. The original proposals are revised for the owner's commercial model.

| # | Preparation item | Current status / next action |
|---|---|---|
| 01 | Cloudflare Free account and Cineorder domain | PARTIAL: staging Worker deployed; verify production/domain config and plan read-only, without changes. |
| 02 | GitHub account | DONE for repo existence per prior report; confirm owner/recovery access and permissions if needed. |
| 03 | Private source repository | DONE-STAGING: `cineorder-v3` reported private; verify branch/latest commit and rollback baseline. Never alter old repos. |
| 04 | Movie metadata/API access | OPEN/BLOCKED: original TMDB account proposal superseded; choose lawful commercial data sources before depending on them. |
| 05 | Supabase Free project | OPEN: candidate only; decide whether needed, confirm quotas, no paid setup. |
| 06 | Google sign-in | OPEN/OPTIONAL: OAuth credentials only if auth plan approved. |
| 07 | Cloudflare Turnstile | OPEN/OPTIONAL: add where appropriate for forms/auth and after approval. |
| 08 | Google Search Console | OPEN: production only when authorized; no staging indexing. |
| 09 | Cloudflare Web Analytics | OPEN: evaluate free/privacy-respecting integration. |
| 10 | Public contact email | OPEN: owner to provide/approve. |
| 11 | Approve official logo/redesign | PARTIAL: favicon exists and tested; final brand assets need approval. |
| 12 | Brand name and identity | DONE for exact name; visual identity/theme approvals ongoing. |
| 13 | Decide commercial/non-commercial | DONE: commercial, future revenue. |
| 14 | Marvel website integration | OPEN: choose merge/link strategy; source and cross-origin progress migration if approved. |
| 15 | Catalogue inclusion/canon rules | PARTIAL: selected branch and episode work; comprehensive policy approval pending. |
| 16 | Preserve V2 source backup | PARTIAL: V1 and V2 archives available; confirm latest production baseline and immutable recoverable copy. |
| 17 | Preserve existing watch progress | PARTIAL: strong tested migration/recovery; production migration not approved or verified. |
| 18 | Separate V3 testing environment | DONE-STAGING: isolated Workers URL, deployment succeeded. |
| 19 | Required development plugin connections | PARTIAL: GitHub/Cloudflare workflow evidenced; check permissions and other integrations only as needed. |
| 20 | API permissions and free-tier limits | OPEN/BLOCKED: commercial data/image license checks, actual usage and quotas. |
| 21 | Final V3 feature scope | OPEN: living requirements exist; final release scope/acceptance gates not owner-approved. |

Preparation is no longer merely at the original GitHub step: staging development is underway. Some account and legal preparation tasks remain unfinished. Do not artificially restart completed work or open all candidate accounts at once.

## 5. Resources, services, APIs and responsibility

### 5.1 Commercial-first source strategy

| Candidate/source | Intended use | Rule/status |
|---|---|---|
| Original Cineorder editorial database | Watch orders, continuity classification, original summaries, curated relationships | Primary original value; cite evidence and track uncertainty. |
| Wikidata | Structured factual data and external IDs | CC0 candidate, verify field quality; separate image rights. |
| TVmaze | TV shows, episode/season facts, air dates | Public API without key per original plan; CC BY-SA conditions including attribution/share-alike; verify current terms and compatible data use. |
| Wikimedia Commons | Images when suitable | Evaluate individual image license/attribution, commercial and trademark/personality restrictions as applicable. |
| Official studio/network announcements | Release dates, canon and timeline evidence | Research/reference; no automatic right to reproduce artwork or copied descriptions. |
| Official YouTube trailer embeds | Verified trailers | Follow platform/embedding terms; do not download or rehost without permission. |
| TMDB | Rich movie/TV metadata, posters, backdrops, trailers, cast, ratings, runtimes, releases, episodes, synopses, translations, collections, watch providers | Original free non-commercial proposal SUPERSEDED. Do not use for the commercial site absent explicit suitable permission/license at acceptable cost. |
| IMDb / other rating or provider services | External identifiers, ratings, streaming info | Direct links where appropriate; API/data redistribution/commercial rights require verification. No unauthorized scraping or fake values. |
| GitHub Free | Private source repo, versioning, CI, backups | Current staging workflow reported; verify current free quotas. |
| Cloudflare Free Pages/Workers | Hosting/CDN, staging, backend where needed, caching/security/analytics | Current staging Workers stack; monitor limits, avoid billing. |
| Supabase Free | Potential auth, database, cloud watch progress | Candidate, not approved/deployed in evidence; verify commercial suitability and current limits first. |
| Google Cloud/Sign-in & Search Console | OAuth and SEO | Candidates; owner-controlled setup, credentials protected. |
| Turnstile | Bot/form protection | Free candidate; use after design/owner approval. |

No single reliable API supplies every correct chronological watch order; editorial research and references are required. The main unresolved resource is a comprehensive, commercially permitted authentic poster/backdrop provider at zero additional cost. Use original/licensed decorative fallbacks rather than assume that a publicly viewable image is commercially reusable. Maintain a licence register with source URL, rights holder, license version, date checked, permitted usage/redistribution/caching, attribution, restrictions and affected assets/fields.

### 5.2 What the owner needs to supply or approve

- Owner-controlled email and recovery access; approve relevant service connections rather than share passwords, OTPs or keys.
- Latest production source if newer than uploaded V2; approved Marvel source if merging; approved official logo/brand assets if preserving them.
- Commercial direction confirmed; choose exact monetization method later, public support email, catalog inclusion/canon policy, design/theme approvals and final release scope.
- Real-device testing/feedback and final production approval. The developer/assistant can prepare code, original design, research, documentation, tests and staging deployment only with available tools/permissions.

### 5.3 Assets and division of work

- Developer/assistant: open-source icons and freely commercially licensed fonts, original logo/favicon proposals, loading/animated UI elements, universe relationship diagrams, decorative and sharing artwork, accessible design system and responsive assets. Verify licensing and owner approval.
- Licensed data integration (not manual mass downloads): authentic posters, cinematic backdrops, actor pictures and episode thumbnails where commercial rights permit. Keep responsive/lazy loading and graceful fallbacks. Owner need not manually collect thousands of images.
- Use owner-provided assets only when they have appropriate commercial usage rights; keep provenance.

### 5.4 Plugins and connections

Essential as needed: GitHub (source), Cloudflare (infra), browser (actual functional testing), Supabase (only if chosen for auth/data). Useful: Context7 (current docs), Figma (design), Firecrawl (research), optional Adobe/Canva (assets), Ahrefs/OpenSEO (SEO). Availability does not prove connection or account permissions. Do not buy subscriptions or paid plugins as part of this $0 plan. Use the minimum necessary integration for each step.

### 5.5 Budget and free-tier safeguards

Target monthly additional cost $0 for eligible free hosting, GitHub, permitted metadata, chosen auth/db, icons, fonts, search console, analytics, sign-in and bot protection. Existing domain renewal excluded. Earlier plan listed Workers Free 100,000 requests/day and Supabase Free 500 MB DB, 50,000 auth MAU, possible inactivity pause; these are historical planning values, not refreshed current quotas or a guarantee. Cloudflare static asset rules differ by product. No unlimited/forever-free guarantee. Before activating any candidate, verify terms, request/build/database/bandwidth limits, email/auth limits, inactivity rules and billing settings; define quota headroom and safe degradation. Never enable paid features automatically.

## 6. Universe theme direction (owner idea, illustrative concepts)

| Universe | Proposed visual direction (not final asset approval) |
|---|---|
| Wizarding World | Magical light, parchment, ancient architecture, elegant typography, gold accents. |
| Percy Jackson | Greek architecture, ocean blue, mythological symbols, lightning. |
| Middle-earth | Ancient maps, forest greens, bronze, epic medieval landscape. |
| Star Wars | Galactic environment, futuristic interface, starfields, luminous accents. |
| The Matrix | Digital rain, monochrome green, cyberpunk and terminal-inspired elements. |
| MonsterVerse | Massive scale, scientific radar, atmospheric environments. |
| Every other universe | Individual research and theme palette/type/imagery/icon/motion/timeline treatment; not merely the same page recolored. |

Shared accessible navigation, tracking behavior and typography hierarchy are non-negotiable. Respect contrast and reduced-motion preferences; use original/licensed artwork, not assumed franchise rights. The staging regression confirms distinct decorative artwork for all current local universes, not final owner approval of all designs.

## 7. Architecture and release acceptance (proposed implementation criteria)

- Current evidence: Vite/Cloudflare Workers SSR staging, local-first client progress, dynamic routes, version-controlled catalogue and automated test pipeline. Final database/auth and production architecture remain open.
- Reuse templates for universe, movie, series, season and episode routes; stable unique IDs separate from display slugs. Possible paths from initial plan: `/universe/wizarding-world`, `/universe/middle-earth`, `/movie/interstellar`, `/movie/harry-potter-2001`, `/series/percy-jackson`, `/series/percy-jackson/season/1`, `/series/percy-jackson/season/1/episode/3`. These examples are illustrative, not asserted live route paths. Preserve existing paths and implement safe redirects after inventory.
- Catalogue validation: no duplicate IDs, broken parent relationships, missing references without explicit status, impossible release dates, unsupported canon claims, or double-counting of film/season/episode runtime. Store data provenance and date of verification; explicitly label disputed and incomplete fields.
- Progress validation: V1/V2 fixture round trips; migration never silently overwrites; merge/replace previews, explicit reset scope, recovery snapshots, corrupt/null/storage-quota failure safeguards, cross-tab repaint and no accidental episode/season double mutation. Test on separate origin and explain that localStorage is origin-bound. Cloud sync, if approved, requires secure conflict/deletion/export handling and RLS/equivalent permissions.
- UI QA: keyboard navigation, labels for every reorder/remove control, contrast, focus, reduced motion, mobile timeline order, desktop/tablet/mobile layout, real-browser and device tests, no blocking errors. Preserve guest tracking and theme toggles.
- SEO: staging noindex protections preserved; production canonical and sitemap/robots/JSON-LD verified only when authorized; unique descriptions/social metadata; no fabricated ratings. Validate redirects and existing links.
- Security: secrets server-side, least privilege, dependency review, security headers/CSP, safe methods, rate limits and form protection where applicable; no unintended external writes or paid binding. Verify actual deployment configuration, logs, error handling and quota headroom.
- Commercial/legal: only approved source assets/data, attribution, takedown/contact, privacy/terms, consent where needed, ads/affiliate approval separately. Missing data is shown transparently, never fabricated.
- Release gate: document test run and version, smoke-test approved staging, validate editorial coverage and outstanding blockers, obtain owner acceptance, prepare backup and rollback plan; **do not deploy to production or modify DNS/old repos without explicit owner approval**.

## 8. Roadmap and next action

Original 14-step preparation roadmap is preserved in Appendix A. The current execution order below is a proposed continuation, not a new binding owner instruction.

| Phase | State | Next deliverables |
|---|---|---|
| Business model and initial requirements | Established | Keep living register and decision log current. |
| GitHub and separate Cloudflare staging | Established with reported repo and verified log | Record exact latest commit, build/version and immutable V2 baseline; no production/DNS changes. |
| Legacy data protection and core staging functions | Substantial staging work, ongoing validation | Confirm latest staging smoke results including favicon, document migration/recovery evidence and known limitations. |
| Editorial and catalogue expansion | In progress | Publish coverage metrics per universe/title/episode; fix missing information, verify dates and all orders, separate continuities, replace remaining generic descriptions, expand approved universes. |
| Media licensing and immersive design | Partially implemented / rights blocker | Identify lawful commercial sources, improve original theme assets and verify attribution. |
| Account/auth/backend and sync | Pending decision | Evaluate candidate services and capacity; implement only approved free architecture. |
| SEO, legal, security and operations | Pending/partial | Complete admin/update flows, testing, source rights, support and indexing readiness. |
| Final acceptance and release | Not approved | Owner review, remaining blockers resolved or explicitly deferred, migration/rollback plan and explicit production authorization. |
| Monetization and ongoing improvement | Future | Separate approval and licence/consent review; maintain $0 target. |

**Recommended immediate next step:** record the successful 64-test staging build as the latest milestone, verify its exact Git commit and `/favicon.ico` live staging response with no changes, then continue the incomplete editorial/coverage and commercial media work. Do not redo the earlier GitHub account question, or treat the full project as completed because the build passed.

## 9. Decisions still required / blockers

- Comprehensive free commercial authentic posters/backdrops and rich metadata: not confirmed. TMDB non-commercial access is not an approved solution. Source terms, attribution and coverage need verification.
- Final backend/auth and cross-device sync architecture, actual quota and email limits, ownership and account recovery.
- Marvel integration strategy, cross-origin migration, exact inclusion/canon rules, design/logo approval, monetization method, final V3 feature scope and release criteria approval.
- Full editorial validation, source-linked fields, episode completeness, real-browser/device testing, SEO and production security/operations readiness.
- Latest staging build log confirms tests and deploy, but exact commit, live favicon HTTP result and complete manual test matrix need correlation. No fresh live-site or account inspection in this document task.
- Score and phase order are assistant estimates/proposals, not owner-confirmed measurements. A full commercial catalogue at zero cost may require clearly limited coverage rather than unavailable or unlicensed assets.

## 10. Change history and ongoing idea intake

| Revision | Change |
|---|---|
| R1 (Dec 7) | Initial master: commercial, $0, immersive themes, detailed catalogue, 74-file cap. |
| R2 (Dec 7) | Owner withdrew HTML cap; actual hosting quotas apply. Exact Cineorder.Top wording retained. |
| Dec 9 authorization | Staging-only scope; no production, DNS, old repository or paid-service changes. |
| R3 (Dec 11) | Consolidated original audit, 21 preparation items, all earlier proposals, R1/R2 decisions, recovered milestone history and latest 64-test successful staging build. Added traceable statuses, proposed 100-point planning assessment and acceptance criteria. |

New requirement template: `ID | date | owner wording | confirmed/proposed | priority | dependency | acceptance criteria | staging evidence | production approval | next action`. Add new owner ideas without dropping historic ones. Do not reapply superseded constraints.

## Appendix A — Original V2 audit and V3 preparation conversation (verbatim available source)

Historical text follows. It contains old proposals (including TMDB free non-commercial usage, the temporary HTML cap, the original GitHub step and earlier memory limitations). These are preserved for completeness, not reactivated. The last sentence is truncated in the supplied file.

````text
Cineorder.top V2.0 — Shortcomings Audit
I reviewed your latest uploaded Cineorder-v2.0 (3).zip, not version 1.0.

Version 2.0 has expanded significantly, but there are still shortcomings preventing Cineorder from becoming a comprehensive, professional movie-universe platform.
Website pages35
Franchise destinations28
Watchable entries250
TV seasons76
1. Major content shortcomings
Shortcoming	Priority
Only 27 locally hosted franchise guides	High
Marvel is a separate external website	High
No individual movie information pages	High
No individual episode tracking	High
Incomplete coverage of connected universes	High
No essential vs. optional viewing classification	High
No detailed canon and non-canon classification	High
No alternative or customized watch orders	Medium
No comprehensive upcoming-release calendar	High
No movie runtime or total marathon duration	Medium
No cast, director or rating information	Medium
No country-specific streaming availability	Medium
Generic movie descriptions
This is a confirmed content problem in V2.0. I counted the descriptions inside assets/data.js.
Quality of title descriptions
62.4%
of entries use one of two generic descriptions
Track this season as one viewing entry.
79
Track this chapter of the franchise.
77
Other descriptions
94
156 of the 250 entries use these repetitive descriptions. They provide almost no meaningful information about the actual movies or series.
2. Watch-order accuracy and reliability
Shortcoming	Priority
Release dates stored only as years, not exact dates	High
Chronological orders are sometimes approximate	Critical
Separate timelines combined into a single order	High
No individual timeline placement explanations	High
Upcoming and released titles lack a consistent status system	Critical
No last-verified date for each guide	High
No automatic release-status updates	High
Alternate cuts lack a proper optional viewing system	Medium
12 franchise guides have no supporting editorial references in the source data, including X-Men, Indiana Jones, Transformers, Alien, Predator and The Matrix.

Examples of incomplete coverage within the selected scopes:
- Indiana Jones: Television productions excluded.
- X-Men: Television spin-offs excluded.
- Alien and Predator: Crossover movies excluded.
- Defenders Saga: Later MCU continuations separated from the guide.
- Transformers: Different continuities combined into one approximate chronology.
These exclusions are generally disclosed, but they limit Cineorder's usefulness as a complete universe reference.
3. UI and visual design shortcomings
Shortcoming	Priority
All 250 title covers are abstract illustrations rather than authentic posters	High
No authentic cinematic background images across the main interface	High
Repetitive franchise page layouts	Medium
No interactive visual universe maps	High
No graphical connections between movies	High
No dedicated movie detail interface	High
No compact list or poster-grid viewing options	Medium
No featured upcoming-release section on the homepage	Medium
No personalized recommendations	Medium
No interactive franchise exploration system	Medium
Mobile guide layout places lengthy sidebar information before the timeline	Medium
The website needs a stronger visual identity that distinguishes it from an ordinary movie-list website.
4. Watchlist and user system shortcomings
User accounts

No registration, login or personal profiles.
Cloud synchronization

Progress cannot automatically sync between phones and computers.
Data protection

Clearing browser storage can erase viewing history.
Watch status

Only watched and unwatched; no watching, planned, paused or dropped status.
Episode tracking

Entire television seasons must be marked as watched together.
Viewing statistics

No hours watched, viewing history, achievements or activity charts.
Custom collections

Users cannot create personalized movie lists.
Shared watchlists

No public profiles or shareable collections.
Backup management

Importing a backup replaces existing progress rather than merging it.
5. Search engine shortcomings
The existing search works, but it is relatively basic.
- No typo-tolerant fuzzy search.
- No intelligent relevance ranking.
- No advanced release-year filters.
- No actor or director search.
- No search history.
- No trending search suggestions.
- No comprehensive alternate movie-title database.
- Results are limited to the first 40 matches, without pagination.
- Marvel titles are not searchable through Cineorder's local catalogue.
6. Confirmed code-level problems
These are specific issues identified in the V2.0 implementation, rather than simply missing features.
Problem	Potential consequence
v2.js does not safely handle a stored JSON value of null	Script execution failure
Storage-write failures are not consistently reflected in the success messages	Users may believe progress was saved when it was not
Watch progress changes trigger full-page reloads in other tabs	Interrupts browsing and filtering
Search results lack relevance sorting	Exact matches can be buried beneath broader results
Entire timeline is reordered during filter and checkbox changes	Unnecessary DOM operations
Homepage resume section uses catalogue order rather than recent activity	Most recently watched universes may not appear first
Some animated films have season-specific placeholder descriptions	Incorrect descriptions
Privacy metadata still references version 1	Outdated search and social descriptions
Universe-directory search input has no proper accessible label	Screen-reader usability issue
7. SEO shortcomings
Pages with structured data0 / 35
Pages using Star Wars social artwork25 / 35
Shortcoming	Priority
No JSON-LD structured data	High
No Movie or TVSeries schema	High
No individual title URLs for Google indexing	High
No structured breadcrumb data	Medium
No sitemap modification dates	Medium
Repetitive, low-information descriptions	High
Incorrect franchise social-sharing artwork on numerous pages	High
No editorial author profiles	Medium
No content verification timestamps	High
No original articles or movie news section	Medium
However, all 35 pages already have canonical URLs, and the website includes a sitemap and robots.txt file. These should be preserved.
8. Movie media and information shortcomings
Feature	Current implementation
Movie posters	Abstract SVG illustrations
Movie details	IMDb search links
Trailers	Mostly YouTube search links
Movie banners	Decorative SVG artwork
IMDb ratings	Not available
Movie runtimes	Not available
Official synopses	Not available
Streaming availability	Not available
Cast and crew	Not available
Age ratings	Not available
Post-credit scene information	Not available
Theatrical vs. extended editions	Very limited
There are 250 IMDb links and 250 generated YouTube trailer-search links. Direct, verified title-specific links would provide a much better experience.
9. Technical architecture shortcomings
Shortcoming	Priority
Movie data duplicated between JavaScript and HTML	Critical
No single-source page generation system	High
No database	High for future expansion
No administrative dashboard	High
No automated catalogue update pipeline	High
No versioned data migration system beyond the retained V1 format	Medium
No automated regression test suite included	High
Entire catalogue JavaScript loaded across all pages	Medium
No documented deployment automation	Medium
No custom 404 page	Low
No PWA manifest	Medium
No service worker or offline mode	Medium
No deployment security-header configuration included	High
The duplicated content architecture is particularly important. Currently, adding a title may require modifying the data file, guide HTML, chronological index, statistics and other related content manually.

This will become increasingly difficult when the catalogue grows from 250 to thousands of titles.
10. Missing professional website features
Feature	Availability
Contact page	Missing
Error-reporting system	Missing
User feedback system	Missing
Newsletter	Missing
Release notifications	Missing
Community features	Missing
Multilingual support	Missing
Visitor analytics	Missing
Accessibility audit	Incomplete
Privacy policy	Available
Terms and disclaimer	Available
Dark and light themes	Available
Local progress backup	Available
11. Overall V2.0 evaluation
These are my subjective scores based on the source-code audit, not automated benchmark results.
Core watch-order functionality
8/10
Responsive design
7.5/10
Visual design
6/10
Performance architecture
7.5/10
Content coverage
5/10
Search functionality
5.5/10
Content reliability
5/10
SEO
5/10
User experience
6/10
User personalization
3/10
Scalability
4/10
Professional platform features
3.5/10
Overall assessment5.5 / 10
Functional foundation, but not yet a comprehensive cinematic platform.
12. Recommended V3.0 upgrade priorities
Priority	Upgrade
01	Verify and correct every existing watch order
02	Build a centralized, scalable movie database
03	Add authentic, appropriately licensed posters and cinematic backgrounds
04	Create individual movie, series and episode pages
05	Expand franchise and universe coverage
06	Add user accounts and cloud-synchronized progress
07	Introduce interactive universe timelines
08	Upgrade the search and filtering engine
09	Build a comprehensive upcoming-release system
10	Improve SEO and structured data
11	Introduce an administrative dashboard
12	Add automated testing and deployment checks
My recommendation: V3.0 should not simply add more franchises or change the colors. It should transform Cineorder from a static watch-order reference into a complete cinematic universe discovery, tracking and information platform.

Audit limitations: I inspected the uploaded V2.0 source files, catalogue data, HTML, CSS and JavaScript. I did not independently test the live deployment, verify every external link, perform physical-device testing or confirm every movie's release date and chronological placement. The identified missing features and code-level findings are based on the uploaded version.

yes i know. it had more shortcomings. i just need provide my websites to users with maximum level allover things. and i know you cannot make all things alone. so tell me what things. what socures you need. i can provide that things what you need. images or API (but 100% free API only. i have not more money) or Icons. i think icons you can get. if cannot tell me. i just cannot remeber everything. so tell me before make V3. what things i need to prepare. account changes or plugins addings or before i said socursers or anything tell me. what i need to prepare. give as a list and after guid me one step per time. so after we can ready for V3
Worked for 33s
Cineorder V3.0 — Complete Preparation Plan
Before building V3.0, I want us to prepare the proper foundation instead of repeatedly upgrading a limited architecture.

Our goal should be to make Cineorder.top a professional, comprehensive cinematic universe discovery, information and watch-tracking platform, while keeping additional development and operating costs at $0 within free-service limits.

You don't need to collect thousands of movie posters, manually find icons or learn backend development. I can handle much of that. What I need from you is account access through approved connections, certain resources, permissions and a few important decisions.
1. Master preparation checklist
V3 readiness tracker
0/21
Essential accounts
[ ] Confirm Cloudflare Free account and Cineorder domain
[ ] Create or prepare GitHub account
[ ] Create private Cineorder source-code repository
[ ] Create TMDB account and obtain API access
[ ] Prepare Supabase Free project for user accounts
Additional integrations
[ ] Configure Google sign-in credentials
[ ] Configure Cloudflare Turnstile
[ ] Set up Google Search Console
[ ] Configure free Cloudflare Web Analytics
[ ] Prepare a public contact email address
Brand and content
[ ] Approve official Cineorder logo or redesign
[ ] Confirm brand name and identity
[ ] Decide commercial or non-commercial operation
[ ] Decide Marvel website integration strategy
[ ] Approve catalogue inclusion and canon rules
Development and safety
[ ] Preserve V2.0 source backup
[ ] Preserve existing users' watch progress
[ ] Create separate V3 testing environment
[ ] Configure required development plugins
[ ] Review API permissions and free-tier limits
[ ] Approve final V3 feature scope
You can tick off items as we complete them. Some optional integrations may be removed depending on our final architecture.
2. Accounts and services you need to prepare
01. Cloudflare
Free plan
Hosting, security, CDN, backend API, caching and visitor analytics.

You already use Cloudflare, so we can retain your existing infrastructure.

Cloudflare dashboard
02. GitHub
Free plan
Secure source-code storage, version history, backups, automated testing and deployment.

GitHub Free supports private repositories. GitHub Docs


Create an account
03. TMDB — The Movie Database
Free for non-commercial use
Our primary source for movie information, posters, banners, ratings, cast and trailers.

You need to register for API access. Commercial usage requires separate licensing. The Movie Database (TMDB)


Create an account
04. Supabase
Free plan
User accounts, authentication, cloud watchlists, preferences, viewing history and database management.

The current free plan includes 500 MB of database storage and 50,000 monthly active users for authentication, subject to other resource limits. Supabase Docs


Create an account
05. Google
For Google account login, Search Console and website indexing.

Your existing Google account should be sufficient.

Google Cloud Console

Google Search Console
3. Free APIs and data sources
You do not need to register for dozens of APIs. We should use a small number of reliable sources.
API or source	Purpose	Cost
TMDB API	Movies, TV series, posters, banners, ratings, trailers	Free non-commercial
TVmaze API	Episodes, seasons, air dates and television information	Free, with licence conditions
Wikidata	Supplementary factual information and identifiers	Free
Supabase API	User accounts and saved progress	Free tier
Cloudflare Workers	Secure Cineorder backend API	Free tier
Cloudflare Turnstile	Bot and form protection	Free
Official studio sources	Canon, timelines and release announcements	Free research
YouTube embeds	Official movie trailers	Free
TVmaze does not require an API key for its public API, but its data is subject to CC BY-SA licensing. TVmaze

What TMDB can provide
Posters
Backdrops
Trailers
Cast and crew
Ratings
Runtimes
Release dates
TV episodes
Synopses
Translations
Collections
Watch providers
However, there is no single reliable API that provides every cinematic universe's correct chronological watch order. We must build and verify that information ourselves. That will be Cineorder's most valuable original content.
4. Images and design resources
Resource	Who will handle it?
Thousands of movie posters	TMDB integration
Cinematic movie backgrounds	TMDB integration
TV episode thumbnails	API integration
Actor photographs	API integration
Website icons	Me — open-source icon libraries
Website fonts	Me — freely licensed fonts
Cineorder logo	Me, with your approval
Favicon	Me
Animated interface elements	Me
Universe relationship diagrams	Me
Loading animations	Me
Original decorative artwork	Me
Social-sharing artwork	Me
Brand identity and design system	Me, with your approval
You only need to provide original brand assets if you already have something that you specifically want to preserve.

Do not manually download thousands of posters. We'll use an approved image-source integration and implement responsive image sizes, lazy loading and fallback artwork. We also need to comply with image usage rights.
5. ChatGPT plugins to prepare
You don't need every available plugin. More plugins will not necessarily produce a better website.
Plugin	Purpose	Importance
GitHub	Source-code management	Essential
Cloudflare	Hosting and infrastructure	Essential
Supabase	Database and authentication	Essential
Browser	Testing actual website functionality	Essential
Context7	Accurate programming documentation	Useful
Figma	Professional interface design	Useful
Firecrawl	Research and content verification	Useful
Adobe	Image editing and assets	Optional
Canva	Promotional graphics	Optional
Ahrefs	SEO research	Optional
OpenSEO	SEO auditing	Optional
Several of these tools are already available in our environment. We will verify their actual account connections and permissions when required.

You don't need to purchase another ChatGPT subscription or paid plugin for this preparation plan.
6. Proposed V3.0 technical architecture
Proposed architecture, subject to final account and licensing checks.
We should retain fast static pages wherever possible and use backend services only for functions that genuinely require them.
7. Estimated additional operating costs
Service	Monthly cost
Cloudflare hosting	$0
GitHub	$0
Supabase	$0
TMDB (non-commercial)	$0
TVmaze	$0
Icon libraries	$0
Fonts	$0
Search Console	$0
Website analytics	$0
Google sign-in	$0
Turnstile	$0
Target additional total	$0
There are some important limitations.
- Cloudflare Workers Free currently allows 100,000 Worker requests per day; ordinary Pages static-asset requests are free and unlimited. 
  Cloudflare Workers docs+1
- Supabase Free has database and bandwidth limits, and projects may pause after a week of low activity. 
  Supabase Docs
- Your existing domain renewal cost is not included.
- No free service guarantees unlimited capacity forever.
We will avoid paid plans, unnecessary billing activation and automatic paid upgrades.
8. Things I need you to provide personally
Requirement	Reason
Owner-controlled email account	Account registrations and recovery
Approval of necessary account connections	Development and integration
Latest production source if newer than V2.0	Prevent losing existing changes
Marvel website source code if merging it	Unified catalogue and progress migration
Existing official logo, if you want to retain it	Brand continuity
Monetization decision	API licensing
Public contact email	Support and legal pages
Design approvals	Final visual direction
Testing on your real devices	Real-world compatibility
Final deployment approval	Protect the live website
Never send me your passwords, OTP codes, recovery codes or private API secrets in chat. I'll guide you to configure sensitive credentials directly in the relevant service's secure settings.
Preparation — Step 1
We will complete the preparation one step at a time. Don't create all those accounts yet.

Our first decision affects the entire movie-data and image architecture.
Will Cineorder.top generate income?
A. Completely non-commercial
No advertisements, paid features or revenue.
B. Free now, monetization in the future
Build the audience first, potentially earn money later.
C. Commercial website
Advertisements, affiliate links, premium features or other revenue.
D. Not decided yet
Keep future options open.
Confirm and continue to Step 2
I'm starting with this decision because TMDB's free non-commercial licence could determine whether we can use it as our main data and image provider.

Nothing has been changed on your live website or external accounts yet. Supabase, Cloudflare and TMDB are proposed choices, not irreversible commitments.

Once our preparation is complete, we can begin building V3.0 on a separate testing environment without disrupting V2.0 or unnecessarily losing existing users' watch progress.

yes. this is commercial site. after came this site good level. i start soon to try earn money. and if we can provide more information about every movie and tv series and episode thats good. but no more make as 100 of html pages. cloudflare free service only had 100 pages. so just wee need keep it always undre 75. and i have ideas more. every univers pages if had thats univers own feeling UI. it is good. like a wizarding worlds. percyjacksons world. middle earth... i mean all of thats. so i will suggest more ideas if i remeber. so always update your memory you before said all of shortcomings, now message said steps, and this message ideas and futre message ideas. because then we can make site without missing anything. so lets get started
Cineorder.Top V3.0 — Project officially started
Your new ideas change the direction of V3.0 considerably. We're not just building a movie watch-order website. We're building a commercial cinematic universe platform with its own identity, detailed entertainment database and immersive user experience.
1. Newly confirmed requirements
Requirement	Decision
Website name	Cineorder.Top
Business model	Commercial, with future monetization
Additional operating budget	$0
Physical HTML files	Maximum 74
Movie information	Comprehensive
TV series information	Comprehensive
Individual episode information	Supported
Universe designs	Individually themed
Existing user progress	Must be preserved
Existing website	Remains online during development
Development process	Step by step
Future ideas	Added to the master project requirements
2. Important correction about Cloudflare
I checked the official Cloudflare documentation.
Free Pages project limit100
Separate website projects per account
Free file limit20,000
Files per Pages site
Cloudflare's limit of 100 Pages projects does not mean 100 HTML pages per website. Cloudflare Pages docs+1


Nevertheless, I will retain your requirement to stay below 75 physical HTML files. We should use reusable dynamic page templates rather than manually maintaining thousands of HTML files.

For example:
URL	Template
/universe/wizarding-world	Universe
/universe/middle-earth	Universe
/movie/interstellar	Movie
/movie/harry-potter-2001	Movie
/series/percy-jackson	TV series
/series/percy-jackson/season/1	Season
/series/percy-jackson/season/1/episode/3	Episode
This architecture can support thousands of unique, SEO-friendly URLs without requiring thousands of separate physical HTML files.
3. Individual universe identities
I particularly like your idea of giving every universe its own atmosphere. We should make this a major V3 feature, while retaining consistent navigation and tracking functionality.
Wizarding World

Magical lighting, parchment textures, ancient architecture, elegant typography and gold accents.
Percy Jackson

Ancient Greek architecture, ocean-blue colors, mythological symbols and lightning effects.
Middle-earth

Ancient maps, forest greens, bronze accents and epic medieval landscapes.
Star Wars

Galactic environments, futuristic interfaces, starfields and luminous accents.
The Matrix

Digital rain, monochrome green, cyberpunk effects and terminal-inspired elements.
MonsterVerse

Massive-scale environments, scientific radar interfaces and atmospheric destruction.
These are visual inspirations, not final website assets. We'll create original or appropriately licensed themed artwork rather than assume existing franchise artwork is free for commercial use.

Each universe can have its own color palette, typography, animations, background, visual effects, timeline appearance and decorative icons. A centralized theme engine will control these without duplicating the entire website's code.
4. Commercial API strategy
Because you confirmed that Cineorder will generate income, we cannot simply use TMDB's free non-commercial API as previously proposed. TMDB requires commercial licensing for commercial projects. developer.themoviedb.org


Our revised options are:
Source	Commercial suitability
Wikidata	Free CC0 structured data
TVmaze	Free under CC BY-SA conditions
Original Cineorder database	Fully under your control for original content
Official YouTube trailer embeds	Subject to YouTube's terms
Wikimedia Commons	Depends on each image's licence
TMDB	Requires commercial permission
Official studio material	Requires appropriate usage rights
Wikidata and TVmaze will be useful starting points for structured movie and television information. Wikidata+2


Authentic movie posters and backdrops are our biggest unresolved resource requirement. Free access to an image does not necessarily provide commercial usage rights. We need a legally appropriate source before adopting a permanent poster system.
5. Permanent project requirements document
I have created a master document containing:
- All previously identified V2.0 shortcomings.
- The complete V3 preparation checklist.
- Your newly confirmed requirements.
- Commercial licensing requirements.
- Individual universe design concepts.
- Technical architecture and scalability requirements.
- User accounts, tracking, security, SEO and accessibility requirements.
- Unresolved decisions and future development tasks.
Cineorder V3 — Master Requirements
Revision 1 · Living development documentDownload master requirements⁠
Important: I attempted to save your requirements to memory, but memory writing is unavailable in this conversation. I recommend adding this document to our Cineorder project files. We can use it as our authoritative checklist and update it whenever you introduce new ideas. You can also start a new conversation to request memory saving again.
6. Preparation roadmap
1. Business model — Completed
   
   Commercial website.
2. GitHub account and repository — Current step
3. Cloudflare configuration
4. Commercially permitted APIs and data sources
5. Posters, backgrounds and image licensing
6. Database and backend setup
7. User authentication
8. Security and privacy configuration
9. SEO and analytics setup
10. Required plugin connections
11. Brand identity and universe design system
12. Final feature requirements
13. Development environment and V2 backup
14. V3 development begins
Step 2 — GitHub
GitHub Free
Source-code management, development history, backups and automated deployment.
github.com
GitHub will allow us to maintain V2 and develop V3 separately, track every change and restore earlier versions if something goes wrong.
Do you already have a GitHub account?
Yes, I already have an account.
No, I need to create one.
Yes, and I have already connected GitHub to ChatGPT.
Continue
We'll complete this step before moving to Cloudflare. No live website changes have bee
````


## Appendix B — Original Revision 1 (superseded historical reference)

````text
# Cineorder.Top V3.0 — Living Master Requirements
Updated: 2026-12-07 | Status: preparation | Revision 1

This document consolidates the V2 audit, V3 preparation plan, and owner requirements discussed to date. It is a planning baseline, not a claim that all features are implemented. Update this document with new ideas, decisions, tests and scope changes. Keep it in the project and later in source control.

## Owner-confirmed constraints
- Exact brand name in upper-left: Cineorder.Top.
- Commercial platform intended to monetize once quality improves.
- Target $0 additional operating cost within free quotas; no paid upgrades without explicit owner approval. Existing domain renewal is separate.
- Always fewer than 75 physical HTML files (74 maximum). Cloudflare Pages Free actually supports 20,000 files per site and 100 projects per account; the 74-file cap is an owner design constraint.
- Rich information for every covered movie, TV series, season and episode. Use reusable templates and route-based detail views rather than duplicated files.
- Each universe should evoke its own world through a unique theme: Wizarding World, Percy Jackson, Middle-earth and all others. Maintain a shared accessible UI shell and original/licensed assets.
- Preparation and implementation guidance one step at a time. Incorporate future owner ideas.
- Preserve live V2 availability and existing browser watch progress; stage, test and obtain approval before production deployment.

## Preparation checklist
- [x] Decide commercial/non-commercial model: commercial.
- [ ] Confirm owner-controlled GitHub account; private repository; V2 baseline and branch/rollback strategy.
- [ ] Confirm Cloudflare account, domain, current deployment, free limits and staging plan; avoid enabling paid products.
- [ ] Inventory V2 URLs, stable IDs, localStorage formats and backup/export behavior; migration tests.
- [ ] Confirm source archive is latest production version; obtain Marvel source if integration approved.
- [ ] Decide Marvel integration versus separate website; account for cross-origin progress migration.
- [ ] Evaluate commercially permitted metadata sources, coverage, attribution, data caching/redistribution conditions, and image rights. TMDB developer API is non-commercial; do not rely on it for this business without permission. Wikidata CC0 and TVmaze CC BY-SA data are candidates. Image rights are separate.
- [ ] Select backend/database/authentication approach (Supabase Free candidate); confirm capacity and limits.
- [ ] Configure owner-authorized account connections as needed: GitHub, Cloudflare, Supabase, browser/testing; optional Context7, Figma, Firecrawl, SEO tools, Adobe/Canva.
- [ ] Configure Google OAuth if selected, search console, analytics, Turnstile, contact email, secure secrets and recovery.
- [ ] Approve logo, design system, universe themes, font/icon licensing, asset provenance, catalogue and canon inclusion policies.
- [ ] Prioritize scope and acceptance criteria; no production changes until approved.

## Product backlog (from V2 audit and new ideas)
### Catalogue, accuracy and editorial
- Expand franchise coverage; evaluate local Marvel integration; support live action, animation, crossovers, specials and alternate cuts with clear scope.
- Stable unique title/season/episode IDs, exact release dates where verified, release status, release calendar, automatic update pipeline and last-verified dates.
- Verified release, chronological, timeline-specific and recommended orders; classify canon/non-canon, optional/essential and disputed placements; explain chronology and cite trustworthy sources.
- Replace repetitive/incorrect placeholder descriptions with original, spoiler-aware meaningful descriptions. Track source provenance and uncertainty.
- Movie/series/season/episode details: original synopsis, runtime, air dates, cast/crew, genres, language, age ratings, trailers, editions, post-credit guidance, identifiers and appropriate licensed ratings/availability data where feasible. Do not invent missing facts.
- Direct verified external title/trailer links rather than generic search links; country-specific streaming availability only if a permitted reliable source exists.
### Experience and design
- Individually themed universe experiences with shared navigation, typography rules, accessible contrast, reduced-motion preferences, responsive behavior and consistent interaction patterns.
- Theme engine rather than duplicated layouts; movie/series/episode views, poster/grid/list modes, visual timeline and universe relationship diagrams; spoiler controls.
- Original or properly licensed artwork, responsive images, lazy loading, fallbacks, social-sharing graphics per title/universe, logo/favicon.
- Homepage discovery, continue-watching sorted by recent activity, upcoming releases, personalized suggestions where feasible.
- Advanced search: exact/relevance ranking, fuzzy spelling, aliases, actor/director and year/type filters, pagination or accessible load-more, local catalogue coverage, optional search history.
- Mobile-first layouts, screen-reader labels, keyboard navigation, accessible focus, no intrusive animations.
### User tracking
- Guest local-first tracking; optional owner-approved accounts and cross-device synchronization.
- Watched, watching, planned, paused/dropped; episode-level tracking; progress, runtime/marathon estimates, viewing history and statistics.
- Custom collections, shareable lists/public profiles only with opt-in and privacy controls; recommendations and achievements where feasible.
- Safe merge/import/export, backups, robust storage errors and null/corrupted data handling, cross-tab updates without disruptive reload, stable migration from V1/V2.
- Clear privacy controls, account deletion/export, security policies, rate limits and server-side validation.
### Technical architecture and QA
- Single canonical catalogue and data model; eliminate HTML/JS data duplication. Reusable server-rendered or equivalent indexable routes, fewer than 75 physical HTML files.
- Static delivery where possible; backend only when necessary; cache within permitted source terms; avoid loading entire catalogue on every page. Database/auth candidate: Supabase Free; Cloudflare Pages/Workers as appropriate. Final stack not yet selected.
- Admin catalogue management, update workflows, audit logs, scheduled checks within free limits, backups, version-controlled migrations, CI/regression tests, staging and rollback.
- Correct storage failure feedback, filter/checkbox rendering efficiency, search ordering, cross-tab sync, accessibility labels, stale privacy metadata, mistaken animation descriptions.
- Security headers/CSP, safe auth, row-level permissions as applicable, no exposed private secrets, bot protection, abuse handling, custom 404, observability; optional PWA/offline mode.
- Test real browsers/devices, performance/Core Web Vitals, accessibility, link integrity, chronology/data consistency, progress migration and free quota consumption.
### SEO, operations and commercial readiness
- Preserve existing indexed URLs or redirect carefully; canonical URLs, sitemaps, robots, appropriate JSON-LD Movie/TVSeries/TVEpisode/BreadcrumbList, accurate title-specific social metadata; indexable detail routes.
- Author/editorial attribution, corrections policy, verified dates, original guides; no fabricated ratings or structured data.
- Contact, feedback, error reports, privacy/terms, source credits and copyright/takedown process; analytics and Search Console; optional newsletter, release notifications, multilingual/community features only if sustainable and moderated.
- Commercial licence register for data, images, fonts, icons, trailers; evaluate monetization policies, privacy/consent and advertising only after approval.

## Open decisions / blockers
- No confirmed free comprehensive commercial movie poster/backdrop provider; separately verify rights and use original or licensed fallback artwork.
- Full commercial metadata coverage not guaranteed at zero cost; supplement open data with original verified research and clearly label missing fields.
- Free service quotas and terms may change; no unlimited capacity or forever-free promise.
- GitHub, Cloudflare, Supabase and other account connections not yet verified; no live changes authorized or made in this preparation step.
- Marvel integration, exact stack, monetization method, design assets, implementation phases and final scope not yet approved.
- Memory write unavailable in this conversation; this document is a portable source of truth, not a guarantee of cross-chat memory.

## Next step
Step 2: Confirm whether owner has a GitHub account. If not, register free at https://github.com/signup. Then create a private repository and preserve the V2 baseline before V3 changes. Never share passwords, OTPs, recovery codes, or private API credentials in chat.

````


## Appendix C — Original Revision 2 (historical reference; cap removal remains active)

````text
# Cineorder.Top V3.0 — Living Master Requirements
Updated: 2026-12-07 | Status: preparation | Revision 2

This document consolidates the V2 audit, V3 preparation plan, and owner requirements discussed to date. It is a planning baseline, not a claim that all features are implemented. Update this document with new ideas, decisions, tests and scope changes. Keep it in the project and later in source control.

## Owner-confirmed constraints
- Exact brand name in upper-left: Cineorder.Top.
- Commercial platform intended to monetize once quality improves.
- Target $0 additional operating cost within free quotas; no paid upgrades without explicit owner approval. Existing domain renewal is separate.
- No artificial HTML page cap. Owner withdrew the previous 74-file maximum. Stay within actual Cloudflare Free quotas; Pages allows 20,000 total deployed files per site (including HTML, scripts, images and other assets), 25 MiB per asset, 500 builds per month and 100 projects per account. Verify quotas for the selected hosting architecture before deployment. Official reference: https://developers.cloudflare.com/pages/platform/limits/
- Rich information for every covered movie, TV series, season and episode. Use reusable templates and route-based detail views rather than duplicated files.
- Each universe should evoke its own world through a unique theme: Wizarding World, Percy Jackson, Middle-earth and all others. Maintain a shared accessible UI shell and original/licensed assets.
- Preparation and implementation guidance one step at a time. Incorporate future owner ideas.
- Preserve live V2 availability and existing browser watch progress; stage, test and obtain approval before production deployment.

## Preparation checklist
- [x] Decide commercial/non-commercial model: commercial.
- [ ] Confirm owner-controlled GitHub account; private repository; V2 baseline and branch/rollback strategy.
- [ ] Confirm Cloudflare account, domain, current deployment, free limits and staging plan; avoid enabling paid products.
- [ ] Inventory V2 URLs, stable IDs, localStorage formats and backup/export behavior; migration tests.
- [ ] Confirm source archive is latest production version; obtain Marvel source if integration approved.
- [ ] Decide Marvel integration versus separate website; account for cross-origin progress migration.
- [ ] Evaluate commercially permitted metadata sources, coverage, attribution, data caching/redistribution conditions, and image rights. TMDB developer API is non-commercial; do not rely on it for this business without permission. Wikidata CC0 and TVmaze CC BY-SA data are candidates. Image rights are separate.
- [ ] Select backend/database/authentication approach (Supabase Free candidate); confirm capacity and limits.
- [ ] Configure owner-authorized account connections as needed: GitHub, Cloudflare, Supabase, browser/testing; optional Context7, Figma, Firecrawl, SEO tools, Adobe/Canva.
- [ ] Configure Google OAuth if selected, search console, analytics, Turnstile, contact email, secure secrets and recovery.
- [ ] Approve logo, design system, universe themes, font/icon licensing, asset provenance, catalogue and canon inclusion policies.
- [ ] Prioritize scope and acceptance criteria; no production changes until approved.

## Product backlog (from V2 audit and new ideas)
### Catalogue, accuracy and editorial
- Expand franchise coverage; evaluate local Marvel integration; support live action, animation, crossovers, specials and alternate cuts with clear scope.
- Stable unique title/season/episode IDs, exact release dates where verified, release status, release calendar, automatic update pipeline and last-verified dates.
- Verified release, chronological, timeline-specific and recommended orders; classify canon/non-canon, optional/essential and disputed placements; explain chronology and cite trustworthy sources.
- Replace repetitive/incorrect placeholder descriptions with original, spoiler-aware meaningful descriptions. Track source provenance and uncertainty.
- Movie/series/season/episode details: original synopsis, runtime, air dates, cast/crew, genres, language, age ratings, trailers, editions, post-credit guidance, identifiers and appropriate licensed ratings/availability data where feasible. Do not invent missing facts.
- Direct verified external title/trailer links rather than generic search links; country-specific streaming availability only if a permitted reliable source exists.
### Experience and design
- Individually themed universe experiences with shared navigation, typography rules, accessible contrast, reduced-motion preferences, responsive behavior and consistent interaction patterns.
- Theme engine rather than duplicated layouts; movie/series/episode views, poster/grid/list modes, visual timeline and universe relationship diagrams; spoiler controls.
- Original or properly licensed artwork, responsive images, lazy loading, fallbacks, social-sharing graphics per title/universe, logo/favicon.
- Homepage discovery, continue-watching sorted by recent activity, upcoming releases, personalized suggestions where feasible.
- Advanced search: exact/relevance ranking, fuzzy spelling, aliases, actor/director and year/type filters, pagination or accessible load-more, local catalogue coverage, optional search history.
- Mobile-first layouts, screen-reader labels, keyboard navigation, accessible focus, no intrusive animations.
### User tracking
- Guest local-first tracking; optional owner-approved accounts and cross-device synchronization.
- Watched, watching, planned, paused/dropped; episode-level tracking; progress, runtime/marathon estimates, viewing history and statistics.
- Custom collections, shareable lists/public profiles only with opt-in and privacy controls; recommendations and achievements where feasible.
- Safe merge/import/export, backups, robust storage errors and null/corrupted data handling, cross-tab updates without disruptive reload, stable migration from V1/V2.
- Clear privacy controls, account deletion/export, security policies, rate limits and server-side validation.
### Technical architecture and QA
- Single canonical catalogue and data model; eliminate HTML/JS data duplication. Reusable server-rendered or static-generated indexable routes as appropriate; no artificial HTML file cap. Monitor total deployed files and backend usage, and preserve free-tier headroom.
- Static delivery where possible; backend only when necessary; cache within permitted source terms; avoid loading entire catalogue on every page. Database/auth candidate: Supabase Free; Cloudflare Pages/Workers as appropriate. Final stack not yet selected.
- Admin catalogue management, update workflows, audit logs, scheduled checks within free limits, backups, version-controlled migrations, CI/regression tests, staging and rollback.
- Correct storage failure feedback, filter/checkbox rendering efficiency, search ordering, cross-tab sync, accessibility labels, stale privacy metadata, mistaken animation descriptions.
- Security headers/CSP, safe auth, row-level permissions as applicable, no exposed private secrets, bot protection, abuse handling, custom 404, observability; optional PWA/offline mode.
- Test real browsers/devices, performance/Core Web Vitals, accessibility, link integrity, chronology/data consistency, progress migration and free quota consumption.
### SEO, operations and commercial readiness
- Preserve existing indexed URLs or redirect carefully; canonical URLs, sitemaps, robots, appropriate JSON-LD Movie/TVSeries/TVEpisode/BreadcrumbList, accurate title-specific social metadata; indexable detail routes.
- Author/editorial attribution, corrections policy, verified dates, original guides; no fabricated ratings or structured data.
- Contact, feedback, error reports, privacy/terms, source credits and copyright/takedown process; analytics and Search Console; optional newsletter, release notifications, multilingual/community features only if sustainable and moderated.
- Commercial licence register for data, images, fonts, icons, trailers; evaluate monetization policies, privacy/consent and advertising only after approval.

## Open decisions / blockers
- No confirmed free comprehensive commercial movie poster/backdrop provider; separately verify rights and use original or licensed fallback artwork.
- Full commercial metadata coverage not guaranteed at zero cost; supplement open data with original verified research and clearly label missing fields.
- Free service quotas and terms may change; no unlimited capacity or forever-free promise.
- GitHub, Cloudflare, Supabase and other account connections not yet verified; no live changes authorized or made in this preparation step.
- Marvel integration, exact stack, monetization method, design assets, implementation phases and final scope not yet approved.
- Memory write unavailable in this conversation; this document is a portable source of truth, not a guarantee of cross-chat memory.

## Next step
Step 2: Confirm whether owner has a GitHub account. If not, register free at https://github.com/signup. Then create a private repository and preserve the V2 baseline before V3 changes. Never share passwords, OTPs, recovery codes, or private API credentials in chat.

````


## Appendix D — Exact owner brand instruction (verbatim)

````text
page left top website name always create as a "Cineorder.Top" this is full of name
````

---
End of R3. Use Sections 0–10 as the active register.


## R4 continuation — Phase 05 technical handoff (R124, 2026-12-12)
R123 staging build `55b752f8-172d-4996-9084-b26365204821` for `c50a39698657815299380341fd598c47def9a96a` succeeded: 298/299 passed, zero failed, one optional Python/Pillow skip; Worker version `d5077e8e-e0d3-44e5-9213-0b23acc857b5`, 273.68 KiB gzip. R124 records the final bounded Phase 05 technical checkpoint in `docs/PHASE05-G3-HANDOFF-R124.json` and `docs/PHASE05-G3-HANDOFF-R124.md`. Phase 05 remains PARTIAL, all UX-01–06 gates open; no owner acceptance or waiver. 90 selected protected Git blobs unchanged R109–R123; no catalogue or progress schema changes in R124. All earlier evidence, rights, accessibility, QA, cost and production gates retained. Phase 06 (TECH-01/02, preparation 05) remains OPEN; next proposed action is read-only architecture/free-quota comparison and local design, not resource creation. No provider chosen or provisioning authorized. Phase 07 remains separate. R124 CI pending; no production, DNS, billing or paid changes.


## R4 continuation — Phase 06-A.1 (R125, 2026-12-12)
R124 verified staging: 300/301 passed, zero failed, one optional Python/Pillow skip; build 7a317d1b-aec4-4629-8131-0fe67decf3a0, version a5c587f4-54c5-4f72-ba17-e20683aafa66. Read-only official source research and architecture proposal in docs/PHASE06-A1-ARCHITECTURE-R125.md and .json. Recommend conditional D1 editorial + Git immutable public snapshot, local SQLite/Git fallback. No provider selected, no owner approval, actual free plan/headroom not verified, no provisioning or billing changes. All earlier gates remain open. TECH-01/02 remain partial/open. R125 documentation and tests only, CI pending. Next 06-A.2 owner decision and free-plan evidence, no automatic resource creation.


## R4 continuation — Phase 06-A.2 (R126, 2026-12-12)
R125 staging verified 302/303 passed, zero failed, one optional Python/Pillow skip. ADR-006 and read-only evidence in docs/PHASE06-A2-ADR-R126.md and .json. Account analytics: 346 Worker requests Dec 11 UTC, 200 Dec 12 through 12:23:56 UTC; conditional Free headroom only. Subscriptions/billable usage HTTP 403, D1 inventory 401, staging zero bindings. 162 staging builds, 163.13 elapsed minutes not billed. Actual plan and quota verification remain open. D1 editorial + immutable Git public snapshots recommended, not owner-approved. Offline schema specification only; no runtime, data, database, account, binding, billing or production changes. All R125 carry-forward gates preserved. R126 CI pending. Next: verify R126 and obtain explicit ADR approval for offline design; separate provisioning approval blocked until account evidence and dry-run acceptance.


## R4 continuation — Phase 06-B.1 (R127, 2026-12-12)
Owner explicitly approved ADR-006 for architecture/offline development only. R126 staging verified 304/305, zero failed, one optional Python/Pillow skip. Initial offline SQL schema v1 and deterministic review-export tooling added; local in-memory 14-table synthetic schema test passed. R127 CI pending. No cloud provisioning, binding, billing, auth, production, catalogue or progress changes authorized. Actual free entitlement/headroom and all prior acceptance gates remain open. See docs/PHASE06-B1-SCHEMA-R127.md and .json. Next 06-B.2 full normalized import and lossless parity checks offline.


## R4 continuation — Phase 06-B.2 (R128, 2026-12-12)
R127 verified 309/310 passed, zero failed, one optional skip. Added offline schema-v1 catalogue importer, exact trusted snapshot and all-row parity checks, file-backed size reporting and idempotency/rollback regressions. Full R128 execution pending CI. Raw snapshot retained separately; no cloud DB, binding, account, billing, source data, user progress or production changes. All prior requirements remain open. See docs/PHASE06-B2-IMPORT-R128.md and .json.


## R4 continuation — Phase 06-B.3 (R129, 2026-12-12)
R128 verified 313/314, 54,005 rows, 31,518,720 bytes, zero discrepancies and repeat writes. R129 adds offline physical schema v2 index candidate, nine query-plan measurements, independent backup/restore and rollback checks, portable SQL probe; CI pending. Snapshot format v1 and runtime remain unchanged. No hosted D1 certification, no cloud database/binding/account/billing/production changes. All unresolved requirements retained. See docs/PHASE06-B3-RECOVERY-R129.md and .json.


## R4 continuation — Phase 06-C.1 (R130, 2026-12-12)
R129 verified 316/317, 54,005 rows, compacted V2 32,100,352 bytes, identical parity and independent backup recovery. R130 adds private in-memory offline proposal workflow, role and version checks, audit and text dashboard foundation; no public admin route, no real authentication or publication. Conditional Cloudflare Access recommendation, no activation. CI pending. All Phase03/04/05, account and production gates remain open. See docs/PHASE06-C1-ADMIN-R130.md and .json.


## R4 continuation — Phase 06-C.2 (R131, 2026-12-12)
R130 failed conflict-approval regression (317 pass, 1 fail, 1 skip); corrected missing SQL bind, retained regression. R131 adds persistent isolated offline SQLite workspace, bounded metadata proposal validation, audit replay, sealed independent backup/restore and private static dashboard. No single-owner waiver or authentication activation. CI pending. All earlier acceptance and account gates retained, no public admin routes, data/progress/config/billing/production changes. See docs/PHASE06-C2-WORKSPACE-R131.md and .json.
