# Before and after

| Measure | Baseline development | Final development | Final isolated production |
| --- | ---: | ---: | ---: |
| Automated cases passed | 12/13 | 15/15 | 15/15 |
| Failed automated cases | 1 | 0 | 0 |
| Bypass links, sampled homepage | 2 | 1 | 1 (HTML) |
| Public routes with successful HTML | 22/22 | 22/22 | 22/22 |
| Source file for the 48px avatar | 95,374 bytes | 4,282 bytes | 4,282 bytes |
| Homepage widths with no overflow | No complete baseline run | 17/17 | Not measured |
| Reported axe contrast violations on sampled home and About | 2 | 0 | Not measured |
| Lighthouse and field metrics | Not measured | Not measured | Not measured |

Baseline sitemap test incorrectly expected production entries on an unconfigured preview. Final suite verifies both modes. Stored evidence is not a pixel-accurate image diff or timing benchmark.
