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
