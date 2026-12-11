# Episode metadata audit — Step 12.14-F1 (2026-12-11)
Baseline 8eac01c6f1abeb04c4ee3dcad302ceb6efb62151: 910 unique episode IDs, 83 parent seasons, 251 distinct source URLs. All records were inspected for field presence, internal numbering continuity and orphaned facts. No internal numbering gaps or duplicate IDs. This is not independent broadcast-order or all-link verification.

| Field | Before | After | Missing after |
|---|---:|---:|---:|
| Explicit name | 898 | 910 | 0 |
| Summary | 521 | 546 | 364 |
| Runtime | 319 | 341 | 569 |
| Date | 295 | 325 | 585 |

Eight separate scheduledDate fields are retained; the corresponding date facts are explicitly announced schedules, not verified regional streaming availability. Six Obi-Wan runtimes replaced with the opened US Apple listing; prior source retained for regional comparison. 6 missing Obi-Wan names, 6 missing Percy S3 names populated. Percy S3 first/last existing names retained, identity references replaced with title-specific published schedule; previously malformed Disney press URL no longer primary episode source. All 24 Percy dates documented: S1 early US dates from TVmaze (Disney announced following day); S2 weekly official schedule corroborated with TVmaze; S3 Disney announced two-episode weekly schedule. S1 runtime first six Apple US opened snapshot, final two TVmaze; S2 TVmaze archival values, not studio measurements. Independently phrased summaries added from opened listings for S1/S2, two S3 summaries from retrieved Rotten Tomatoes excerpts, 6 Clone Wars opening episodes from Apple US, Obi-Wan finale from Lucasfilm guide. No full external-source verification claimed. Some direct opens failed including TheWrap, Rotten Tomatoes, Disney+ and Apple individual episodes; indexed search excerpts used where adequate, inaccessible does not prove HTTP 404. Remaining links (including all 251 baseline URLs) have NOT been individually live tested. No new dependencies, storage changes, title or episode ID changes. Run node scripts/episode-metadata-audit.js to generate per-episode missing-field and source URL inventory. HTTP status is explicitly not checked by this offline audit. Follow-up external fact/link verification remains required before 12.14-F closes.

Follow-up review corrects an over-escaped date-format regression assertion and prevents duplicate labels where the official episode name equals the displayed part label. Coverage totals are now checked against all rendered episode records. Staging verification pending.
