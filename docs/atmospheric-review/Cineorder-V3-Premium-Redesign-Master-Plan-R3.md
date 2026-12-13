# Cineorder.Top V3 — Premium Redesign Master Plan

**Redesign Plan R3 — owner motion preference correction (13 December 2026):** Appendix C is corrected to reflect the owner’s clarification: only the global cursor-following/pointer-controlled background is rejected. Other animation types are not prohibited by that preference and may be proposed for review. Existing functional, accessibility, performance, rights, security and approval requirements remain unchanged. R2 is preserved separately.

**Date:** 13 December 2026 | **Planning baseline:** R139, commit `897bdb4be0fda9c2b3e0a1474b23b29f1dee8786` | **Budget:** $0 additional operating cost within approved free quotas; domain renewal excluded.

**Status: proposal only.** This supplements the existing R2/R4 master requirements, not a replacement. No source changes, installations, test/build execution, deployment, publishing, permission changes, account activation, independent approval or finding waivers are authorized by this plan. A design approval does not authorize implementation or release.

## 1. Purpose and evidence

Make Cineorder.Top the place people go to understand connected movie worlds, choose the right viewing order and remember what they have watched. A premium result should feel like cinema, work easily on phones, provide accurate facts and be affordable to operate. Do not rewrite the working core simply to change the appearance.

Basis: original uploaded `Cineorder_V3_Master_Requirements_R2.md`; R4 living register in pinned repository `docs/Cineorder_V3_Master_Requirements_R4.md`; R139 `src/worker.js`, `src/site.js`, `src/watch-orders.js`, `src/phase04-acceptance.js`, `src/phase05-acceptance.js`, `src/approved-media-registry.js`, and prior pinned source audit; owner desktop screenshots and mobile-emulation evidence, including `smallpdf-convert-20261213-153621.zip` (108 image entries); UI-01–25 from preceding reviews; G and H preserved evidence. The screenshot findings are visual observations, not a fresh automated browser test. The staging version visible in screenshots has not been independently correlated to a deployed commit. Mobile emulation is not a physical iPhone test. Clone Wars chronology supplementary screenshot is still missing; no need for more mass screenshots now.

Current: 39 local guides + external Marvel destination, 328 title/season records, 910 episode records. 41 theme compositions and 1,238 generated variants are previous implementation counts, not approved artwork. 369 sharing proposals, three logo candidates; zero entries in approved-media registry. The latest coverage screenshot displays 328/328 story summaries, dates/schedule and sources, 245/245 non-season runtime fields and 910/910 episode summary/runtime/date/source fields; 322/328 direct official trailers. Presence does not mean verified or licensed; not all fields have the same meaning or applicability. Retain the older source and rights gaps. Desktop subjective average 56.9/100; mobile 48.8/100. Proposed 90+ visual aspiration is not a release metric or completion estimate.

## 2. Visual direction: Cinematic Atlas (proposed)

Use a common, elegant dark cinema shell with a warm gold accent, white text, clear navigation and distinctive worlds. Keep the exact upper-left name Cineorder.Top. Use deep charcoal #10151F, warm gold #F2CC88, white #F4F5F8, secondary silver #B3BDCD from existing brand proposals, subject to contrast tests. Retain accessible light theme. Typography candidates: Manrope for headings and Inter for body, or system font as first low-cost fallback; no branded franchise fonts. Use at most two families and limited weights, locally served WOFF2 files after exact file licensing review. Use meaningful SVG icons from Lucide after reviewing ISC/MIT notices; plain text labels for key actions. Do not use icon-only destructive controls. Sequence, Frame Path and Orbit Route are existing logo candidates; test new options against them, small sizes, light/dark and mark similarity. No logo automatically selected or approved.

Three design directions to present for owner choice at the next milestone: (A) Cinematic Atlas — immersive cinematic hero, tailored worlds, elegant editorial structure (recommended); (B) Collector's Library — poster-forward compact cards, dense information, personal collections; (C) Timeline Observatory — timeline-first, era maps, useful progress, cinematic accents. These are prose directions, not completed visual mockups. Produce representative concepts for home + guide + mobile first, using original review-only art and clear placeholders. Choose before scaling to all 39 guides.

Shared building blocks: compact header, search, breadcrumb, responsive grid, poster/landscape media slot, title metadata chips, progress bar plus numeric text, status badge plus label, expandable evidence section, accessible dialogs and empty/error states. Page templates share behavior but each universe varies composition, atmosphere, texture, color, decorative motif, typography within common type rules and chapter/timeline design. Examples: Star Wars distant original orbital scene and era-based timeline; Avatar original bioluminescent landscape and fluid accents; Wizarding World original candlelit stone library; Middle-earth original mountain landscape and map-like textures; MonsterVerse original stormy coastline and scale; John Wick original neon city. Avoid reproducing identifiable characters, exact movie scenes, franchise logos or trade dress unless cleared. No sound autoplay or forced animation. Honor reduced motion; light theme and keyboard access remain.

## 3. Page-by-page plan

Priority P1 = first visitor-facing work; P2 = next feature/content pass; P3 = separately gated future work. Acceptance is proposed, not tested.

| Page | Change | Keep and verify | Priority |
|---|---|---|---|
| Global header/footer | Compact brand, search, menu and clear active page; mobile menu, optional bottom nav with Home/Explore/Orders/My list; footer grouped into guides, support, rights, policies | Every route accessible, keyboard/focus/escape, theme persists, no content hidden by fixed controls | P1 |
| Homepage `/` | One visually immersive hero, search near top, upcoming release strip, continue watching, saved guides and curated universes; useful empty state without oversized box | Counts accurate, recommendations labeled editorial/personal, recent activity ordering, no fake popularity; no spoilers by default | P1 |
| Universes `/universes` | Landscape world cards, genre/type filters, alphabetical and progress sorting, saved-only and search, consistent grid and compact list | 39 local + external Marvel clearly marked; all cards reachable, counts and progress retained; no extra catalogue duplication | P1 |
| Universe guide `/guides/:id.html` | Shorter hero, progress bar, next unwatched, quick order switch, films/series filters, era/phase grouping with collapse, responsive list and poster view; optional jump links | Exact current ID order for unchanged route; editorial regrouping cannot change canon; sources, excluded items, story uncertainty and watched state remain | P1 |
| Movie `/title/:id` | Prominent title, year, runtime, age rating region, genres, status, clear trailer and IMDb links; concise spoiler-safe overview, cast grid where permitted, related sequence | Verified facts only, explicit unavailable fields, separate rating vs age classification; stable IDs; no rights-unapproved embeds/photos | P1 |
| Series/season `/title/:id` | Show season and episode count, season selector, episode list with progress, runtime where sourced, compact previews | Preserve independent whole-season and episode flags; show 0/22 etc, no automatic marking or double-counted runtime; broadcast vs story order labeled | P1 |
| Episode `/episode/:id` | Series name + S/E number + title, quick metadata, watched button, previous/next/all episodes, spoiler panel; landscape thumbnail slot | Episode identity, parent, broadcast order and separate chronology route; source dates and duration; no invented metadata | P1 |
| Watch-order studio `/watch-orders` and `/watch-orders/:id` | Searchable universe chooser, compact mode selector, clear numbered timeline/era groups, runtime and completion summaries, custom editor with up/down/remove, optional accessible drag/drop | Release/approximate story/recommended/films/custom and approved branch modes; existing order preferences separate; unknown runtime label; no destructive editing without confirmation | P1 |
| Universe relationships | Reflow cards into vertical tree or wrapping nodes instead of narrow columns; text alternative for graph | Full names readable even at 320px; separate adaptations and crossovers clearly distinguished; no invented common canon | P1 |
| Clone Wars chronology | Episode-level sequence with film insertion, jump-to-season, filters, current progress | Keep source-linked official sequence separate from approximate broader story route; all existing episode IDs | P2 |
| Search `/search` | Result thumbnails (cleared/fallback), tabs All/Universes/Movies/Series/Episodes, compact filter drawer, pagination, clear filters, match context and aliases | Exact/relevance and fuzzy matching, source-supported actor/director filters, full catalogue coverage; no unsupported trend stats | P1 |
| My watchlist `/watchlist` | Personal dashboard: completion, known hours, watched/watching/planned/paused/dropped, saved guides first, recent activity, next episode, progress charts and filters; move all-universe browse behind secondary link | Current counts, whole-season/episode semantics, legacy imports without invented dates, privacy, no automatic deletion; no actual playback tracking claim | P1 |
| Release radar `/release-radar` | Date-grouped list and calendar, upcoming/past-announced/delayed/unknown filters, regional badges, countdown for exact date only, image slots, franchise links | Studio announcement and region/date precision; no false release/availability claim when date passes; retain checked date and source; six existing records not complete calendar | P2 |
| Data vault `/data-vault` | Three compact sections: Download backup, Restore backup, Recovery/reset; plain-language merge vs replace comparison, preview before confirmation; advanced raw recovery collapsed | Keep all pre-change snapshots, safe imports, unknown IDs, 1 MB existing limit unless reviewed, merge conflict behavior, reset warning covering all tracked data and custom orders; do not actually reset real data for testing | P1 |
| Brand review `/brand-review` | Design approval workspace, concise logo/favicons and share previews, grouped universe list, sample social cards | Retain existing 369 proposals; use original preview art only; no unapproved logo or Open Graph deployment | P1 |
| Coverage/source audit/media credits | Clear coverage counts and per-field drilldown; move internal audit detail behind secondary link/owner-only workflow if approved; concise public evidence and credits remain available | Never conceal uncertainty, required attribution, missing facts or editorial policy; 322/328 trailer coverage vs verification; preserve evidence access | P2 |
| About/FAQ/how-to-watch/Privacy/Terms/404 | Human-friendly wording, contact/corrections/takedown process, useful fallback links and clear staging indication | No false legal assurances; maintain old URLs, policy accuracy and noindex in staging | P2 |
| Proposed simple owner editor | Offline/synthetic-data form for adding/editing movies, episodes, sources, orders, preview diff, validate then export proposed changes | No public admin, no credentials, no Windows private backend activation, no automatic writes to live catalogue, keep IDs and version history; separate design/security approval | P3 |
| Proposed profile/cloud sync | Optional account, private progress synchronization, opt-in collections, export/delete, conflict resolution | Guest mode always works; no new auth/database until approved; server validation and per-user authorization | P3 |

## 4. UI finding register — every item retained

| ID | Observation / requirement | Proposed fix and proof |
|---|---|---|
| UI-01 | No authentic imagery | Cleared individual asset or original approved fallback; provenance check before use |
| UI-02 | Weak distinction between worlds | Test representative themes then scale across all guides; owner approves each family |
| UI-03 | Weak homepage hero | Review home mockup desktop/mobile; hero does not block search or content |
| UI-04 | Repetitive movie/episode art | Distinct assets with suitable crops, missing-art fallback, clear decorative labeling |
| UI-05 | Excessive scrolling | Compact rows, grouping, jump links; record scroll-to-first-title improvement |
| UI-06 | Excessive technical language | Plain-language summaries and expandable evidence, preserve attribution and caution |
| UI-07 | Basic timeline | Accessible timeline with numbering, mode, era labels and progress; compare ID sequences |
| UI-08 | No graphical personal statistics | Numeric and chart views with known-only runtime and no double-counting |
| UI-09 | Plain search | Compact cards, result types, filter and pagination checks |
| UI-10 | Relationship diagram word wrapping | Responsive node layout; test long names, zoom and 320px |
| UI-11 | Important movie info too low | Move core facts/actions into hero or immediate summary |
| UI-12 | Basic releases | Date groups/calendar and region-aware labels, no fabricated countdown precision |
| UI-13 | Limited universe filtering | Category/status/sort filters with empty-state and reset |
| UI-14 | Unfinished brand | Logo, palette and favicon options; owner approval, rights and legibility checks |
| UI-15 | Basic navigation/footer | Consistent active links, useful support and legal groups |
| UI-16 | Oversized mobile nav | Compact menu, accessible controls, no obstruction |
| UI-17 | Large responsive cards | 2-column where readable, 1-column when necessary; list choice remains |
| UI-18 | Mobile filters take space | Collapsible filter drawer with selected count and clear button |
| UI-19 | Slow access to orders on mobile | Order controls above fold where feasible, jump to titles, no sticky overlap |
| UI-20 | Mobile excessive scroll | Compact summaries and expandable lower-priority content |
| UI-21 | Mobile dashboard | Summary tiles + saved/active first, filters, avoid full catalogue repetition |
| UI-22 | Mobile movie facts placement | Core metadata and tracking near top, no text clipping |
| UI-23 | Technical language on mobile | Same plain wording and source disclosure as desktop |
| UI-24 | Weak mobile progress indicators | Accessible progress meters with numerical labels and accurate state |
| UI-25 | Physical device/touch testing | Test actual iPhone Safari and representative Android if available; keyboard, touch, zoom, orientation |

All are open improvement items, not fixed bugs. The observed contentscript.js warnings may be extensions; compare clean profile only after approval. No app attribution established.

## 5. Artwork and data: the genuine zero-cost challenge

There is no verified comprehensive free commercial movie-poster, backdrop and episode-thumbnail source. TMDB developer API is for non-commercial use; commercial permission required before relying on it. IMDb's downloadable datasets are personal/non-commercial; direct reference links remain distinct. Wikidata CC0 applies to structured data, not linked images or every third-party source. TVmaze's public API data uses CC BY-SA; attribution and share-alike scope must be reviewed and tracked before integration, not assumed to license every third-party poster. Wikimedia Commons file-specific license, creator, attribution, changes, personality/trademark restrictions and commercial rights need review. Official studios and YouTube direct links can support facts and navigation, not automatic copying or video/image hosting. No scraped images, Google Images downloads, CDN hotlinks or copying press materials solely because publicly visible. No ratings/streaming feed without permissions. No YouTube embed or CSP weakening at this stage; direct verified trailer links remain.

Recommended dual track: design with high-quality original world-inspired art first; independently source permitted authentic assets per title when possible. Original art can be generated or authored for review; record tool terms, prompt/origin, reviewer, trademark/likeness and rights evidence, approval; avoid exact reproductions. A generated image is not automatic clearance. No guarantee all 328 titles and 910 episodes can get authentic media for $0. Use clear decorative fallback or text if unavailable. Do not ask owner to download hundreds of posters. If owner has permission, supply the original file and license/permission evidence, not just an image URL.

Proposed asset slots (not mandatory individual file counts): 1 home hero, 39 world landscapes (+ separate Marvel link artwork if cleared), 328 portrait slots, 910 episode landscape slots, up to 6 selected release slots initially, 369 existing social design proposals. Reuse approved assets where justified; don't create separate poster for every season/episode unnecessarily. Illustrative maximum for one independent file per slot, excluding social and variants: 1,284 slots. Use responsive sizes and a quota estimate before production. Review sample assets for 3 worlds first, then batches.

Suggested export targets: portrait 2:3 (e.g. 600x900), world landscape 16:9 (1280x720), hero 1600x900 or 1920x1080 desktop with mobile crop, episode 640x360, share 1200x630. WebP/AVIF with suitable fallback; target 30–80 KB thumbnail, 80–200 KB card, 150–350 KB hero where quality permits; not hard limits. Reserve dimensions; lazy-load below fold, prioritize main hero, no autoplay. Use current same-origin media approval mechanism; don't introduce new remote scripts or loosen security policy just for images. Asset ledger: ID, path, source, creator/rightsholder, license, commercial permission, attribution, modifications, derivative scope, file hash, dimensions, approval date/status, applicable takedown contact. Pending means not publicly enabled.

## 6. Free resource and tools decisions

| Resource | Purpose | Decision |
|---|---|---|
| Wikidata | Structured movie/cast/ID facts | Preferred research candidate, CC0 only for structured data; verify facts and sources |
| TVmaze | TV/season/episode facts | Conditional, CC BY-SA and provider/source rights review |
| Wikimedia Commons | Select photos/assets | Conditional, file-level rights, no blanket approval |
| Studio sites and official trailers | Verify dates, facts and direct links | Reference only unless separate permission |
| TMDB / IMDb datasets | Movie data | Do not activate commercial ingestion without appropriate rights |
| Inter / Manrope | Readable UI / headings | OFL candidates; exact release, files and notices review; system fonts fallback |
| Lucide | UI icons | ISC/MIT candidate, exact notices; selected local SVG only |
| GitHub (existing) | Version control, private source, rollback | Keep; read-only now, no push until approved; avoid auto-deploy triggers |
| Cloudflare (existing) | Staging and hosting | Keep; verify account's actual plan and usage before any deployment |
| Figma or local design preview | Optional owner review | No required account or paid plan; use only if authorized, never upload private evidence without approval |
| Adobe/Canva | Optional asset work | Not required; review terms and export/AI limits before use |
| Browser/Playwright, Lighthouse, axe | Later QA | Free/open tooling candidates, approved versions and installation only after separate gate; actual Safari still needed |
| Context7, Firecrawl, Ahrefs/OpenSEO | Optional documentation/research/SEO | No required connections; check usage quotas, don't send private materials; native alternatives first |
| Search Console / Cloudflare Web Analytics | Later SEO/analytics | Evaluate privacy and approval; no staging indexing |
| Turnstile | Later form abuse prevention | Free candidate, not needed for current read-only site; separate approval |

No new API key or plugin is needed to choose the visual design. No paid subscriptions, credentials, secrets or recovery codes requested. Connector credits and AI image usage may have limits; use only existing included allowance or free alternatives. Free service availability does not guarantee unlimited scale or free independent professional review.

## 7. Proposed simple architecture and cost control

Keep the existing reusable JavaScript/CSS/server-rendered route foundation; no framework migration for visual polish. Separate catalogue source from shared design components and approved assets; preserve stable URLs and storage keys/schemas. Evaluate serving static public pages/assets without invoking the Worker, retain search/other necessary dynamic functions, avoid loading all data in every page. No stack change authorized. R139 permits only GET/HEAD, has no-store, noindex, self-only assets/scripts/connect and strict CSP; preserve guards in current staging and any approved prototype. Any future caching change must distinguish static versioned public assets from personal information and maintain staging noindex. Keep the older SQLite private administration tools disabled; a simple owner-only editor could generate proposed JSON patches using synthetic data first, no real data write, no public admin or unsafe storage. Confirm rights, validation, changes diff, backup and rollback before integrating with source workflow. No automatic commits.

Cloudflare published Workers Free limits reviewed 2026-12-13: 100,000 Worker requests/day, 10 ms CPU per HTTP invocation, 20,000 static files per version, 25 MiB per asset; direct static assets requests are free under documented configuration. Existing R139 dynamically serves routes/assets: do not assume it is already using static free delivery. Account plan/usage not verified. Example: at four Worker invocations per visit, 100,000/day equals 25,000 visits/day theoretical maximum, before other use; not a traffic guarantee. Monitor at 70% and stop/review at 85% of quotas (proposed), degrade nonessential features and do not upgrade automatically. Check builds, storage, egress and API quotas before release. No artificial 74-file cap.

For later accounts compare: (A) local-only progress now (no new infrastructure); (B) Supabase Free managed auth + database, public data kept separate, per-user access policies; advertised 500 MB database, 50,000 monthly active users, 5 GB egress and inactivity pause; verify current limits before setup; (C) Cloudflare D1 SQL store plus separately designed authentication — extra responsibility, not necessarily simpler. Recommend A now, evaluate B later. D1/Supabase not needed to make the public site premium. No provisioning or billing. For sync use explicit opt-in, private-by-default records, server-side ownership checks, no service secret in browser, merge conflicts, logout, export/deletion, offline behavior and tests. Keep Windows persistence blocked.

## 8. Full original requirement traceability (R4 IDs)

All OWN-01–10 remain active: exact brand; commercial intent; $0 operating target; no arbitrary cap; rich metadata; world-specific accessible designs; protect V2/IDs/progress; isolated staging; step-by-step guidance and living register; maximize quality. Original R4/R3/R2 wording and historical records control acceptance. Table maps planning work, not closure.

| ID | Where addressed / remaining obligation |
|---|---|
| CAT-01 | 39 local + external Marvel; owner decision merge/link, audit missing universes, no external site changes |
| CAT-02 | Scope rules, all covered formats, adaptations/crossovers/editions; disclose exclusions; Sonic animation/live action scope not silently expanded |
| CAT-03 | Original summaries and spoiler-aware content, audit actual claims despite populated counts |
| CAT-04 | Rich details/episode pages, source/region/edition/unknowns and factual review |
| CAT-05 | Direct verified IMDb/trailers, rights-gated ratings and country streaming availability |
| CAT-06 | Release radar, dated schedule precision, rechecks and status |
| CAT-07 | Original articles, authors, canon and correction policy; editorial backlog |
| ORD-01 | Verify each release/story order with source and uncertainty; no arbitrary chronology changes |
| ORD-02 | Canon/essential/optional/cuts/branches/crossovers, honest editorial labels |
| ORD-03 | Custom reorder/remove, accessible labels, backup, stable IDs and migration |
| ORD-04 | Known-runtime subtotal, no unknowns or duplicated season/episode totals |
| UX-01 | Distinct worlds, common accessible shell, owner theme review |
| UX-02 | Authentically licensed assets or cleared fallback, responsive/missing art |
| UX-03 | Detail pages, grid/list, timelines, relationships, spoiler control |
| UX-04 | Homepage, releases, recent activity and suggestions |
| UX-05 | Mobile-first, keyboard, contrast, reduced motion, physical device and existing Phase 05 checks |
| UX-06 | Exact brand, logo/favicon/palette, light/dark, unique sharing cards and approval |
| USR-01 | Guest-first, optional approved account and conflict-aware sync |
| USR-02 | Statuses, episode tracking, known hours, history/statistics and achievements later |
| USR-03 | Collections and custom routes; opt-in sharing only with privacy controls |
| USR-04 | Safe backup/merge/replace/reset/recovery, storage failures, cross-tab and V1/V2 migration |
| USR-05 | Account export/deletion, per-user permissions, abuse prevention and no exposed secrets |
| SRC-01 | Fuzzy/exact search, filters, aliases, actor/director, paging and full scope |
| SRC-02 | Optional privacy-safe history/trends; Marvel search only if integration approved |
| TECH-01 | Canonical catalogue, no duplication, reusable indexable routes and stable IDs |
| TECH-02 | Simpler approved owner tool, backend decision, migrations, backups, quotas, cache |
| TECH-03 | Specific V2 defects targeted verification, robust storage/relevance/cross-tab etc. |
| TECH-04 | Approved regression, staging/rollback, security policy, 404, bot protection and monitoring |
| TECH-05 | Optional PWA/offline only if safe, not current release assumption |
| OPS-01 | Preserve/map 35 old canonical URLs, robots/sitemap, staging remains noindex |
| OPS-02 | Accurate unique social metadata and Movie/TVSeries/TVEpisode/BreadcrumbList schema, no fake ratings or dates |
| OPS-03 | Contact, feedback, copyright/takedown, corrections, policies and credits |
| OPS-04 | Search Console, privacy-conscious analytics, quotas/incident response after approval |
| OPS-05 | Optional notifications, newsletter, languages and moderated community retained |
| OPS-06 | Commercial data/media/font/icon/dependency clearance and monetization/consent review before revenue |

21 original preparation items: (1) confirm actual Cloudflare free plan/usage later; (2) existing GitHub; (3) existing private repo; (4) lawful data API decision; (5) database choice deferred; (6) Google sign-in conditional; (7) Turnstile conditional; (8) Search Console production only; (9) analytics approval; (10) public support email owner approves; (11) logo/design approval; (12) exact brand retained; (13) commercial intent established; (14) Marvel link vs merge; (15) scope/canon rules; (16) latest V2 backup and rollback verify; (17) production-origin progress migration test; (18) existing separate staging; (19) existing connectors as needed, least privileges; (20) rights and actual free quotas; (21) final feature scope and release approval. None removed; no account signup required now.

## 9. Delivery order and owner checkpoints

This is a proposed sequencing layer over the original 14 phases, not a cancellation. Content accuracy and rights research can run alongside design proposals. Implementation requires a separate explicit owner decision and must respect existing security gates, including execution/commit restrictions.

| Stage | Output | Owner decision / acceptance |
|---|---|---|
| 1. Audit | Screenshot-based main areas reviewed 12/12; source requirement mapping and this plan | Acknowledge plan; functional, physical-device and supplementary chronology review pending |
| 2. Content and rights baseline | Correct source/ID inventory, prioritize missing/uncertain content, determine legal art options and scope | Decide Marvel and inclusion scope when reached; approve any media rights decision separately |
| 3. Design concepts | Three visual directions; choose home/guide/mobile; typography/logo, theme samples | Choose design before implementation; preview only |
| 4. Core visitor experience | Approved responsive shell, home, universe, movie/episode, search, watchlist, order, backup layouts; preserve behavior | Approve separate isolated implementation scope; test visual and progress continuity |
| 5. Simple management and optional sync | Form workflow proposal, backend/privacy decision; no activation by default | Separate architecture/security and provisioning approvals; keep Windows private system off |
| 6. Commercial/SEO | Source/asset clearance, accurate metadata, contact/policy, migration URL map and monitoring | Confirm scope, rights and cost; monetization not automatically enabled |
| 7. Acceptance | Independent review as required, full regression, functional, real device/accessibility/performance, backup/rollback | Resolve findings/gates through evidence, no waivers by this plan |
| 8. Release | Approved staged build, production migration and rollback plan, explicit separate launch authorization | Only after existing gates; never deploy automatically |

Design sample before broad changes: 3 home/guide/mobile directions, then Star Wars, Avatar and one contrasting universe; review before scaling. Keep one clearly described owner task at a time. No commands unless necessary; explain purpose, exact changes and risks first. No arbitrary time promises. Each milestone reports what was changed, evidence, pending tests, owner decision and next task.

## 10. Acceptance checklist (proposed measurable targets, not passed tests)

- UX: all primary pages responsive at 320, 375, 390, 768, 1024, 1440 CSS px; no horizontal overflow except intentionally scrollable accessible elements; menu reachable by keyboard/touch, visible focus and no sticky overlay hiding content. First guide controls and first title reachable with fewer scrolls than baseline. Respect reduced motion, light/dark and WCAG 2.2 AA target; normal text contrast 4.5:1, large 3:1, 44px preferred touch targets, 400% reflow and manual screen reader tests. Retain Phase 05 original 112 route/112 resize cases + seven interactions and physical device checks (or formally approved equivalent, not silently waived).
- Performance: aim LCP ≤2.5 seconds, INP ≤200 ms, CLS ≤0.1 at 75th percentile where field data exists. Lab Lighthouse not field proof; collect baseline and after results under same settings, actual low-bandwidth/mobile. Proposed initial page budgets JS ≤100 KB compressed, fonts ≤120 KB compressed, initial transfer ≤500 KB typical or explicitly justified; measure before adopting thresholds. Avoid autoplay, reserve image space; asset sizing and quota test.
- Functional: search typo/exact/filters/pages, grid/list, each viewing mode/custom edit, tracking/reload/cross-tab, episode and season independent, empty/error states, source/IMDb/trailer links, region dates, backup merge/replace with synthetic data, corrupt/oversize inputs, reset and recovery, no automatic reset of owner data. Verify all existing IDs and route mappings and export/import compatibility with V1/V2, no change to production browser state.
- Content: field coverage separate from verified/licensed facts; correct dates/regions, explicit unknowns, source notes; no unsupported canon, rating or availability assertions. Rights register includes every actually shipped asset, data source, dependency and required notice; reviewer acceptance remains required.
- Security/operations: preserve safe HTTP methods, CSP, staging noindex, private storage refusal, no secrets, owner data isolation, no public admin. Approve source/toolchain/dependency tests separately per existing gates. Verify free quota and backup, rollback, all outstanding commercial/security findings and independent review; no launch until approval. No execution authorized by this checklist.

## 11. Who supplies what

**Now:** owner only reviews the plan and chooses a visual direction from concepts. No poster collection, API accounts, software installs, contact with auditors, PowerShell or payments now. Assistant handles design proposals, research, mapping, asset briefs, icons/font licensing candidates, source/code plans, tests and documentation; future execution only if tools/permissions are available and separately approved. No guarantee of free third-party licences, independent approval or unlimited AI/connector credits.

**Later, one task at a time:** owner approves final logo and styles; supplies any already-licensed artwork and written permissions if available (optional); decides Marvel integration and scope; confirms latest V2 backup and free-plan dashboard if required; approves support email; tests representative real phone/laptop interactions; decides whether accounts and monetization are worth adding; confirms independently reviewed final acceptance. Never send password, OTP, API secret, full browser data or personal account screenshots. Independent qualified reviewer must assess the original security/commercial obligations; an assistant cannot self-certify. If free review cannot be obtained, keep affected approval gate blocked and evaluate a documented scope decision separately without weakening protections.

## 12. Step 7 preservation and release state

Historical Step 7 (Phase 06-C.3) remains 10/12 (83.3%) roadmap, 10/10 evidence preparation, NOT V3 completion. Commercial D 8/9, E provenance 7/7, F reproducibility 6/6 documentation, G 32/32, H packaged 168/168 inputs and 176/176 non-manifest member hashes historically. No reviewer secured; 0/9 controlled reproduction execution gates authorized. F-01–10, D6-01–09 and F7-01–13 all open; no finding closed or waived. Original 26 high, 4 medium, 2 governance classifications retained. Windows private ACL/private ancestor/junction/hardlink tests passed within scope, public ancestor weakness confirmed, symlink limitation and race/handle-bound acceptance pending. Historical R138 Windows 327 pass/8 skip, Linux 332 pass/3 skip, zero reported failures; not rerun. Windows persistence rejection passed historically, not positive persistence approval. 53/113 archives collected, 53/53 verified historically; 60 absent optional classified, Linux GNU 49/54, five missing. 113 licences classified; 45/45 notices, 10 registry records, 33 reported attestation records, 20 statements, four upstream revisions and 15 recovered documents; original ZIP missing, 29 Sharp components and actual distribution not cleared. Six reconstructed Git trees, 420/427 tracked index, seven omissions explained; unsigned commits and authenticity limits remain. 159 declared edges, 145 compatible present targets, 14 absent optional peers; 74 engine declarations, 29/29 x64 declared constraints and 6/6 PE architecture headers; no controlled install/native execution or reproducible build. Missing evidence M01–M16 retained in H. Phase 03–05 acceptance incomplete, including all six UX gates and five commercial gates. Current main screenshot audit 12/12 areas, physical-device/functional/chronology pending. No new approval, installation, source mutation, deploy, production/DNS, authentication, provisioning, billing or external disclosure. Phase 06-C.4 locked.

## 13. Reference links checked for planning (not permission to integrate)

- Wikidata licensing: https://www.wikidata.org/wiki/Wikidata:Licensing ; data access: https://www.wikidata.org/wiki/Wikidata:Data_access
- TVmaze API: https://www.tvmaze.com/api ; copyright: https://www.tvmaze.com/site/copyright
- Wikimedia Commons reuse: https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia
- TMDB API FAQ: https://developer.themoviedb.org/docs/faq
- IMDb datasets: https://developer.imdb.com/non-commercial-datasets/
- YouTube policies: https://developers.google.com/youtube/terms/developer-policies
- Inter license: https://github.com/rsms/inter/blob/master/LICENSE.txt ; Manrope OFL: https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt
- Lucide license: https://lucide.dev/license/
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/ ; static assets billing: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/ ; D1 pricing: https://developers.cloudflare.com/d1/platform/pricing/
- Supabase free plan: https://supabase.com/pricing
- WCAG 2.2: https://www.w3.org/TR/WCAG22/ ; Web Vitals: https://web.dev/articles/vitals

Limits and provider terms can change; verify when selecting an actual service. This document is a new standalone planning file, not a source-controlled requirements edit, security clearance, legal opinion or implementation.

## Appendix A — Preserved outstanding findings (G register)

| ID | Classification | Proposed severity | Status |
|---|---|---|---|
| F-01 | Confirmed weakness | High | Open — no waiver |
| F-02 | Capability and evidence gap | High | Open — no waiver |
| F-03 | Confirmed configuration gap | High | Open — no waiver |
| F-04 | Provenance gap, partly resolved | High | Open — no waiver |
| F-05 | Unverified security control | High | Open — no waiver |
| F-06 | Incomplete security audit | High | Open — no waiver |
| F-07 | Reproduction unverified | High | Open — no waiver |
| F-08 | Commercial clearance pending | High | Open — no waiver |
| F-09 | Mandatory governance blocker | Not rated | Open — no waiver |
| F-10 | Incomplete archive coverage | High | Open — no waiver |
| D6-01 | Distribution evidence gap | High | Open — no waiver |
| D6-02 | Native-component evidence gap | High | Open — no waiver |
| D6-03 | Copyleft evidence gap | High | Open — no waiver |
| D6-04 | Archive licence evidence gap | High | Open — no waiver |
| D6-05 | Licence applicability gap | High | Open — no waiver |
| D6-06 | Missing deliverable | Medium | Open — no waiver |
| D6-07 | Licence choice undocumented | Medium | Open — no waiver |
| D6-08 | Evidence custody incident | Medium | Open — no waiver |
| D6-09 | Mandatory governance blocker | Not rated | Open — no waiver |
| F7-01 | Confirmed configuration gap | High | Open — no waiver |
| F7-02 | Historical evidence gap | High | Open — no waiver |
| F7-03 | Confirmed engine mismatch | High | Open — no waiver |
| F7-04 | Confirmed pinning gap | High | Open — no waiver |
| F7-05 | Missing target bytes | High | Open — no waiver |
| F7-06 | Native runtime evidence gap | High | Open — no waiver |
| F7-07 | Repeat build evidence gap | High | Open — no waiver |
| F7-08 | Confirmed conditional behaviour | High | Open — no waiver |
| F7-09 | Confirmed branch-level digest gap | High | Open — no waiver |
| F7-10 | Conditional validation concern | High | Open — no waiver |
| F7-11 | Confirmed conditional behaviour | High | Open — no waiver |
| F7-12 | Native source-build dependency gap | High | Open — no waiver |
| F7-13 | Platform coverage gap | Medium | Open — no waiver |

Exact acceptance tests, affected components, reviewer conditions and evidence remain in both unchanged G registers. All approval flags in the G register are false.

## Appendix B — Evidence fingerprints

Recalculated from mounted files; all 12 entries below match the earlier reported baselines. No original file was overwritten.

| File | SHA-256 |
|---|---|
| Cineorder-R139-Commercial-Licence-Findings-D7.md | `f87127c6d4206739f0e275b62c27e24e2137bf16dacace147d85368e950535fe` |
| Cineorder-R139-D7-Licence-Register.json | `4dc05f784d71254f7a9023f981623934a1712f4c2ca041c52749fce45dc46851` |
| Cineorder-R139-Git-Provenance-Addendum-E7.md | `6af040c73aaa847d7690fcca7c145fe78ad8a13ff42fd06be6d196bb66788a84` |
| Cineorder-R139-F3-Platform-Archive-Register.json | `aacc6713cdeb8fe1eeb9eb5d4a36d1466ef338a42bdd23c0a60e9806fe02c034` |
| Cineorder-R139-F5-Reproduction-Protocol.md | `ba46712128772e406c1cc8b67704cee6c52ea2f80416ecee8477435209048deb` |
| Cineorder-R139-F6-Reproducibility-Addendum.md | `0b1e09518d1b888a5aa32cf7b87b5e09f0284852e800ae6f9a5d2b9117246800` |
| Cineorder-R139-G-Security-Findings-Register.md | `84679120a39abd8d2a95ca20f3c8f68331afc14fd12156db64177bba3a729d97` |
| Cineorder-R139-G-Security-Findings-Register.json | `dbfd579b644ed3f7287dbc04fe81dae921e9fdf99642c634f2e1a04d4b6f8335` |
| Cineorder-R139-H-Private-Reviewer-Package.zip | `e90272caf4f206f718412dd5812b192bb5411bdc4212401623d4cfcf80d831ee` |
| Cineorder-R139-H-Owner-Only-Evidence.zip | `d92955b64ca319f68fa1841e99a231c87837ca894dd1cd58507e802452643b96` |
| Cineorder-R139-H-Package-Verification.md | `08c88177dc1bb5891a3017db15117696879aa01ebad6326d3ca8818855611b5e` |
| Cineorder-R139-Independent-Reviewer-Engagement-Plan.md | `e8cc27847ae65ca732fa0a78a09697acf5e58323e8197b2a50c05ed8d468afc5` |

---

## Appendix C — Owner visual references and calm cinematic interaction specification (Redesign Plan R3)

**Recorded:** 13 December 2026. **Scope:** design planning only, based on eight owner-supplied screenshots, the accompanying preference message, and the subsequent explicit correction of its interpretation. R139 application baseline and original R2/R4 project requirements remain unchanged. This appendix takes precedence over earlier *proposed visual styling and motion defaults* in this redesign plan only. It does not supersede any safety, rights, cost, functional or release gate. The owner supplied inspiration, not a final logo, palette, finished mockup, asset licence or authorization to implement. Do not assume the owner has selected one of the earlier A/B/C choices in full.

### C.1 — What the owner actually likes and dislikes

Owner-stated preferences: emotionally appealing UI, smooth-feeling buttons and well-blended background colours. The owner rejects only global cursor-following or pointer-controlled background effects. The owner explicitly corrected R2: liquid movement, moving lines, moving sky/clouds and other animation types are not banned. They may be considered, without assuming that every effect is desired or approved. A button changing appearance when the cursor approaches or hovers is acceptable. The references are ideas, not instructions to clone their websites. Static screenshots do not establish the original implementation, animation technology, frame rate or asset rights; motion preferences come from the owner's explicit message.

Design interpretation (proposed): **Cinematic Atlas — Calm Cinematic / Atmospheric Luxury refinement.** Make the interface feel alive through composition, depth, lighting, precise local feedback and tasteful optional motion. A static scene can still look cinematic; autonomous or scroll-based motion may also be proposed without linking the background to cursor position. Keep Cineorder's identity, watch-order purpose and existing layout choices; borrow design principles, not other sites' brands, copy, code or artwork. The proposed style can combine Atlas immersion, Collector's Library density and Timeline Observatory clarity without forcing a single rigid template. Final visual approval remains pending.

### C.2 — Detailed review of all eight screenshots

| Reference | What the screenshot shows | Design lesson for Cineorder | Avoid or leave out |
|---|---|---|---|
| Ref 01 — Altitude first frame | Night landscape, warm lights below a blue sky, centered serif headline, fine grid borders, translucent pill-shaped form, warm-to-cool button | One emotionally powerful cinematic hero, quiet navigation, refined type hierarchy and subtle glass panel | Cursor-linked cloud/liquid, copied imagery or travel-specific text; independent sky or shooting-star motion may be reviewed |
| Ref 02 — Altitude second frame | Same layout, different visible sky/cloud highlights; dark lower information strip blends into the scene | Maintain visual continuity from hero to the next section using layered gradients; keep statistics secondary | Background tracking pointer; no assumption about the original mechanism |
| Ref 03 — Relay hero | Black/olive background, luminous curved streaks, pill CTA, layered dark panels, contrasting serif italic and sans headings | Soft controlled glow, clear focal point, distinctive type pairing and elegant depth; optional still or animated light motif | Cursor-following background effects and workflow panels unrelated to movie discovery; independent ribbons, liquid and lines may be reviewed |
| Ref 04 — Relay lower section | Fine dividers, restrained cards, a luminous curved composition across sections | Design connected sections using consistent spacing, quiet divider lines and gradient continuity | Cursor-tracking background effects and text that becomes hard to read over light streaks; independent scroll-driven motion may be reviewed |
| Ref 05 — SinhalaSub detail controls | Strong red trailer button; rounded genre, runtime and ratings pills; subtle translucent borders, soft burgundy/amber background | Rounded icon+text controls, useful information visible at a glance, different semantic treatment for actions and read-only facts | Copying ratings, third-party logos, source code, download labels, view counts or unverified metadata; excessive sizing |
| Ref 06 — SinhalaSub background crop | Dark warm brown/black colour field with smooth blending; only a partial view of the content | A background can be rich and atmospheric without visible moving decoration; use controlled gradients behind content | Claiming exact gradient colours or direction from the crop; low-contrast text; copying site assets |
| Ref 07 — MSK payment section | Dark red/green ambient background, colour-tinted bordered cards, clear icons and labels, floating decorative stars/snowflakes visible | Gentle tinted cards, readable labels, restrained glows and differentiated states | Payment features unrelated to Cineorder, distracting floating snow/stars by default; the latter is a design recommendation, not an explicit owner ban |
| Ref 08 — MSK navigation/footer | Logo glow, search-led header, grouped footer columns, thin multicolour divider and dark ambient red/amber/green background | Search prominence, footer with clear navigation/support/policies, subtle fixed coloured accents | Ecommerce-specific categories/contact details, competing bright colours or intrusive decorative overlays |

The strengths shared across the references are soft light against dark space, a controlled accent colour, rounded elements, low-contrast structural borders, typography with personality, and separation of information from actions. They do not require copying motion. The cinematic hero should carry the emotional weight; functional pages should emphasize usability. The sample movie ratings in Ref 05 are not Cineorder data and are not verified by this review.

### C.3 — Proposed visual system

Keep existing Cineorder brand palette as candidate: charcoal #10151F, gold #F2CC88, white #F4F5F8, silver #B3BDCD. For the new mockups, also evaluate near-black #090B10, dark navy surface #151C29, and muted ambient accent fields. These added colours are proposals, not colours extracted from the references. Maintain accessible light mode; design it deliberately rather than merely inverting the dark theme. Use one primary action accent per section and a restrained semantic palette for status/error/success. Do not rely on colour alone.

- **Atmospheric backgrounds:** layered radial/linear gradients, soft vignettes, world art, restrained local glow, and controlled separation between sections. Smooth dark-to-dark transitions should look like film lighting rather than flat panels or a rainbow. Make contrast stable at all viewport sizes; keep the brightest part away from important text. Gradients and imagery must not follow cursor position. Independent movement, including changes in position, hue or intensity, may be proposed if accessible, performant and separately approved; a static treatment remains a valid option.
- **Surfaces:** translucent-looking dark panels, subtle hairline borders, optional small shadows, 12–18px candidate card radius. Use mostly opaque fallbacks; avoid broad backdrop blur, giant filter layers and expensive continuous compositing. Small rounded buttons can coexist with rectangular information panels. Avoid making every section a boxed card.
- **Typography:** retain Manrope/Inter as proposed candidates with system-font fallback. Test a restrained editorial serif accent for homepage headline/short section titles, not for all data or controls. Candidate only; select exact font licence and file before adding anything; keep limited total font families/weights and existing performance budget. Exact Cineorder.Top wordmark remains; the existing three logo concepts remain unapproved.
- **Spacing:** compact navigation; desktop content width and padding scaled to readable text; mobile first, useful content visible early. Keep consistent title/metadata hierarchy and clear primary action. Let atmosphere recede behind long lists and reading pages.
- **Artwork:** a hero and world-specific cards with still or review-approved motion treatments with responsive crops, approved imagery or original clearly labeled decorative fallback. Do not download or reuse these reference screenshots, film scenes, logos or actor likenesses as site assets. Keep the approved-media gate, rights ledger, exact-file approval, same-origin security policy and all existing source requirements.

Example candidate ambient themes (still or optional motion): Star Wars midnight blue/silver; Avatar deep teal/indigo with bioluminescent atmosphere; Wizarding World deep plum/amber; Middle-earth dark moss/warm gold; MonsterVerse midnight ocean/steel teal; John Wick charcoal/burgundy. These are design proposals; every existing universe receives distinct composition and an owner-reviewed theme family, not just a recolour. No franchise mark or official art authorization is inferred.

### C.4 — Interaction and motion policy (explicit design requirement)

| Effect | Decision | Acceptance intention |
|---|---|---|
| Global cursor-follow glow/spotlight/trail or pointer-controlled homepage background | Excluded | Moving the pointer over empty space must not cause the background to follow or react to pointer position; independent animation may continue |
| Liquid blobs, fluid shaders, moving light ribbons/lines | Optional; review required | May move independently of cursor position; preserve readability, reduced-motion alternatives and performance |
| Moving sky, stars, clouds | Optional; review required | May move independently of cursor position; offer still/reduced-motion fallback |
| Background video, parallax and other motion | Optional design candidates; not approved | Assess separately against existing autoplay, accessibility, rights, performance and cost requirements; no pointer-following background |
| Button hover / cursor-near reaction | Allowed locally | A bounded, modest button-only colour/border/shadow change; no custom cursor or background coupling |
| Button focus and press | Allowed locally | Visible keyboard focus, restrained active feedback, clear touch feedback; no movement required to understand state |
| Card and navigation hover | Proposed locally | Local highlight, border change or other restrained local feedback may be reviewed; no background coupling |
| Menu, dialog, expandable details | Proposed functional feedback | Short fade/transition when explicitly opened or closed; decorative entrance motion is optional, not required |
| Scroll reveals, smooth scrolling, floating particles/snow | Optional; review required | Maintain content access, normal scroll controls, reduced-motion fallback and performance; no global cursor-linked scene |
| Progress display / watched status | Allowed on user action | Accurate progress immediately; optional brief transition, static accessible text remains |
| Reduced motion / touch | Required | Respect prefers-reduced-motion; disable optional transitions when requested, no hover-only information, no custom cursor |

Recommended initial timing: 120–180 ms for local button colours/borders/shadows; at most 200 ms for necessary menu/disclosure feedback, with reduced-motion alternative. These are proposed design defaults, not performance measurements. Default to CSS state transitions using :hover/:focus-visible/:active and appropriate hover-capability detection, not an always-running pointer listener. Keep hover changes bounded to the interactive element, no geometry changes that shift surrounding text, no delayed click target. Pointer proximity effect, if ever tested, must be element-local, optional and review-only; ordinary hover is sufficient. Do not use global pointer tracking to animate a background. Other animation techniques are not prohibited by the owner’s clarification, but require a demonstrated need, accessibility/performance review, dependency review and separate authorization before implementation. Keyboard/touch users receive equally clear feedback. State is not indicated only by motion or glow.

### C.5 — Button and information-chip specification

The reference button feel should be achieved with rounded corners, subtle light, deliberate spacing and responsive state feedback, not with animated decoration. Differentiate clickable controls from read-only information.

| Component | Proposed styling and behavior |
|---|---|
| Primary action (Explore / Start order) | Warm gold with dark readable text, pill or softened rectangle, gentle hover colour and edge highlight |
| Trailer action | Prominent play icon + Trailer label; restrained red or brand gold candidate; direct verified official link, no unapproved embed |
| Secondary (Save guide / Watchlist) | Dark translucent-looking surface, thin border, visible text, local hover/focus |
| Mark watched / Viewing status | Clear state and text with icon; completed state distinguishable by more than colour; no hidden semantics or automatic toggling |
| Order mode / active filter | Compact selectable pill with selected marker and keyboard accessibility; persist existing route preference |
| Genre chips | Small, readable pill; clickable only when genuinely filtering; otherwise display as passive label |
| Year, runtime, age classification | Passive metadata pills with consistent icons where useful; runtime region/edition and rating territory where necessary |
| External score cards | Optional and separately rights-gated; source, scale, date/attribution and verified availability; no fabricated IMDb/TMDB/Letterboxd scores or copied logos; distinct from age classification |
| Backup / restore / reset | Text labels, clear danger hierarchy and confirmation; do not hide or soften away warnings; no automatic mutation |
| Disabled, loading, error | Meaningful readable state, no infinite decorative motion; do not present passive chips as working buttons |

Use 44px preferred touch targets where practicable, compact readable labels and visible focus outlines. Do not use oversized pills everywhere: the movie detail header is a good place for a few meaningful chips; long watch-order rows require compact controls. Actual ratings, view counts, streaming availability and download-quality labels from the reference are not approved requirements. Cineorder remains a watch-order reference, not a streaming/download site. Any optional scores or popularity features require separate accuracy, privacy and licensing decisions.

### C.6 — Apply this visual direction across pages

| Page/area | New design refinement (in addition to section 3) |
|---|---|
| Home | Full-width-feeling cinematic hero (still or independently animated candidate) with readable overlay, elegant heading, search/Explore controls and blended bottom transition. No cursor-reactive scene. Personal content and releases immediately below. |
| Explore universes | Original/cleared landscape cards, muted theme gradients, compact category controls, readable progress, subtle local hover. |
| Universe guide | Distinct cinematic scene, short title/summary, visible completion meter and order selector; era groupings with readable motifs; content remains easily scannable. |
| Movie/season/episode | Cinematic backdrop + poster/thumbnail slot, prominent trailer, compact metadata/action pills, viewing status, safe overview, clear season/episode navigation; source details below. |
| Watch-order studio and Clone Wars chronology | Readable timeline connectors and grouping, clear mode and position, responsive relationship nodes; optional independent line motion must not obscure order; preserve existing sequences and uncertainty. |
| Search | Readable compact list/grid, filter chips, stable readable card colour, no glow that reduces text contrast. |
| My Cinema | Calm dark dashboard, clear numeric metrics, fixed chart/progress bars with optional local state feedback, saved and active guides prioritized. |
| Release radar | Poster/fallback cards, date groupings and region labels; exact-date countdown where verified, no perpetually animated clock effects. |
| Data vault | Quiet functional forms, legible warnings, clear action priority; maintain existing merge/replace/reset/recovery safeguards. |
| Header/footer | Compact search-led navigation, exact Cineorder.Top wordmark, grouped help/guide/privacy links, subtle colour blend and thin divider; no copying ecommerce links. |
| Brand review/coverage/policies/owner tooling | Shared style with less decorative intensity, accessible evidence and forms; no admin or account activation. |
| Mobile | Short header, accessible menu, responsive imagery/crops, no pointer-dependent experience, compact button groups and readable wrap, ordinary scrolling. |

### C.7 — Review sequence and proposed acceptance checks

Next deliverable should be a **review-only visual concept**, not live implementation: representative desktop homepage, universe guide (Star Wars or Avatar) and movie-detail view, plus mobile homepage/guide. Start with one coherent calm cinematic direction; if owner wants options, compare variants within that direction (more editorial vs more immersive vs denser catalogue). Show still previews and, where useful, separate motion concepts before building anything. Use sample original/review-only art with clearly marked asset status. Owner can then approve, reject or request refinements. Do not require further references, software installation, APIs or account creation to make this design decision. Optional Figma/image tools only within available included use and appropriate privacy; no external sharing or charges authorized.

Proposed evidence for future implementation and approval (not performed here):

1. Inspect the homepage at desktop and mobile widths; move the pointer over empty areas and verify that the background does not follow or react to cursor position. Independent animation may continue. For any proposed liquid, line, sky, particle or scroll effect, separately review readability, performance, reduced-motion/static fallback, accessibility and owner approval; do not classify motion itself as a failure.
2. Hover a primary button, genre filter and guide card; observe smooth local feedback without disruptive layout shift or cursor-linked background response. Keyboard focus and touch press must be usable with motion off. No function relies on hover alone.
3. Check normal/light/dark, high zoom, text contrast over gradient highlights, long titles, screen readers, reduced motion and physical phone touch. Existing section 10/UX-05 test scope remains intact. Validate contrast in rendered states; do not claim WCAG compliance from mockups.
4. Confirm desktop/mobile readability and speed, existing performance budgets, no unnecessary scripts/dependencies, no unapproved remote assets, no change to current content security policy. Compare measured performance only after authorized implementation.
5. Compare all existing IDs, watch orders, user progress, routes, source disclosures, backup behavior, data and gate state before/after any later authorized change. Original UI-01–25 remain open; this appendix provides additional acceptance detail particularly for UI-01–07, UI-10–11, UI-14–25. The new visual specifications do not close any finding or replace prior acceptance criteria.
6. Verify every final font/icon/artwork/score source and distribution permission. Keep pending assets out of public activation, retain existing rights evidence. Obtain explicit owner design approval and separate implementation/staging/release authorization.

### C.8 — Reference evidence and preservation

The eight screenshots are reference inputs only. They have not been embedded or published; the browser chrome and unrelated personal details are not part of Cineorder's design brief. File names, dimensions and SHA-256 fingerprints recorded below to identify exact inputs. No external websites or videos were retrieved, no underlying source/animation behavior was inspected and no third-party rights were established in this update.

| Ref | Source filename | Dimensions | SHA-256 |
|---|---|---|---|
| 01 | `image(20261213-102326).png` | 1920 × 1080 | `7843bacdcf5fa069fac75eb6b347bfaccbefe7e0b5746c005745d36684516d90` |
| 02 | `image(20261213-102335).png` | 1920 × 1080 | `e51eb0198d9533e71d6a9af6d0b5ca05f69faa6aac77bb5f56445c205ec8d941` |
| 03 | `image(20261213-102400).png` | 1920 × 1080 | `c0cb6777bf399c085f62041f040ef7dd18fac8031089b85f10679fb8a051e1d7` |
| 04 | `image(20261213-102412).png` | 1920 × 1080 | `f51212e8db6f808c61cd9f19dddf8da801b1c71fef986f1c9828d12518fba168` |
| 05 | `image(20261213-102537).png` | 1920 × 1080 | `66a263f5da136f73af6c4076ce2a30060debb80c65309c40fb7c23b5e4bbffc5` |
| 06 | `image(20261213-102556).png` | 1920 × 1080 | `d2e8c2b207b1028d498196f99256f48e3cca35ac6409c75d729d667eb42ade1a` |
| 07 | `image(20261213-102652).png` | 1920 × 1080 | `171d85d3be0064b5fb618463701d0027aea51d90d3895aa230c27dd0ab794d09` |
| 08 | `image(20261213-102707).png` | 1920 × 1080 | `f29e0b03740a9ad7d2f8f531320d6f04a2bb9cabbce6ece4ca4d3128f334a7e4` |

Original redesign plan SHA-256: `c67bc636fb1093053ee8e9551cb58842927d761505c494f35cabd29855c20856` (40,974 bytes). Original file retained unchanged. The R2 file added a revision notice and Appendix C. R3 corrects Appendix C and its revision notice; R2 is retained unchanged. Prior original plan content is otherwise retained verbatim.

Historical R2 verification: all 12 Appendix B evidence file fingerprints matched the mounted originals. R3 does not repeat that verification; only the planning document is revised. All 32 findings remain open (F-01–10, D6-01–09, F7-01–13). All UI-01–25 remain open. Previous Step 7 is 10/12 (83.3%), commercial 8/9, provenance 7/7 documented, reproducibility 6/6 documented (no actual reproduction), 53/113 archive coverage; independent approval remains pending. Main screenshot audit 12/12 areas, actual-device and functional acceptance pending; supplemental Clone Wars screenshot still missing. All Phase 03–05 obligations, original requirement IDs, 21 preparation items, catalogue IDs, user progress and migration safeguards are preserved. Windows persistence, Phase 06-C.4, authentication, provisioning, installation, execution, production/DNS, deploy/publication, billing and finding waivers remain locked. No code, evidence, hosting, catalogue, user data or access changes. No additional operating service purchased or activated.

**Owner decision still required:** review cinematic concepts, including optional non-cursor-linked motion, before finalizing visual choices. These screenshots confirm preferences, not approval of specific logo, artwork, exact palette, font, page layout or implementation.


### C.9 — R3 owner clarification and change control

The owner clarified that the earlier screenshots were inspiration and the only rejected effect in the preceding motion table was cursor-following background motion. Moving liquids, animated light lines, moving sky and clouds, particles, and other non-cursor-linked animation are available as options, not automatic requirements. Smooth local button hover, focus and press remain welcome. Existing no-sound-autoplay, media autoplay planning defaults, accessibility, performance, security, cost and rights conditions remain independently applicable; none is represented as a new owner dislike. Final animation choices require design review and separate implementation approval. No code or website changes are authorized.

R2 source SHA-256: `7f5135dd3e9c62d234a3272f55ab29ef02507398fd72fd81e421e2246c2ec493`. All 25 UI findings, 32 security/commercial/reproducibility findings, catalogue IDs, progress and approval gates remain unchanged.
