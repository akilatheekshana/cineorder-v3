# Catalogue coverage audit — 2026-12-11
Scope: 255 titles, 28 local guides, 176 episode references. Non-empty fields counted, not independent verification of every source. 42 titles have at least one researched fact; 50 have source links.
| Field | Present | Missing |
|---|---:|---:|
| Overview | 41 | 214 |
| Runtime | 19 | 236 |
| Date | 23 | 232 |
| Director | 26 | 229 |
| Rating | 19 | 236 |
| Genre | 19 | 236 |
| Cast | 17 | 238 |
| Source | 50 | 205 |

All 28 guides have at least one enriched title. Priority: Star Wars 7/43, Fast & Furious 1/19, DCEU 1/17, Jurassic 1/17, X-Men 2/14, Defenders 1/13, Wizarding World 1/11, Middle-earth 1/10. Missing values remain explicitly unverified. This is an inventory, not a content completeness or licensing certification.

## Second tranche audit (2026-12-11)
275 titles; 33 local guides; 176 episode references; 485 searchable destinations. 64 titles have at least one researched fact and 72 have source references. Counts of non-empty fields, not independent verification of all facts or rights.

| Field | Present | Missing |
|---|---:|---:|
| Overview | 63 | 212 |
| Runtime | 26 | 249 |
| Date | 28 | 247 |
| Director | 42 | 233 |
| Rating | 33 | 242 |
| Genre | 35 | 240 |
| Cast | 34 | 241 |
| Source | 72 | 203 |

All 255 preceding title IDs retained. Twenty new films and two existing Pirates entries have new source-linked facts. Native deployment verification pending.


## Third tranche — priority metadata enrichment (2026-12-11)
Added 40 existing-title metadata records: Star Wars (6), Fast & Furious (10), Jurassic (6), Wizarding World (10), Middle-earth (8). Catalogue remains 275 titles, 33 guides, 176 episode references. Expected coverage 104/275 fact-bearing; 112/275 source-linked. Original short editorial summaries, official sources or explicitly independent sources where applicable; studio-listed dates are labelled rather than asserted as universal release dates. No runtime for uncertain editions, no copying of images or promotional descriptions, no streaming availability claims, no new dependencies, no changes to catalogue IDs, routes, progress schema or deployment configuration. Remaining season/episode facts, title-level credits, ratings, direct links and continuity review remain pending. Regression and staging status must be established from CI after the commit.


## Step 12.11.2 — Priority metadata source audit (2026-12-11)
Previous native Cloudflare CI: 64 passed, 0 failed/skipped/cancelled, build ea3fbc2f, commit 132dd91, staging version 891c34c1. Reopened current source evidence for all 40 records: six Lucasfilm pages, ten Fast and Furious and six Jurassic Universal film pages, ten Apple TV distributor title listings (with official Secrets of Dumbledore site), Middle-earth Enterprises film descriptions plus five individual Apple TV director listings, Amazon's series and season-specific publicity, and official Rohirrim movie site. Checked existing dates, durations, credits, genres and summaries against retrieved page content. Lucasfilm dates remain source-labelled, not universal or US-only dates. Universal lists 132 min for Fast Five and 152 min for Fast X; not asserted as universal edition durations. Replaced weak or generic Wizarding World and Middle-earth references with individually checked links, revised selected summaries and corrected Rise of Skywalker genre grouping. No claim removed links were HTTP 404s; the replacements better support the fields. 24 records changed; all 40 keys unchanged, catalogue/episode/progress/routes/config untouched. Coverage remains 104 fact-bearing and 112 source-linked titles of 275; no new runtimes, ratings, artwork or streaming availability claims. Source review used publicly retrievable page content, which may be cached; not a live HTTP link monitor or commercial licensing certification. New native CI and staging verification pending. No paid API, new dependency or production change.


## Step 12.12-A — Studio-sourced metadata (2026-12-11)
Baseline commit 82fbd0d: Cloudflare build 595bd892, 65 native tests passed, zero failed/skipped/cancelled, staging version ba5d9491. This batch adds 40 existing-title records from opened official title pages or retrieved official listing content (20th Century Studios and family site, Legendary, Lucasfilm, Disney Movies, Lionsgate). Facts include studio-labelled release dates and listed runtimes (not universal edition durations), selected credits, ratings, genres and original short summaries. Deadpool 2 and Predator: Killer of Killers have verified selected facts but no summary because retrieved plot evidence was limited. Legendary lists an anomalous April 12 release date for Godzilla x Kong: The New Empire; exact date withheld rather than treating it as US/global. Some Lionsgate and Paramount pages returned no usable title text or redirected; excluded from this batch except the retrieved John Wick Chapter 2 listing. No streaming availability claims or imported artwork. Catalogue, all 275 title IDs, 33 local guide IDs, 176 episode references, routes, progress schema, dependencies, configuration unchanged. Expected coverage 144/275 fact-bearing and 152/275 source-linked; 131 remain without facts. Added two regression tests; native CI and deployment verification pending. This is a partial tranche, not complete Step 12.12 or comprehensive licensing certification.


## Step 12.12-B — DC, Paramount, Lionsgate and Lucasfilm metadata (2026-12-11)
Baseline 479f65c: 67 native tests passed, build 72d52d5e, staging 0dbb5cce. Added 66 records using DC film pages/editorial, WBD/HBO announcements, Lucasfilm series and season announcements, Apple TV distributor title listings and Peacock editorial. Where direct opens failed, used retrieved official search excerpts or alternate sources; no claim of live HTTP availability. Paramount catalogue redirects were excluded. Dates are explicitly source-labelled; Apple runtimes are listing values rather than universal edition lengths. No season-total runtimes; no third-party age ratings. Sunrise on the Reaping snapshot said coming soon, so exact date/runtime withheld. Earlier Clone Wars seasons 1–6 need season-specific data. No imported art, paid API, dependency, production, route or progress changes. Expected coverage 210/275 fact-bearing, 217/275 source-linked, 65 without enriched facts. Two new tests; CI/deploy pending. Not full factual or licensing certification.

Native build 47a96dec for 795a2df failed (63 passed, 6 failed): existing generated Clone Wars season-seven source-only fallback masked new facts; season-one pending test assumed no source record, and source coverage double-counted season seven. Fix retains the official chronology link, merges season-seven premiere metadata, tests a genuinely unreviewed title, and adjusts source coverage to 217. Fact-bearing coverage remains 210. Re-run native tests and verify staging before closing.


## Step 12.12-C — remaining catalogue enrichment (2026-12-11)
Baseline 56f87c5: 69 native tests passed, build 9bb25646, staging b9b532ff. 64 previously fact-missing titles receive selected facts, including seven pre-existing Clone Wars source-only records. Preserve all chronology source links and remove the generated source-only override for the now-enriched seasons and film. Sources: Lucasfilm, Amblin, Netflix, DreamWorks, Apple TV Press, Disney+, Disney Singapore, Amazon, FX, Legendary, DC, HBO/WBD, official movie sites, Apple TV film listings, BBFC classification records, Google Play distributor listing, Television Academy archive. Some Disney+ and Netflix direct pages did not load in reader; use verified search excerpts only for shared series-level rating/genre and avoid implying season-specific facts. Exact season summaries and dates withheld unless supported; no season runtime. BBFC short durations rounded to integer minutes, exact seconds in overview. Return to the Planet of the Apes (1975) remains pending: no adequate primary rights-holder or authoritative institutional title-specific record retrieved, only third-party directories. No commercial licensing claims, no artwork or streaming availability imported, no dependencies, routes, progress schema, configuration or ID changes. Expected coverage 274/275 facts, 274/275 source links. Two new native tests; staging/CI pending.

### Final archival credit follow-up
Native build 8460603a for 4220198 reported 71 passing tests with zero failures, skips or cancellations. Subsequent research located the Television Academy's official biographies of Claudette Nevins and David H. DePatie, which explicitly identify Return to the Planet of the Apes as animated and confirm Nevins' voice work. Add only those supported facts to the last record; leave precise dates, runtime, full cast and plot pending. Expected coverage 275/275 titles with selected facts and sources. All 65 targeted titles now have selected facts; not full metadata completeness or commercial licensing certification. New build verification pending.


## Step 12.13 — Six additional scoped franchise guides (2026-12-11)
Baseline c283cd8: 275 title IDs, 33 local guides, 176 episode references; 71 native tests passed, staging ff2d7649. Added 53 source-linked titles (James Bond 25 official features; Sonic three Paramount features, Knuckles and three Sonic Prime seasons; Shrek six animated features; Dragon three animated features and 2025 live-action remake; Kung Fu Panda four theatrical films; Despicable Me/Minions seven theatrical films through 2026). Total 328 titles, 39 local guides, 544 searchable destinations; 176 episodes unchanged. All 275 earlier IDs and guide objects preserved. Official 007 film index, Paramount/SEGA, Netflix, DreamWorks, Illumination and Universal listings checked. Sonic movie continuity confirmed by Paramount, animation remains separate. Dragon live-action remake separate per DreamWorks. Bond actor-era routes do not assert precise timeline for older films. Shrek/Puss and Gru/Minions are viewing selections rather than separate canon; Minions story order approximate by depicted periods. Release years grouped by premiere, no unverified dates, no future titles included. Source-backed title summaries written independently; full credits/runtimes and episode details not claimed. Older Sonic animation, Dragon/Panda TV and specials, unofficial Bond films, further franchises and unreleased titles deferred, not represented as comprehensive across all media. New original geometric motifs and CSS accents; no copied assets, API, dependencies, production or DNS changes. Two new regression tests; CI and staging pending.

## Step 12.14-A — episode tracking expansion (2026-12-11)
Baseline 0adb875, 73 tests passed, staging 3718a454. Audited all 83 season entries; see docs/SEASON-COVERAGE-AUDIT.md. Added 63 named episodes across Mandalorian S1–3, Andor S1–2, Boba Fett and Ahsoka S1. 239 total episode references across 19 seasons. Source-linked original overviews and selected Apple TV runtimes; Andor schedule based on official Disney/Lucasfilm release cadence and press dates. All 176 previous IDs preserved, 328 titles and 39 guides unchanged; search index 607. No progress schema or dependencies changed. Remaining 64 seasons, further field-level verification and earlier source corrections pending. Two new native tests; CI/deploy pending.

## Step 12.14-B — remaining Star Wars season references
Baseline f3997cd / dad52329: 75 native tests passed. Add 205 named and numbered references for 15 existing seasons; 444 total episode IDs, 812 searchable destinations, 34/83 season entries tracked (all 30 existing Star Wars seasons). Selected new fields: {"summary":62,"runtime":42,"date":69}. Sources: Disney+ numbered episode lists for Rebels/Resistance/Bad Batch, official Lucasfilm series guides and release announcements, Disney+ press schedule and Apple TV US runtime listings. Multipart releases use Disney+ numbering rather than combined cuts; no invented dates or runtimes. Preserve 239 prior episode IDs, 328 title IDs, 39 local guides, progress schema and 500-item custom route limit. No new dependencies, artwork, APIs or production changes. Two new native tests; CI/deploy pending.

## Step 12.14-C — Defenders Saga episode tracking (2026-12-11)
Baseline a595318 / dfee05ea: 77 native tests passed. Added 148 episode identities across all remaining 12 existing Defenders seasons; all 161 original saga episodes now tracked. 592 overall episodes; 960 searchable destinations, 46/83 seasons with references. {"summary":148,"date":22,"runtime":16} selected episode fact fields. Official Disney+ numbered English listings, Apple TV regional episode/season pages, official Netflix full-season Daredevil S2 premiere announcement. Independent short editorial summaries. Direct pages sometimes redirect or show conflicting runtimes; unconfirmed fields remain pending; no availability assertions. All 444 previous episode IDs, 328 titles, 39 local guides preserved. Progress schema, catalogue, artwork, dependencies, DNS and production untouched. New tests include backup/merge and independent completion; native build and deployment pending.

## Step 12.14-D — animation first tranche (2026-12-11)
Baseline a16b48b / 3826fbac: 79 passing native tests. Added 172 numbered episode identities for 20 seasons; 764 episodes, 1132 searchable destinations, 66/83 seasons covered. {"summary":133,"runtime":132,"date":54} populated fields. Official/authorized listings from Amblin, Netflix, Apple TV, WBD and BBFC classification records; selective independent overviews, source-labelled dates and runtimes. BBFC exact measured durations retained in labels and rounded for existing minute schema. Three animated seasons deferred pending primary evidence (Spy Racers 5/6, Return to the Planet of the Apes). No new titles, changes to prior IDs, storage schema, routes, dependency, art, paid API, production or DNS. Two new native tests. CI and deployment pending.

## Step 12.14-D2 — finish deferred animation lists (2026-12-11)
Baseline 37b2584 / 7b518f71: 81 passing tests. Added 33 episodes, total 797, search 1165, 69/83 season entries with references. All 23 previously pending animated seasons now tracked within current catalogue. Explicit DVD numbering and provenance for 1975 series; see season audit for secondary-source exceptions and date conflicts. 33 summaries, 22 dates, 18 selected runtimes. All 764 existing episode IDs and 328 titles unchanged. No new APIs, dependencies, artwork, storage schema, DNS or production changes. Two new native tests; CI/deployment pending.

## Step 12.14-E — remaining television episodes (2026-12-11)
Baseline 2d59b04 / 8bffaf2d: 83 native tests passed. Added 113 episode references across 14 existing season entries. 910 episode references, 1278 searchable destinations and 83/83 season entries now have numbered lists. Selected new facts: {"summary":93,"runtime":75,"date":101}. Source conflicts and mixed primary/secondary provenance documented in SEASON-COVERAGE-AUDIT.md. Source-specific regional date/runtime labels; disputed historical dates and unsupported facts withheld. No new dependencies, paid APIs, artwork, storage schema, title IDs, DNS, or production changes. Two new tests; CI/deploy pending. Step 12.14-F still requires field-level audit and verification of inherited episodes.

## Step 12.14-F1 — comprehensive structural audit and targeted corrections
85-test baseline 8eac01c. All 910 identities, 83 seasons and 328 titles retained. Added repeatable offline audit and two regression tests. See EPISODE-METADATA-AUDIT.md. Native CI and staging verification pending; external field and URL verification not complete.

## Step 12.14-F2 — external source review tranche
All 261 baseline distinct URLs inventoried, partial direct/indexed content checks and targeted replacements/additions; 265 current URLs. Full source verification remains open. See EPISODE-METADATA-AUDIT.md and EPISODE-SOURCE-REVIEW.json. Three regression tests and opt-in HTTP diagnostics added; CI and deploy pending.
