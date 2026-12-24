# Results

Every bench run I kept, newest first. Made by `node tools/results.mjs`.

Each number is the middle one of the runs, with the worst in brackets. The
limits: while something moves, 5% or fewer dropped frames, 95% of frames
under 20 ms, worst frame under 100 ms, blocked under 150 ms in total. For a
one-off, like loading or a click, worst frame under 400 ms. METHODOLOGY.md
has the reasons.

INVALID means the bench could not measure it properly, so there is no
result. It is not a pass and not a fail.

## What the names mean

| Name | What it is |
|---|---|
| balloon-next | The first Balloon with my own renderer. It became Balloon |
| balloon-old, balloon | Balloon while it still used three.js |
| glass-published, glass-r1 | The glass text on my GitHub, glass-type |
| glass-baseline, glass-before | That glass text before I made it faster |
| glass-r2, glass-r2b, glass-r2b-fixed | Steps between that glass text and Balloon, never published |
| vitrine | VITRINE.html |
| light, heavy, l0 to l4 and the like | Test pages for checking the bench itself |
| Mac desk, mid, low, ios-specs | My Mac, as it is or slowed down to act like a weaker device |

## All runs

| When (UTC) | Run | What | Where | Result |
|---|---|---|---|---|
| 2026-12-24 04:05 | 2026-12-24-e0onxsg8 | balloon-old | phone | FAIL |
| 2026-12-24 04:05 | 2026-12-24-e0onxsg8 | balloon-next | phone | PASS |
| 2026-12-23 12:33 | 2026-12-23-kmuru8e7 | light-60 | Mac, desk | PASS |
| 2026-12-23 12:33 | 2026-12-23-kmuru8e7 | heavy-36 | Mac, desk | FAIL |
| 2026-12-23 12:33 | 2026-12-23-kmuru8e7 | heavy-48 | Mac, desk | FAIL |
| 2026-12-23 12:33 | 2026-12-23-kmuru8e7 | heavy-60 | Mac, desk | FAIL |
| 2026-12-23 12:04 | 2026-12-23-jkhg2gzf | fixtures/heavy-compositor/l4.html | Mac, desk | FAIL |
| 2026-12-23 12:02 | 2026-12-23-3bwxbyag | fixtures/heavy-compositor/l4.html | Mac, desk | FAIL |
| 2026-12-23 08:47 | 2026-12-23-s660lawg | glass-published | phone | FAIL |
| 2026-12-23 08:47 | 2026-12-23-s660lawg | balloon | phone | FAIL |
| 2026-12-22 12:40 | 2026-12-22-36lyfz1m | glass-published | Mac, desk | PASS |
| 2026-12-22 12:40 | 2026-12-22-36lyfz1m | glass-published | Mac, mid | PASS |
| 2026-12-22 12:40 | 2026-12-22-36lyfz1m | glass-published | Mac, low | PASS |
| 2026-12-22 12:40 | 2026-12-22-36lyfz1m | balloon | Mac, desk | PASS |
| 2026-12-22 12:40 | 2026-12-22-36lyfz1m | balloon | Mac, mid | PASS |
| 2026-12-22 12:40 | 2026-12-22-36lyfz1m | balloon | Mac, low | PASS |
| 2026-12-22 12:36 | 2026-12-22-4eksw2oh | glass-published | phone | FAIL |
| 2026-12-22 12:36 | 2026-12-22-4eksw2oh | balloon | phone | FAIL |
| 2026-12-22 07:35 | 2026-12-22-7en1ecqt | glass-published | Mac, desk | PASS |
| 2026-12-22 07:35 | 2026-12-22-7en1ecqt | glass-published | Mac, mid | PASS |
| 2026-12-22 07:35 | 2026-12-22-7en1ecqt | glass-published | Mac, low | PASS |
| 2026-12-22 07:35 | 2026-12-22-7en1ecqt | balloon | Mac, desk | PASS |
| 2026-12-22 07:35 | 2026-12-22-7en1ecqt | balloon | Mac, mid | PASS |
| 2026-12-22 07:35 | 2026-12-22-7en1ecqt | balloon | Mac, low | PASS |
| 2026-12-22 07:35 | 2026-12-22-flxrgzrn | glass-published | phone | FAIL |
| 2026-12-22 07:35 | 2026-12-22-flxrgzrn | balloon | phone | FAIL |
| 2026-12-22 07:11 | 2026-12-22-wg3wkrlm | glass-published | phone | FAIL |
| 2026-12-22 07:11 | 2026-12-22-wg3wkrlm | balloon | phone | FAIL |
| 2026-12-22 07:09 | 2026-12-22-j1k1d097 | glass-published | Mac, desk | PASS |
| 2026-12-22 07:09 | 2026-12-22-j1k1d097 | glass-published | Mac, mid | PASS |
| 2026-12-22 07:09 | 2026-12-22-j1k1d097 | glass-published | Mac, low | PASS |
| 2026-12-22 07:09 | 2026-12-22-j1k1d097 | balloon | Mac, desk | PASS |
| 2026-12-22 07:09 | 2026-12-22-j1k1d097 | balloon | Mac, mid | PASS |
| 2026-12-22 07:09 | 2026-12-22-j1k1d097 | balloon | Mac, low | PASS |
| 2026-12-22 06:44 | 2026-12-22-mrsaldmr | glass-published | Mac, desk | PASS |
| 2026-12-22 06:44 | 2026-12-22-mrsaldmr | glass-published | Mac, mid | PASS |
| 2026-12-22 06:44 | 2026-12-22-mrsaldmr | glass-published | Mac, low | PASS |
| 2026-12-22 06:44 | 2026-12-22-mrsaldmr | glass-r2b | Mac, desk | PASS |
| 2026-12-22 06:44 | 2026-12-22-mrsaldmr | glass-r2b | Mac, mid | PASS |
| 2026-12-22 06:44 | 2026-12-22-mrsaldmr | glass-r2b | Mac, low | PASS |
| 2026-12-22 06:34 | 2026-12-22-fa9z7fdi | glass-r2b | phone | FAIL |
| 2026-12-22 06:34 | 2026-12-22-fa9z7fdi | glass-r2b-fixed | phone | FAIL |
| 2026-12-22 06:10 | 2026-12-22-ls6vdeq8 | glass-r2b | phone | INVALID |
| 2026-12-22 06:10 | 2026-12-22-ls6vdeq8 | glass-r2b-fixed | phone | INVALID |
| 2026-12-22 05:55 | 2026-12-22-7x0t6g5p | glass-published | Mac, desk | PASS |
| 2026-12-22 05:55 | 2026-12-22-7x0t6g5p | glass-published | Mac, mid | PASS |
| 2026-12-22 05:55 | 2026-12-22-7x0t6g5p | glass-published | Mac, low | PASS |
| 2026-12-22 05:55 | 2026-12-22-7x0t6g5p | glass-r2b | Mac, desk | FAIL |
| 2026-12-22 05:55 | 2026-12-22-7x0t6g5p | glass-r2b | Mac, mid | FAIL |
| 2026-12-22 05:55 | 2026-12-22-7x0t6g5p | glass-r2b | Mac, low | FAIL |
| 2026-12-22 05:51 | 2026-12-22-pqpwx9r5 | glass-r2b | phone | INVALID |
| 2026-12-22 05:51 | 2026-12-22-pqpwx9r5 | glass-r2b-fixed | phone | INVALID |
| 2026-12-22 04:36 | 2026-12-22-9sni3j8d | glass-published | Mac, desk | PASS |
| 2026-12-22 04:36 | 2026-12-22-9sni3j8d | glass-published | Mac, mid | PASS |
| 2026-12-22 04:36 | 2026-12-22-9sni3j8d | glass-published | Mac, low | PASS |
| 2026-12-22 04:36 | 2026-12-22-9sni3j8d | glass-r2b | Mac, desk | PASS |
| 2026-12-22 04:36 | 2026-12-22-9sni3j8d | glass-r2b | Mac, mid | PASS |
| 2026-12-22 04:36 | 2026-12-22-9sni3j8d | glass-r2b | Mac, low | PASS |
| 2026-12-22 04:31 | 2026-12-22-gwubefwy | glass-r2b | phone | PASS |
| 2026-12-22 04:31 | 2026-12-22-gwubefwy | glass-r2b-fixed | phone | FAIL |
| 2026-12-22 04:12 | 2026-12-22-7scn0x8b | glass-r2b | phone | PASS |
| 2026-12-22 04:12 | 2026-12-22-7scn0x8b | glass-r2b-fixed | phone | PASS |
| 2026-12-22 02:31 | 2026-12-22-rg0nfwql | glass-published | phone | FAIL |
| 2026-12-22 02:31 | 2026-12-22-rg0nfwql | glass-r2b | phone | FAIL |
| 2026-12-22 02:27 | 2026-12-22-zk7ijkp5 | glass-published | phone | INVALID |
| 2026-12-22 02:27 | 2026-12-22-zk7ijkp5 | glass-r2b | phone | INVALID |
| 2026-12-22 02:15 | 2026-12-22-p1sitxll | glass-published | Mac, desk | PASS |
| 2026-12-22 02:15 | 2026-12-22-p1sitxll | glass-published | Mac, mid | PASS |
| 2026-12-22 02:15 | 2026-12-22-p1sitxll | glass-published | Mac, low | PASS |
| 2026-12-22 02:15 | 2026-12-22-p1sitxll | glass-r2b | Mac, desk | PASS |
| 2026-12-22 02:15 | 2026-12-22-p1sitxll | glass-r2b | Mac, mid | FAIL |
| 2026-12-22 02:15 | 2026-12-22-p1sitxll | glass-r2b | Mac, low | FAIL |
| 2026-12-22 00:38 | 2026-12-22-9hbpem34 | glass-published | Mac, desk | PASS |
| 2026-12-22 00:38 | 2026-12-22-9hbpem34 | glass-published | Mac, mid | PASS |
| 2026-12-22 00:38 | 2026-12-22-9hbpem34 | glass-published | Mac, low | PASS |
| 2026-12-22 00:38 | 2026-12-22-9hbpem34 | glass-r2 | Mac, desk | PASS |
| 2026-12-22 00:38 | 2026-12-22-9hbpem34 | glass-r2 | Mac, mid | PASS |
| 2026-12-22 00:38 | 2026-12-22-9hbpem34 | glass-r2 | Mac, low | PASS |
| 2026-12-22 00:27 | 2026-12-22-rgnho7la | glass-published | Mac, desk | PASS |
| 2026-12-22 00:27 | 2026-12-22-rgnho7la | glass-published | Mac, mid | PASS |
| 2026-12-22 00:27 | 2026-12-22-rgnho7la | glass-published | Mac, low | PASS |
| 2026-12-22 00:27 | 2026-12-22-rgnho7la | glass-r2 | Mac, desk | PASS |
| 2026-12-22 00:27 | 2026-12-22-rgnho7la | glass-r2 | Mac, mid | PASS |
| 2026-12-22 00:27 | 2026-12-22-rgnho7la | glass-r2 | Mac, low | PASS |
| 2026-12-22 00:20 | 2026-12-22-eupzl9ac | glass-published | phone | FAIL |
| 2026-12-22 00:20 | 2026-12-22-eupzl9ac | glass-r2 | phone | FAIL |
| 2026-12-21 23:34 | 2026-12-21-c87xofbw | glass-published | phone | FAIL |
| 2026-12-21 23:34 | 2026-12-21-c87xofbw | glass-before | phone | FAIL |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | scroll-off | Mac, desk | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | scroll-off | Mac, mid | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | scroll-off | Mac, low | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | scroll-rgb | Mac, desk | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | scroll-rgb | Mac, mid | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | scroll-rgb | Mac, low | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-off | Mac, desk | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-off | Mac, mid | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-off | Mac, low | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-on | Mac, desk | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-on | Mac, mid | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-on | Mac, low | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-rgb | Mac, desk | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-rgb | Mac, mid | PASS |
| 2026-12-09 23:26 | 2026-12-09-j14z9wqf | big-rgb | Mac, low | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-off | Mac, desk | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-off | Mac, mid | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-off | Mac, low | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-on | Mac, desk | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-on | Mac, mid | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-on | Mac, low | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-rgb | Mac, desk | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-rgb | Mac, mid | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | idle-rgb | Mac, low | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-off | Mac, desk | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-off | Mac, mid | INVALID |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-off | Mac, low | INVALID |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-on | Mac, desk | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-on | Mac, mid | INVALID |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-on | Mac, low | INVALID |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-rgb | Mac, desk | PASS |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-rgb | Mac, mid | INVALID |
| 2026-12-09 23:10 | 2026-12-09-3ql0l6hr | scroll-rgb | Mac, low | INVALID |
| 2026-12-09 15:13 | 2026-12-09-0cawb67n | targets-local/vitrine.html | Mac, desk | FAIL |
| 2026-12-09 15:13 | 2026-12-09-0cawb67n | targets-local/vitrine.html | Mac, ios-specs | PASS |
| 2026-12-09 15:13 | 2026-12-09-0cawb67n | targets-local/vitrine.html | Mac, mid | FAIL |
| 2026-12-09 15:13 | 2026-12-09-0cawb67n | targets-local/vitrine.html | Mac, low | PASS |
| 2026-12-09 14:32 | 2026-12-09-1c0cnswp | targets-local/vitrine.html | Mac, desk | PASS |
| 2026-12-09 14:32 | 2026-12-09-1c0cnswp | targets-local/vitrine.html | Mac, ios-specs | FAIL |
| 2026-12-09 14:32 | 2026-12-09-1c0cnswp | targets-local/vitrine.html | Mac, mid | FAIL |
| 2026-12-09 14:32 | 2026-12-09-1c0cnswp | targets-local/vitrine.html | Mac, low | FAIL |
| 2026-12-09 14:18 | 2026-12-09-5qoxlsl2 | targets-local/vitrine.html | Mac, desk | PASS |
| 2026-12-09 14:18 | 2026-12-09-5qoxlsl2 | targets-local/vitrine.html | Mac, ios-specs | FAIL |
| 2026-12-09 14:18 | 2026-12-09-5qoxlsl2 | targets-local/vitrine.html | Mac, mid | FAIL |
| 2026-12-09 14:18 | 2026-12-09-5qoxlsl2 | targets-local/vitrine.html | Mac, low | FAIL |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | vitrine | Mac, desk | FAIL |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | vitrine | Mac, ios-specs | FAIL |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | vitrine | Mac, mid | FAIL |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | vitrine | Mac, low | FAIL |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-baseline | Mac, desk | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-baseline | Mac, ios-specs | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-baseline | Mac, mid | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-baseline | Mac, low | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1 | Mac, desk | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1 | Mac, ios-specs | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1 | Mac, mid | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1 | Mac, low | PASS |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1-untouched-control | Mac, desk | INVALID |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1-untouched-control | Mac, ios-specs | INVALID |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1-untouched-control | Mac, mid | INVALID |
| 2026-12-09 13:19 | 2026-12-09-wvcd1d5h | glass-r1-untouched-control | Mac, low | INVALID |
| 2026-12-09 11:18 | 2026-12-09-6tkp986z | l0-control | Mac, desk | PASS |
| 2026-12-09 11:18 | 2026-12-09-6tkp986z | l4-12layers | Mac, desk | PASS |
| 2026-12-09 11:18 | 2026-12-09-6tkp986z | l4-24layers | Mac, desk | FAIL |
| 2026-12-09 11:18 | 2026-12-09-6tkp986z | l4-36layers | Mac, desk | FAIL |
| 2026-12-09 11:18 | 2026-12-09-6tkp986z | l4-48layers | Mac, desk | FAIL |
| 2026-12-09 11:13 | 2026-12-09-1vmgx087 | l0-control | Mac, desk | PASS |
| 2026-12-09 11:13 | 2026-12-09-1vmgx087 | l4-12layers | Mac, desk | PASS |
| 2026-12-09 11:13 | 2026-12-09-1vmgx087 | l4-24layers | Mac, desk | FAIL |
| 2026-12-09 11:13 | 2026-12-09-1vmgx087 | l4-36layers | Mac, desk | FAIL |
| 2026-12-09 11:13 | 2026-12-09-1vmgx087 | l4-48layers | Mac, desk | FAIL |
| 2026-12-08 17:58 | 2026-12-08-tvbh52y4 | l0-control | Mac, desk | PASS |
| 2026-12-08 17:58 | 2026-12-08-tvbh52y4 | l4-12layers | Mac, desk | PASS |
| 2026-12-08 17:58 | 2026-12-08-tvbh52y4 | l4-24layers | Mac, desk | FAIL |
| 2026-12-08 17:58 | 2026-12-08-tvbh52y4 | l4-36layers | Mac, desk | FAIL |
| 2026-12-08 17:58 | 2026-12-08-tvbh52y4 | l4-48layers | Mac, desk | FAIL |
| 2026-08-28 11:50 | 2026-08-28-zwfx6isl | vitrine | Mac, desk | FAIL |
| 2026-08-28 11:42 | 2026-08-28-xtow8j50 | fixtures/light/ | Mac, desk | PASS |
| 2026-08-28 11:19 | 2026-08-28-zmgti4dy | vitrine | Mac, desk | FAIL |
| 2026-08-28 11:19 | 2026-08-28-zmgti4dy | glass-baseline | Mac, desk | PASS |
| 2026-08-28 11:19 | 2026-08-28-zmgti4dy | glass-r1 | Mac, desk | PASS |
| 2026-08-28 11:19 | 2026-08-28-zmgti4dy | glass-r1-untouched-control | Mac, desk | FAIL |
| 2026-08-28 11:17 | 2026-08-28-nh9i90gb | vitrine | Mac, desk | FAIL |
| 2026-08-28 11:17 | 2026-08-28-nh9i90gb | glass-baseline | Mac, desk | FAIL |
| 2026-08-28 11:17 | 2026-08-28-nh9i90gb | glass-r1 | Mac, desk | FAIL |
| 2026-08-28 11:17 | 2026-08-28-nh9i90gb | glass-r1-untouched-control | Mac, desk | FAIL |
| 2026-08-28 10:41 | 2026-08-28-8dg16m1m | vitrine | Mac, desk | FAIL |
| 2026-08-28 10:41 | 2026-08-28-8dg16m1m | glass-baseline | Mac, desk | FAIL |
| 2026-08-28 10:41 | 2026-08-28-8dg16m1m | glass-r1 | Mac, desk | FAIL |
| 2026-08-28 10:41 | 2026-08-28-8dg16m1m | glass-r1-untouched-control | Mac, desk | PASS |
| 2026-08-28 10:18 | 2026-08-28-jues8rlz | vitrine | Mac, desk | FAIL |
| 2026-08-28 10:18 | 2026-08-28-jues8rlz | glass-baseline | Mac, desk | INVALID |
| 2026-08-28 10:18 | 2026-08-28-jues8rlz | glass-r1 | Mac, desk | INVALID |
| 2026-08-28 10:18 | 2026-08-28-jues8rlz | glass-r1-idle-control | Mac, desk | FAIL |
| 2026-08-28 09:59 | 2026-08-28-ore14so5 | fixtures/light/ | Mac, desk | PASS |

## Control checks

Before a real run the bench tests itself on one page that has to pass and
others that have to fail. If this says FAILED, the runs around it are not
worth much.

<!-- newest check below this line -->
- 2026-12-23 12:43, 2026-12-23-9ioua605: passed
- 2026-12-23 12:40, 2026-12-23-0bkufivl: passed
- 2026-12-23 10:45, 2026-12-23-pvfpecwo: FAILED, compositor-heavy/desk should be MEASURED FAIL, got MEASURED PASS
- 2026-12-23 08:14, 2026-12-23-goub0vro: FAILED, compositor-heavy/desk should be MEASURED FAIL, got MEASURED PASS
- 2026-12-23 07:49, 2026-12-23-vu2zspbo: passed
- 2026-12-23 07:35, 2026-12-23-ubae5xcl: FAILED, compositor-heavy/desk should be MEASURED FAIL, got MEASURED PASS
- 2026-12-22 12:43, 2026-12-22-36lyfz1m: passed
- 2026-12-22 07:38, 2026-12-22-7en1ecqt: passed
- 2026-12-22 07:12, 2026-12-22-j1k1d097: passed
- 2026-12-22 06:48, 2026-12-22-mrsaldmr: passed
- 2026-12-22 05:58, 2026-12-22-7x0t6g5p: passed
- 2026-12-22 04:39, 2026-12-22-9sni3j8d: passed
- 2026-12-22 02:18, 2026-12-22-p1sitxll: passed
- 2026-12-22 00:41, 2026-12-22-9hbpem34: passed
- 2026-12-22 00:30, 2026-12-22-rgnho7la: passed
- 2026-12-22 00:19, 2026-12-22-kjtr461e: FAILED, compositor-cheap/desk should be MEASURED PASS, got MEASURED FAIL
- 2026-12-09 23:29, 2026-12-09-j14z9wqf: passed
- 2026-12-09 23:13, 2026-12-09-3ql0l6hr: passed
- 2026-12-09 15:16, 2026-12-09-0cawb67n: passed
- 2026-12-09 14:36, 2026-12-09-1c0cnswp: passed
- 2026-12-09 14:21, 2026-12-09-5qoxlsl2: passed
- 2026-12-09 13:22, 2026-12-09-wvcd1d5h: passed
- 2026-12-09 13:11, 2026-12-09-uzcmd5eo: passed
- 2026-12-09 13:03, 2026-12-09-qtehr5kl: passed
- 2026-12-09 12:57, 2026-12-09-yjafe9ss: passed
- 2026-12-09 12:27, 2026-12-09-8nhoa6zf: passed
- 2026-12-09 12:23, 2026-12-09-i9py0hx9: passed
- 2026-12-09 12:20, 2026-12-09-5evg4ox5: FAILED, light/desk should be MEASURED PASS, got MEASURED FAIL

## Details

<!-- newest details below this line -->

### 2026-12-24-e0onxsg8

2026-12-24 04:05 UTC, Chrome 159.0.8154.112

**balloon-old, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 166.7 (366.7) | 166.7 (366.7) | 208 (292) |
| thickness-drag | FAIL | 4.8 (9.57) | 24.63 (33.3) | 48.68 (52.75) | 0 (1) |
| thickness-release | FAIL | - | 943.67 (1180.99) | 943.67 (1180.99) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag | FAIL | 1.78 (4.83) | 21.86 (24.61) | 50 (60.62) | 0 |
| rest-after-turn | PASS | - | 16.8 (50) | 16.8 (150.1) | 0 (121) |
| new-word | PASS | - | 16.8 | 16.8 (33.4) | 0 |

**balloon-next, phone: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 66.7 (116.7) | 66.7 (116.7) | 14 (81) |
| thickness-drag | PASS | 0.77 (1.53) | 19.02 (19.11) | 36.14 (46.25) | 0 |
| thickness-release | PASS | - | 87.85 (102.68) | 87.85 (102.68) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag | PASS | 0.77 (1.02) | 19.35 (19.61) | 33.4 (57.15) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |
| new-word | PASS | - | 33.4 (50) | 33.4 (50) | 0 |


### 2026-12-23-kmuru8e7

2026-12-23 12:33 UTC, Chrome 151.0.7922.34

**light-60, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0 | 17.95 (17.99) | 19.04 (21.31) | 0 |

**heavy-36, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 7.5 (11.88) | 33.3 | 50 (83.4) | 0 |

**heavy-48, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 75.05 | 66.94 (67.25) | 126.89 (142.73) | 0 |

**heavy-60, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 75 (75.05) | 67.01 (67.03) | 119.01 (132.59) | 0 |


### 2026-12-23-jkhg2gzf

2026-12-23 12:04 UTC, Chrome 151.0.7922.34

**fixtures/heavy-compositor/l4.html, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 74.95 (75.26) | 66.95 | 178.66 (466.7) | 0 |


### 2026-12-23-3bwxbyag

2026-12-23 12:02 UTC, Chrome 151.0.7922.34

**fixtures/heavy-compositor/l4.html, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 75.37 (76.36) | 67.14 (67.59) | 233.32 (506.4) | 0 |


### 2026-12-23-s660lawg

2026-12-23 08:47 UTC, Chrome 159.0.8154.112

**glass-published, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 66.7 (200) | 66.7 (200) | 43 (220) |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | FAIL | 50.13 (51.66) | 50.1 (66.7) | 66.85 (86.4) | 0 (12) |
| commit-depth | PASS | - | 50.1 (83.4) | 50.1 (83.4) | 2 (31) |
| mode-performance | PASS | - | 66.8 (83.4) | 66.8 (83.4) | 0 |
| depth-drag-performance | FAIL | 2.05 (7.89) | 20.51 (33.3) | 50 (50.1) | 0 |

**balloon, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 150 (250) | 150 (250) | 95 (207) |
| mode-fidelity | PASS | - | 16.8 (16.9) | 16.8 (16.9) | 0 |
| depth-drag-fidelity | 1 FAIL, 2 PASS | 1.28 (1.52) | 17.87 (21.86) | 46 (61.46) | 0 |
| commit-depth | PASS | - | 16.8 (33.4) | 16.8 (33.4) | 0 |
| mode-performance | PASS | - | 216.7 (350) | 216.7 (350) | 23 (56) |
| depth-drag-performance | FAIL | 5.79 (13.65) | 33.2 (35.21) | 37.41 (103.27) | 0 |
| turn-first | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-performance | FAIL | 1.78 (4.56) | 22 (24.84) | 38.06 (44.36) | 0 |
| mode-fidelity-turned | PASS | - | 33.3 (33.4) | 33.3 (33.4) | 0 |
| turn-drag-fidelity | 2 FAIL, 1 PASS | 1.27 (1.52) | 22.11 (23.41) | 35.77 (42.72) | 0 |
| rest-after-turn | PASS | - | 16.7 (16.8) | 16.8 (33.3) | 0 |


### 2026-12-22-36lyfz1m

2026-12-22 12:40 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.8 | 16.8 | 0 |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | PASS | 0 | 18.2 (18.39) | 19.34 (19.35) | 0 |
| commit-depth | PASS | - | 16.8 | 16.8 | 0 |
| mode-performance | PASS | - | 25.09 (28.11) | 25.09 (28.11) | 0 |
| depth-drag-performance | PASS | 0 | 17.16 (17.3) | 18.05 (18.1) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.6) | 50.1 (50.2) | 6 (7) |
| mode-fidelity | PASS | - | 16.8 (16.9) | 16.8 (16.9) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.68 (17.81) | 18.36 (18.46) | 0 |
| commit-depth | PASS | - | 49.1 (50.1) | 49.1 (50.1) | 9 (11) |
| mode-performance | PASS | - | 21.72 (23.31) | 21.72 (23.31) | 0 |
| depth-drag-performance | PASS | 0 | 17.5 | 17.7 | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 67.5 (67.6) | 32 (34) |
| mode-fidelity | PASS | - | 17.4 (17.6) | 17.4 (17.6) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.04 (18.05) | 19.14 (19.58) | 0 |
| commit-depth | PASS | - | 50.1 (50.8) | 50.1 (50.8) | 12 (14) |
| mode-performance | PASS | - | 21.08 (21.34) | 21.08 (21.34) | 0 |
| depth-drag-performance | PASS | 0 | 17.51 (17.52) | 17.7 | 0 |

**balloon, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.7 (33.4) | 17.7 (33.4) | 0 |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | PASS | 0.26 | 17.88 (18.13) | 32.75 (35.85) | 0 |
| commit-depth | PASS | - | 16.7 | 16.7 | 0 |
| mode-performance | PASS | - | 16.78 (116.7) | 16.78 (116.7) | 0 (77) |
| depth-drag-performance | PASS | 0 | 17.21 (17.25) | 18 (18.13) | 0 |
| turn-first | PASS | - | 16.8 (17.7) | 16.8 (17.7) | 0 |
| turn-drag-performance | PASS | 0 | 17.89 (17.92) | 18.85 (19.01) | 0 |
| mode-fidelity-turned | PASS | - | 16.84 (17.79) | 16.84 (17.79) | 0 |
| turn-drag-fidelity | PASS | 0 | 18 (18.06) | 19.05 (19.07) | 0 |
| rest-after-turn | PASS | - | 17.1 (17.5) | 17.4 (17.6) | 0 |

**balloon, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 49.3 | 9 |
| mode-fidelity | PASS | - | 17.5 (17.7) | 17.5 (17.7) | 0 |
| depth-drag-fidelity | PASS | 0 (0.26) | 17.66 (17.7) | 21.91 (28.46) | 0 |
| commit-depth | PASS | - | 16.8 (17.1) | 16.8 (17.1) | 0 |
| mode-performance | PASS | - | 16.9 (17.01) | 16.9 (17.01) | 0 |
| depth-drag-performance | PASS | 0 | 17.5 (17.58) | 17.7 | 0 |
| turn-first | PASS | - | 16.7 (17.5) | 16.7 (17.5) | 0 |
| turn-drag-performance | PASS | 0 | 17.63 (17.7) | 18.19 (18.2) | 0 |
| mode-fidelity-turned | PASS | - | 16.89 (17.2) | 16.89 (17.2) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.5 (17.53) | 17.7 | 0 |
| rest-after-turn | PASS | - | 17.6 | 17.6 | 0 |

**balloon, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 67.4 (82.6) | 37 (38) |
| mode-fidelity | PASS | - | 17.1 (17.3) | 17.1 (17.3) | 0 |
| depth-drag-fidelity | PASS | 0.26 | 17.96 (18.07) | 30.38 (35.61) | 0 |
| commit-depth | PASS | - | 17.5 (17.8) | 17.5 (17.8) | 0 |
| mode-performance | PASS | - | 16.92 (17.71) | 16.92 (17.71) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 | 17.7 | 0 |
| turn-first | PASS | - | 16.7 (17.5) | 16.7 (17.5) | 0 |
| turn-drag-performance | PASS | 0 | 17.74 (17.94) | 18.68 (18.7) | 0 |
| mode-fidelity-turned | PASS | - | 17.5 (17.7) | 17.5 (17.7) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.54 (17.6) | 17.7 | 0 |
| rest-after-turn | PASS | - | 17.6 (17.7) | 17.7 | 0 |


### 2026-12-22-4eksw2oh

2026-12-22 12:36 UTC, Chrome 159.0.8154.112

**glass-published, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 66.7 (166.7) | 66.7 (166.7) | 36 (150) |
| mode-fidelity | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-fidelity | FAIL | 49.87 (50.26) | 50.49 (66.6) | 68.38 (74.36) | 0 |
| commit-depth | PASS | - | 66.8 (83.4) | 66.8 (83.4) | 25 (30) |
| mode-performance | PASS | - | 66.7 (100.1) | 66.7 (100.1) | 0 |
| depth-drag-performance | 1 FAIL, 2 PASS | 0.51 (2.3) | 19.36 (20.5) | 33.4 | 0 |

**balloon, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.3 (100.1) | 83.3 (100.1) | 57 (85) |
| mode-fidelity | PASS | - | 16.8 | 16.8 | 0 |
| depth-drag-fidelity | FAIL | 5.6 (5.64) | 22.45 (23.3) | 106.32 (109.95) | 58 (90) |
| commit-depth | PASS | - | 16.7 (33.4) | 16.7 (33.4) | 0 |
| mode-performance | PASS | - | 33.4 (183.5) | 33.4 (183.5) | 0 (125) |
| depth-drag-performance | FAIL | 6.23 (14.85) | 26.88 (39.92) | 50 (100.1) | 0 (38) |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag-performance | 1 PASS, 2 FAIL | 1.01 (1.02) | 20.24 (22.19) | 36.9 (48.52) | 0 |
| mode-fidelity-turned | PASS | - | 50.1 (69.26) | 50.1 (69.26) | 0 |
| turn-drag-fidelity | 1 PASS, 2 FAIL | 0.76 (3) | 22.75 (22.83) | 33.3 (34.98) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |


### 2026-12-22-7en1ecqt

2026-12-22 07:35 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.8 (17.2) | 17.6 (33.4) | 0 |
| mode-fidelity | PASS | - | 17 (17.2) | 17 (17.2) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.54 (18.55) | 19.57 (20.02) | 0 |
| commit-depth | PASS | - | 16.8 (18.4) | 16.8 (18.4) | 0 |
| mode-performance | PASS | - | 24.41 (26.67) | 24.41 (26.67) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 (18.41) | 18.22 (20.58) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 34.1 (34.2) | 6 (7) |
| mode-fidelity | PASS | - | 17.2 | 17.2 | 0 |
| depth-drag-fidelity | PASS | 0 | 17.84 (17.89) | 18.6 (18.8) | 0 |
| commit-depth | PASS | - | 50 (50.3) | 50 (50.3) | 9 (16) |
| mode-performance | PASS | - | 21.62 (21.93) | 21.62 (21.93) | 0 |
| depth-drag-performance | PASS | 0 | 17.5 | 17.7 | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 66.7 (67.3) | 35 (36) |
| mode-fidelity | PASS | - | 17.1 (17.2) | 17.1 (17.2) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.01 (18.48) | 19.71 (20.16) | 0 |
| commit-depth | PASS | - | 50.1 (50.9) | 50.1 (50.9) | 13 |
| mode-performance | PASS | - | 19.95 (21.28) | 19.95 (21.28) | 0 |
| depth-drag-performance | PASS | 0 | 17.5 (17.56) | 17.7 | 0 |

**balloon, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.8 (17.4) | 16.9 (33.3) | 0 |
| mode-fidelity | PASS | - | 17.5 (17.6) | 17.5 (17.6) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.05 (18.2) | 19.04 (19.11) | 0 |
| commit-depth | PASS | - | 16.8 (16.9) | 17.3 (17.5) | 0 |
| mode-performance | PASS | - | 16.7 (16.9) | 16.7 (16.9) | 0 |
| depth-drag-performance | PASS | 0 | 17.31 (17.35) | 17.85 (17.95) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag-performance | PASS | 0 | 18.12 (18.13) | 19.03 (19.15) | 0 |
| mode-fidelity-turned | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.2 (17.27) | 17.72 (17.78) | 0 |
| rest-after-turn | PASS | - | 17.2 (17.3) | 17.2 (17.4) | 0 |

**balloon, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.6) | 49.3 (50) | 9 (10) |
| mode-fidelity | PASS | - | 17.6 | 17.6 | 0 |
| depth-drag-fidelity | PASS | 0 | 17.69 (17.7) | 18.44 (18.46) | 0 |
| commit-depth | PASS | - | 17.3 (17.6) | 17.6 | 0 |
| mode-performance | PASS | - | 17.4 | 17.4 | 0 |
| depth-drag-performance | PASS | 0 | 17.5 (17.51) | 17.7 | 0 |
| turn-first | PASS | - | 17.6 (17.7) | 17.6 (17.7) | 0 |
| turn-drag-performance | PASS | 0 | 17.66 (17.69) | 18.23 (18.57) | 0 |
| mode-fidelity-turned | PASS | - | 17.4 (17.46) | 17.4 (17.46) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.6 | 17.74 (17.8) | 0 |
| rest-after-turn | PASS | - | 17.6 | 17.7 | 0 |

**balloon, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 65.9 (83.3) | 36 (38) |
| mode-fidelity | PASS | - | 17.1 (17.5) | 17.1 (17.5) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.97 (18.08) | 18.67 (19.07) | 0 |
| commit-depth | PASS | - | 17.5 | 17.6 (17.7) | 0 |
| mode-performance | PASS | - | 17.5 (17.6) | 17.5 (17.6) | 0 |
| depth-drag-performance | PASS | 0 | 17.51 | 17.7 | 0 |
| turn-first | PASS | - | 17.6 (17.7) | 17.6 (17.7) | 0 |
| turn-drag-performance | PASS | 0 | 17.86 (18) | 19.07 (19.22) | 0 |
| mode-fidelity-turned | PASS | - | 17.35 (17.6) | 17.35 (17.6) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.6 | 17.7 (18.7) | 0 |
| rest-after-turn | PASS | - | 17.5 (17.7) | 17.6 (17.7) | 0 |


### 2026-12-22-flxrgzrn

2026-12-22 07:35 UTC, Chrome 159.0.8154.112

**glass-published, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.4 (183.4) | 83.4 (183.4) | 44 (224) |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | FAIL | 50.26 (53.96) | 50.46 (66.8) | 100.1 (104.21) | 0 |
| commit-depth | PASS | - | 50.1 | 50.1 | 23 (25) |
| mode-performance | PASS | - | 66.7 (83.3) | 66.7 (83.3) | 0 |
| depth-drag-performance | PASS | 0.51 (1.28) | 18.55 (18.76) | 33.4 (38) | 0 |

**balloon, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.3 (83.4) | 83.3 (83.4) | 49 (62) |
| mode-fidelity | PASS | - | 16.8 (16.9) | 16.8 (16.9) | 0 |
| depth-drag-fidelity | PASS | 1.79 (2.05) | 18.17 (18.23) | 40.04 (42.46) | 0 |
| commit-depth | FAIL | - | 930.04 (930.27) | 930.04 (930.27) | 0 |
| mode-performance | PASS | - | 20.03 (20.12) | 20.03 (20.12) | 0 |
| depth-drag-performance | FAIL | 0.51 (0.77) | 22.33 (22.79) | 33.4 (37.91) | 0 |
| turn-first | PASS | - | 16.8 | 16.8 | 0 |
| turn-drag-performance | 1 FAIL, 2 PASS | 1.02 (3.54) | 19.4 (20.39) | 34.15 (66.8) | 0 |
| mode-fidelity-turned | PASS | - | 16.7 (18.12) | 16.7 (18.12) | 0 |
| turn-drag-fidelity | 2 FAIL, 1 PASS | 0.26 (0.51) | 22.47 (22.74) | 25.19 (33.89) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |


### 2026-12-22-wg3wkrlm

2026-12-22 07:11 UTC, Chrome 159.0.8154.112

**glass-published, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.4 (149.9) | 83.4 (149.9) | 45 (259) |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | FAIL | 50.13 (50.51) | 50.1 (50.26) | 72.51 (83.4) | 0 |
| commit-depth | PASS | - | 50 (66.7) | 50 (66.7) | 5 (18) |
| mode-performance | PASS | - | 66.6 (83.3) | 66.6 (83.3) | 0 |
| depth-drag-performance | 2 FAIL, 1 PASS | 2.04 (2.31) | 20.24 (20.26) | 33.4 (38.08) | 0 |

**balloon, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 100 | 100 | 56 (73) |
| mode-fidelity | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-fidelity | 1 PASS, 2 FAIL | 4.81 (13.07) | 23.49 (33.59) | 53.47 (66.78) | 0 |
| commit-depth | PASS | - | 16.7 (16.8) | 16.8 | 0 |
| mode-performance | PASS | - | 19.17 (19.8) | 19.17 (19.8) | 0 |
| depth-drag-performance | 2 PASS, 1 FAIL | 0.26 (5.25) | 18.38 (25.22) | 26.76 (50) | 0 |
| turn-first | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-performance | PASS | 0.26 (0.51) | 19.04 (19.82) | 25.41 (26.02) | 0 |
| mode-fidelity-turned | PASS | - | 20.98 (33.3) | 20.98 (33.3) | 0 |
| turn-drag-fidelity | 1 PASS, 2 FAIL | 0.76 (2.78) | 21.24 (23.07) | 33.3 (37.28) | 0 |
| rest-after-turn | PASS | - | 16.7 (16.8) | 16.8 | 0 |


### 2026-12-22-j1k1d097

2026-12-22 07:09 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.1 (17.6) | 17.3 (33.3) | 0 |
| mode-fidelity | PASS | - | 16.7 (17.7) | 16.7 (17.7) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.61 (18.74) | 19.34 (19.55) | 0 |
| commit-depth | PASS | - | 16.7 | 16.7 | 0 |
| mode-performance | PASS | - | 25.9 (28.53) | 25.9 (28.53) | 0 |
| depth-drag-performance | PASS | 0 | 17.3 (17.31) | 17.99 (18) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.6) | 33.6 (50.1) | 6 (8) |
| mode-fidelity | PASS | - | 16.9 (17.1) | 16.9 (17.1) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.86 (17.88) | 18.71 (18.85) | 0 |
| commit-depth | PASS | - | 49.6 (50.5) | 49.6 (50.5) | 10 (11) |
| mode-performance | PASS | - | 22.67 (22.69) | 22.67 (22.69) | 0 |
| depth-drag-performance | PASS | 0 | 17.51 (17.6) | 17.7 | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 66.8 (83.9) | 33 (35) |
| mode-fidelity | PASS | - | 16.8 (17) | 16.8 (17) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.06 (18.26) | 18.86 (20.34) | 0 |
| commit-depth | PASS | - | 50 (50.1) | 50 (50.1) | 12 (13) |
| mode-performance | PASS | - | 20.04 (20.67) | 20.04 (20.67) | 0 |
| depth-drag-performance | PASS | 0 | 17.55 (17.6) | 17.7 (17.8) | 0 |

**balloon, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.9 (17.1) | 17.6 (33.4) | 0 |
| mode-fidelity | PASS | - | 17.1 (17.6) | 17.1 (17.6) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.37 (17.41) | 19.26 (19.4) | 0 |
| commit-depth | PASS | - | 16.7 (16.8) | 17.1 (17.6) | 0 |
| mode-performance | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-performance | PASS | 0 | 17 (17.05) | 17.71 (18.2) | 0 |
| turn-first | PASS | - | 150.51 (150.65) | 150.51 (150.65) | 0 |
| turn-drag-performance | PASS | 0 | 17.85 (17.9) | 18.79 (18.84) | 0 |
| mode-fidelity-turned | PASS | - | 16.8 (17.1) | 16.8 (17.1) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.33 (17.4) | 17.8 (18.03) | 0 |
| rest-after-turn | PASS | - | 17.3 (17.5) | 17.6 (17.7) | 0 |

**balloon, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 50 (50.1) | 9 |
| mode-fidelity | PASS | - | 17.1 (17.5) | 17.1 (17.5) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.19 (18.36) | 19.72 (19.82) | 0 |
| commit-depth | PASS | - | 17.5 (17.6) | 17.6 (17.7) | 0 |
| mode-performance | PASS | - | 17.5 (17.7) | 17.5 (17.7) | 0 |
| depth-drag-performance | PASS | 0 | 17.53 (17.58) | 17.7 | 0 |
| turn-first | PASS | - | 135.81 (136.45) | 135.81 (136.45) | 0 |
| turn-drag-performance | PASS | 0 | 17.6 (17.61) | 18.12 (18.22) | 0 |
| mode-fidelity-turned | PASS | - | 17.1 (17.5) | 17.1 (17.5) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.51 (17.53) | 17.7 | 0 |
| rest-after-turn | PASS | - | 17.5 | 17.6 | 0 |

**balloon, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 66.9 | 39 |
| mode-fidelity | PASS | - | 16.7 (17.6) | 16.7 (17.6) | 0 |
| depth-drag-fidelity | PASS | 0 | 19.23 (19.47) | 22.15 (22.81) | 0 |
| commit-depth | PASS | - | 17.6 (17.8) | 17.7 (18.3) | 0 |
| mode-performance | PASS | - | 17.7 (18.2) | 17.7 (18.2) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 (18.4) | 18.22 (18.63) | 0 |
| turn-first | PASS | - | 135.75 (136.03) | 135.75 (136.03) | 0 |
| turn-drag-performance | PASS | 0 | 17.82 (18.35) | 18.6 (19.91) | 0 |
| mode-fidelity-turned | PASS | - | 17.6 (17.95) | 17.6 (17.95) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.6 (18.31) | 17.8 (18.7) | 0 |
| rest-after-turn | PASS | - | 17.6 (18.2) | 17.6 (18.5) | 0 |


### 2026-12-22-mrsaldmr

2026-12-22 06:44 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.8 | 16.8 (17.5) | 0 |
| mode-fidelity | PASS | - | 16.7 (16.9) | 16.7 (16.9) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.05 (18.18) | 19.56 (20.25) | 0 |
| commit-depth | PASS | - | 16.8 (17.5) | 16.8 (17.5) | 0 |
| mode-performance | PASS | - | 26.87 (29.13) | 26.87 (29.13) | 0 |
| depth-drag-performance | PASS | 0 | 17.3 | 17.79 (17.96) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 50 (50.9) | 6 (8) |
| mode-fidelity | PASS | - | 17 (17.2) | 17 (17.2) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.65 (17.71) | 18.87 (19.61) | 0 |
| commit-depth | PASS | - | 50 (50.1) | 50 (50.1) | 11 (14) |
| mode-performance | PASS | - | 22.55 (23.18) | 22.55 (23.18) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 | 17.7 | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.5 | 82.8 (83.7) | 33 (38) |
| mode-fidelity | PASS | - | 16.7 (18.5) | 16.7 (18.5) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.77 (18.78) | 19.79 (20.5) | 0 |
| commit-depth | PASS | - | 50.1 (50.3) | 50.1 (50.3) | 15 (18) |
| mode-performance | PASS | - | 19.69 (23.83) | 19.69 (23.83) | 0 |
| depth-drag-performance | PASS | 0 | 18.35 (18.4) | 18.7 | 0 |

**glass-r2b, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.4 (18) | 17.6 (18.6) | 0 |
| mode-fidelity | PASS | - | 17.2 (17.6) | 17.2 (17.6) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.54 (18.52) | 18.74 (19.94) | 0 |
| commit-depth | PASS | - | 16.8 (17.2) | 17.5 (18.1) | 0 |
| mode-performance | PASS | - | 16.8 (16.91) | 16.8 (16.91) | 0 |
| depth-drag-performance | PASS | 0 | 17.09 (17.8) | 17.91 (18.51) | 0 |
| turn-first | PASS | - | 16.7 (18.1) | 16.7 (18.1) | 0 |
| turn-drag-performance | PASS | 0 | 17.92 (18.28) | 18.74 (19.04) | 0 |
| mode-fidelity-turned | PASS | - | 117.41 (117.48) | 117.41 (117.48) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.38 (18.2) | 18.02 (18.83) | 0 |
| rest-after-turn | PASS | - | 17.5 (17.7) | 17.6 (18.4) | 0 |

**glass-r2b, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 33.3 (49.9) | 8 |
| mode-fidelity | PASS | - | 16.9 (17.7) | 16.9 (17.7) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.24 (18.48) | 19.49 (19.79) | 0 |
| commit-depth | PASS | - | 17.6 | 17.6 | 0 |
| mode-performance | PASS | - | 17.5 (17.6) | 17.5 (17.6) | 0 |
| depth-drag-performance | PASS | 0 | 17.51 (17.6) | 17.7 | 0 |
| turn-first | PASS | - | 17 (17.4) | 17 (17.4) | 0 |
| turn-drag-performance | PASS | 0 | 17.61 (17.63) | 18.23 (18.26) | 0 |
| mode-fidelity-turned | PASS | - | 119.95 (120.53) | 119.95 (120.53) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.57 (17.65) | 18.05 (18.29) | 0 |
| rest-after-turn | PASS | - | 17.5 | 17.5 (17.6) | 0 |

**glass-r2b, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 82.6 (84.3) | 37 (39) |
| mode-fidelity | PASS | - | 16.7 (17.4) | 16.7 (17.4) | 0 |
| depth-drag-fidelity | PASS | 0 | 19.1 | 20.54 (20.65) | 0 |
| commit-depth | PASS | - | 17.4 | 17.4 | 0 |
| mode-performance | PASS | - | 17.5 | 17.5 | 0 |
| depth-drag-performance | PASS | 0 | 17.6 | 17.8 (17.9) | 0 |
| turn-first | PASS | - | 16.7 (17.4) | 16.7 (17.4) | 0 |
| turn-drag-performance | PASS | 0 | 17.81 (17.86) | 18.62 (18.93) | 0 |
| mode-fidelity-turned | PASS | - | 121.71 (122) | 121.71 (122) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.8 (17.91) | 18.7 (18.94) | 0 |
| rest-after-turn | PASS | - | 17.5 (17.6) | 17.6 | 0 |


### 2026-12-22-fa9z7fdi

2026-12-22 06:34 UTC, Chrome 159.0.8154.112

**glass-r2b, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 100 (166.6) | 100 (166.6) | 65 (163) |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | 2 FAIL, 1 PASS | 2.55 (7.29) | 22.03 (27.11) | 50.42 (58.12) | 0 |
| commit-depth | PASS | - | 16.7 | 16.7 (16.8) | 0 |
| mode-performance | PASS | - | 210.56 (229.16) | 210.56 (229.16) | 0 |
| depth-drag-performance | FAIL | 1.52 (3.82) | 21.29 (22.48) | 50 (59.43) | 0 |
| turn-first | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-performance | PASS | 0.26 (0.51) | 19.46 (19.71) | 25.94 (26.95) | 0 |
| mode-fidelity-turned | FAIL | - | 737.11 (802.27) | 737.11 (802.27) | 0 |
| turn-drag-fidelity | 1 FAIL, 2 PASS | 2.28 (2.56) | 20 (22.92) | 38.94 (58.61) | 0 |
| rest-after-turn | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |

**glass-r2b-fixed, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.3 (83.4) | 83.3 (83.4) | 42 (46) |
| mode-fidelity | PASS | - | 16.8 | 16.8 | 0 |
| depth-drag-fidelity | PASS | 1.02 | 19.31 (19.4) | 37.8 (48.38) | 0 |
| commit-depth | PASS | - | 16.7 (16.8) | 16.8 | 0 |
| mode-performance | PASS | - | 208.77 (228.53) | 208.77 (228.53) | 0 |
| depth-drag-performance | 2 PASS, 1 FAIL | 0.26 (1.02) | 19.48 (20.07) | 33.3 | 0 |
| turn-first | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-performance | PASS | 0 (0.51) | 19.04 (19.16) | 21.94 (33.3) | 0 |
| mode-fidelity-turned | FAIL | - | 740.61 (753.79) | 740.61 (753.79) | 0 |
| turn-drag-fidelity | 2 FAIL, 1 PASS | 2.55 (2.82) | 20.32 (20.33) | 40.02 (41.17) | 0 |
| rest-after-turn | PASS | - | 16.7 (16.8) | 16.8 | 0 |


### 2026-12-22-ls6vdeq8

2026-12-22 06:10 UTC, Chrome 159.0.8154.112

**glass-r2b, phone: INVALID** (0 of 3 runs measured)

Not measured because: never-drew-a-frame

**glass-r2b-fixed, phone: INVALID** (0 of 3 runs measured)

Not measured because: never-drew-a-frame


### 2026-12-22-7x0t6g5p

2026-12-22 05:55 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.7 (16.8) | 16.8 | 0 |
| mode-fidelity | PASS | - | 16.7 (17.3) | 16.7 (17.3) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.01 (18.12) | 19.07 (19.53) | 0 |
| commit-depth | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| mode-performance | PASS | - | 26.62 (27.77) | 26.62 (27.77) | 0 |
| depth-drag-performance | PASS | 0 | 17.3 | 18.11 (18.12) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 33.4 (34.3) | 6 (7) |
| mode-fidelity | PASS | - | 16.7 (17.3) | 16.7 (17.3) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.68 (17.84) | 18.52 (18.61) | 0 |
| commit-depth | PASS | - | 50 (50.7) | 50 (50.7) | 12 (13) |
| mode-performance | PASS | - | 21.37 (21.39) | 21.37 (21.39) | 0 |
| depth-drag-performance | PASS | 0 | 17.5 (17.55) | 17.7 | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.4 (18.5) | 66.7 (83.3) | 35 (36) |
| mode-fidelity | PASS | - | 17.2 (18) | 17.2 (18) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.83 (18.88) | 20.13 (20.8) | 0 |
| commit-depth | PASS | - | 51.7 (68.2) | 51.7 (68.2) | 20 (24) |
| mode-performance | PASS | - | 20.38 (21.23) | 20.38 (21.23) | 0 |
| depth-drag-performance | PASS | 0 | 18.4 (18.46) | 18.7 | 0 |

**glass-r2b, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.2 (17.4) | 17.7 (18.4) | 0 |
| mode-fidelity | PASS | - | 17.3 (18.2) | 17.3 (18.2) | 0 |
| depth-drag-fidelity | FAIL | 46.04 (46.29) | 133.69 (133.78) | 300.06 (333.25) | 0 |
| commit-depth | PASS | - | 16.7 (17.5) | 16.8 (17.6) | 0 |
| mode-performance | PASS | - | 16.8 (18.53) | 16.8 (18.53) | 0 |
| depth-drag-performance | FAIL | 29.92 (30.18) | 99.96 (99.97) | 133.75 (150.55) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag-performance | PASS | 0 | 17.99 (18) | 18.8 (18.87) | 0 |
| mode-fidelity-turned | PASS | - | 117.44 (117.5) | 117.44 (117.5) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.93 (17.96) | 18.66 (18.9) | 0 |
| rest-after-turn | PASS | - | 17.1 (17.3) | 17.5 | 0 |

**glass-r2b, Mac, mid: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.6) | 50.7 (66.7) | 10 (24) |
| mode-fidelity | PASS | - | 17.1 (17.4) | 17.1 (17.4) | 0 |
| depth-drag-fidelity | FAIL | 47.57 (48.08) | 119.22 (134.3) | 316.87 (333.92) | 0 |
| commit-depth | PASS | - | 17.6 (17.7) | 17.6 (17.7) | 0 |
| mode-performance | PASS | - | 17.6 (17.71) | 17.6 (17.71) | 0 |
| depth-drag-performance | FAIL | 30.18 (32.48) | 115.71 (115.73) | 136.98 (168.29) | 0 |
| turn-first | PASS | - | 16.7 (17) | 16.7 (17) | 0 |
| turn-drag-performance | PASS | 0 | 17.7 (17.72) | 18.18 (18.3) | 0 |
| mode-fidelity-turned | PASS | - | 135.74 (155.24) | 135.74 (155.24) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.62 (17.71) | 18.27 (18.47) | 0 |
| rest-after-turn | PASS | - | 17.5 (17.6) | 17.6 (17.7) | 0 |

**glass-r2b, Mac, low: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 67.5 (83.3) | 36 (44) |
| mode-fidelity | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-fidelity | FAIL | 47.06 (48.34) | 133.82 (135.57) | 317.24 (331.29) | 0 |
| commit-depth | PASS | - | 17.2 (17.5) | 17.6 (17.7) | 0 |
| mode-performance | PASS | - | 17.6 (17.7) | 17.6 (17.7) | 0 |
| depth-drag-performance | FAIL | 30.95 (34.27) | 115.5 (116.64) | 153.21 (183.87) | 0 |
| turn-first | PASS | - | 16.9 (17.2) | 16.9 (17.2) | 0 |
| turn-drag-performance | PASS | 0 | 17.87 (18.19) | 18.86 (19.57) | 0 |
| mode-fidelity-turned | PASS | - | 136.9 (172.7) | 136.9 (172.7) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.86 (18.13) | 18.74 (21.2) | 0 |
| rest-after-turn | PASS | - | 17.6 | 17.6 (17.7) | 0 |


### 2026-12-22-pqpwx9r5

2026-12-22 05:51 UTC, Chrome 159.0.8154.112

**glass-r2b, phone: INVALID** (0 of 3 runs measured)

Not measured because: never-drew-a-frame

**glass-r2b-fixed, phone: INVALID** (0 of 3 runs measured)

Not measured because: never-drew-a-frame


### 2026-12-22-9sni3j8d

2026-12-22 04:36 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.1 (17.5) | 17.6 (50) | 0 |
| mode-fidelity | PASS | - | 16.7 (17.4) | 16.7 (17.4) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.57 (18.85) | 20 (20.32) | 0 |
| commit-depth | PASS | - | 16.7 (17.6) | 16.7 (17.6) | 0 |
| mode-performance | PASS | - | 27.19 (27.87) | 27.19 (27.87) | 0 |
| depth-drag-performance | PASS | 0 | 17.31 (17.4) | 17.94 (18.1) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 33.7 (51) | 6 (8) |
| mode-fidelity | PASS | - | 17.1 (17.2) | 17.1 (17.2) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.71 (17.8) | 18.48 (19.28) | 0 |
| commit-depth | PASS | - | 49.2 (50) | 49.2 (50) | 9 (10) |
| mode-performance | PASS | - | 22.83 (23.02) | 22.83 (23.02) | 0 |
| depth-drag-performance | PASS | 0 | 17.51 (17.53) | 17.7 | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.6) | 67.5 (82.3) | 34 (38) |
| mode-fidelity | PASS | - | 16.7 (17.5) | 16.7 (17.5) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.14 | 20.53 (23.53) | 0 |
| commit-depth | PASS | - | 49.4 (50.1) | 49.4 (50.1) | 15 (17) |
| mode-performance | PASS | - | 20.96 (21.44) | 20.96 (21.44) | 0 |
| depth-drag-performance | PASS | 0 | 17.58 (17.6) | 17.7 (17.8) | 0 |

**glass-r2b, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.1 (17.6) | 17.1 (17.6) | 0 |
| mode-fidelity | PASS | - | 16.8 (17) | 16.8 (17) | 0 |
| depth-drag-fidelity | PASS | 0 | 19.12 (19.15) | 19.76 (20.29) | 0 |
| commit-depth | PASS | - | 17.3 (17.6) | 17.3 (17.6) | 0 |
| mode-performance | PASS | - | 17 (17.4) | 17 (17.4) | 0 |
| depth-drag-performance | PASS | 0 | 17.36 (17.5) | 18.05 (23.22) | 0 |
| turn-first | PASS | - | 17.2 (17.5) | 17.2 (17.5) | 0 |
| turn-drag-performance | PASS | 0 | 18.32 (18.55) | 19.48 (19.7) | 0 |
| mode-fidelity-turned | PASS | - | 16.7 (17) | 16.7 (17) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.4 (17.5) | 17.71 (17.73) | 0 |
| rest-after-turn | PASS | - | 17.4 (17.5) | 17.5 (17.7) | 0 |

**glass-r2b, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (18.3) | 50.8 (50.9) | 11 (12) |
| mode-fidelity | PASS | - | 17.6 (17.7) | 17.6 (17.7) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.7 (18.4) | 18.41 (20.07) | 0 |
| commit-depth | PASS | - | 17.4 (17.5) | 17.4 (17.5) | 0 |
| mode-performance | PASS | - | 16.9 (17.6) | 16.9 (17.6) | 0 |
| depth-drag-performance | PASS | 0 | 18.3 (18.37) | 18.63 (18.7) | 0 |
| turn-first | PASS | - | 17.5 (17.8) | 17.5 (17.8) | 0 |
| turn-drag-performance | PASS | 0 | 18.43 (18.57) | 19.33 (19.84) | 0 |
| mode-fidelity-turned | PASS | - | 17.3 (17.4) | 17.3 (17.4) | 0 |
| turn-drag-fidelity | PASS | 0 | 18.3 (18.45) | 18.7 (18.73) | 0 |
| rest-after-turn | PASS | - | 17.8 (18.6) | 18.1 (18.6) | 0 |

**glass-r2b, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (18.4) | 83.3 (84) | 41 (48) |
| mode-fidelity | PASS | - | 17.1 (17.6) | 17.1 (17.6) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.1 (18.79) | 19.84 (20.07) | 0 |
| commit-depth | PASS | - | 16.8 (16.9) | 16.8 (16.9) | 0 |
| mode-performance | PASS | - | 16.7 (17) | 16.7 (17) | 0 |
| depth-drag-performance | PASS | 0 | 17.57 (17.6) | 17.8 (18.6) | 0 |
| turn-first | PASS | - | 17.5 (17.6) | 17.5 (17.6) | 0 |
| turn-drag-performance | PASS | 0 | 18.04 (18.13) | 19.88 (20.07) | 0 |
| mode-fidelity-turned | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.52 (17.53) | 17.7 | 0 |
| rest-after-turn | PASS | - | 17.6 | 17.6 (17.7) | 0 |


### 2026-12-22-gwubefwy

2026-12-22 04:31 UTC, Chrome 159.0.8154.107

**glass-r2b, phone: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 116.7 (166.7) | 116.7 (166.7) | 71 (146) |
| mode-fidelity | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-fidelity | PASS | 0.51 (2.54) | 19.02 (19.66) | 40.29 (54.14) | 0 |
| commit-depth | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| mode-performance | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-performance | PASS | 0.76 (1.53) | 18.31 (18.5) | 33.4 (34.41) | 0 |
| turn-first | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-performance | PASS | 0.26 (0.77) | 19.25 (19.44) | 33.3 (35.93) | 0 |
| mode-fidelity-turned | PASS | - | 16.7 (33.3) | 16.7 (33.3) | 0 |
| turn-drag-fidelity | PASS | 0.77 (1.28) | 17.79 (18.24) | 33.4 (50.08) | 0 |
| rest-after-turn | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |

**glass-r2b-fixed, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 100 (116.7) | 100 (116.7) | 75 (96) |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | PASS | 0 (0.77) | 19.25 (19.46) | 23.54 (33.4) | 0 |
| commit-depth | PASS | - | 16.8 | 16.8 | 0 |
| mode-performance | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-performance | PASS | 0 (0.51) | 17.88 (18.23) | 21.31 (33.3) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag-performance | 2 PASS, 1 FAIL | 0.26 (9.82) | 19.6 (33.3) | 29.55 (51.84) | 0 |
| mode-fidelity-turned | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag-fidelity | 2 PASS, 1 FAIL | 0.26 (3.54) | 18.25 (22.03) | 33.4 (36.19) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |


### 2026-12-22-7scn0x8b

2026-12-22 04:12 UTC, Chrome 159.0.8154.107

**glass-r2b, phone: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 116.6 (183.4) | 116.6 (183.4) | 92 (202) |
| mode-fidelity | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-fidelity | PASS | 1.27 (2.03) | 18.1 (18.33) | 37.02 (50) | 0 |
| commit-depth | PASS | - | 16.7 | 16.7 | 0 |
| mode-performance | PASS | - | 16.7 (33.4) | 16.7 (33.4) | 0 |
| depth-drag-performance | PASS | 0.51 (0.77) | 17.4 (18.17) | 27.87 (36.51) | 0 |
| turn-first | PASS | - | 138.29 (150.1) | 138.29 (150.1) | 63 (70) |
| turn-drag-performance | PASS | 0.26 (0.51) | 19.46 (19.68) | 33.4 (33.6) | 0 |
| mode-fidelity-turned | PASS | - | 333.5 (366.7) | 333.5 (366.7) | 616 (627) |
| turn-drag-fidelity | PASS | 0.26 (0.51) | 17.87 (17.96) | 33.4 (33.5) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |

**glass-r2b-fixed, phone: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 99.9 (100) | 99.9 (100) | 56 (83) |
| mode-fidelity | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-fidelity | PASS | 0.51 (1.02) | 19.07 (19.36) | 36.9 (38.79) | 0 |
| commit-depth | PASS | - | 16.7 | 16.7 | 0 |
| mode-performance | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-performance | PASS | 1.27 (1.53) | 17.98 (18.16) | 34.22 (39.14) | 0 |
| turn-first | PASS | - | 155.33 (166.7) | 155.33 (166.7) | 75 (84) |
| turn-drag-performance | PASS | 0.51 | 19.57 (19.82) | 35.57 (37.44) | 0 |
| mode-fidelity-turned | PASS | - | 333.5 (366.7) | 333.5 (366.7) | 612 (641) |
| turn-drag-fidelity | PASS | 0.51 (0.77) | 17.97 (19.3) | 35.22 (45.19) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |


### 2026-12-22-rg0nfwql

2026-12-22 02:31 UTC, Chrome 159.0.8154.107

**glass-published, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 116.8 (200) | 116.8 (200) | 93 (243) |
| mode-fidelity | PASS | - | 16.7 (33.3) | 16.7 (33.3) | 0 |
| depth-drag-fidelity | FAIL | 50.13 | 66.5 (68) | 74.13 (83.4) | 0 |
| commit-depth | PASS | - | 50 (66.6) | 50 (66.6) | 4 (17) |
| mode-performance | PASS | - | 66.7 (83.4) | 66.7 (83.4) | 0 (3) |
| depth-drag-performance | FAIL | 4.81 (7.61) | 25.22 (33.3) | 34.76 (52.52) | 0 |

**glass-r2b, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.4 (99.9) | 83.4 (99.9) | 48 (60) |
| mode-fidelity | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-fidelity | PASS | 1.02 (1.27) | 17.36 (17.87) | 50 (50.1) | 1 (8) |
| commit-depth | PASS | - | 16.7 | 16.7 | 0 |
| mode-performance | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| depth-drag-performance | PASS | 0.26 (0.51) | 18.06 (18.5) | 34.28 (35.25) | 0 |
| turn-first | PASS | - | 100.03 (102.21) | 100.03 (102.21) | 46 (53) |
| turn-drag-performance | FAIL | 3.32 (4.83) | 18.45 (19.18) | 116.7 (116.8) | 140 (142) |
| mode-fidelity-turned | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag-fidelity | PASS | 1.53 (2.55) | 18.12 (19.49) | 50 | 0 |


### 2026-12-22-zk7ijkp5

2026-12-22 02:27 UTC, Chrome 159.0.8154.107

**glass-published, phone: INVALID** (0 of 3 runs measured)

Not measured because: display-faster-than-declared

**glass-r2b, phone: INVALID** (0 of 3 runs measured)

Not measured because: display-faster-than-declared


### 2026-12-22-p1sitxll

2026-12-22 02:15 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (33.2) | 17.7 (33.2) | 0 |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | PASS | 0 | 18.05 (18.08) | 18.79 (19.18) | 0 |
| commit-depth | PASS | - | 17.6 | 17.6 | 0 |
| mode-performance | PASS | - | 26.37 (28.32) | 26.37 (28.32) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 (17.63) | 18.04 (18.34) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 50.4 (50.5) | 8 (10) |
| mode-fidelity | PASS | - | 16.8 (17.3) | 16.8 (17.3) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.84 (17.85) | 20.04 (20.28) | 0 |
| commit-depth | PASS | - | 50 | 50 | 12 (13) |
| mode-performance | PASS | - | 21.84 (21.97) | 21.84 (21.97) | 0 |
| depth-drag-performance | PASS | 0 | 17.52 (17.54) | 17.7 (17.77) | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 66.6 (83) | 35 (36) |
| mode-fidelity | PASS | - | 17.5 | 17.5 | 0 |
| depth-drag-fidelity | PASS | 0 | 18.06 (18.08) | 19.98 (20.19) | 0 |
| commit-depth | PASS | - | 50.1 (50.6) | 50.1 (50.6) | 17 (18) |
| mode-performance | PASS | - | 21.92 (27.05) | 21.92 (27.05) | 0 |
| depth-drag-performance | PASS | 0 | 17.52 (17.6) | 17.7 | 0 |

**glass-r2b, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.3 | 17.3 (17.6) | 0 |
| mode-fidelity | PASS | - | 16.7 | 16.7 | 0 |
| depth-drag-fidelity | PASS | 0 | 18.6 (18.65) | 19.49 (20.24) | 0 |
| commit-depth | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| mode-performance | PASS | - | 17.2 (17.3) | 17.2 (17.3) | 0 |
| depth-drag-performance | PASS | 0 | 17.34 (17.6) | 18.01 (18.02) | 0 |
| turn-first | PASS | - | 50 | 50 | 0 |
| turn-drag-performance | PASS | 0 (0.26) | 17.31 (17.6) | 18.39 (36.85) | 0 |
| mode-fidelity-turned | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag-fidelity | PASS | 0 | 17.44 (17.66) | 18.32 (18.99) | 0 |

**glass-r2b, Mac, mid: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (18.4) | 48.1 (50.4) | 7 |
| mode-fidelity | PASS | - | 16.9 (17.5) | 16.9 (17.5) | 0 |
| depth-drag-fidelity | PASS | 0 | 17.82 (18.57) | 18.62 (20.04) | 0 |
| commit-depth | PASS | - | 16.9 (17.1) | 16.9 (17.1) | 0 |
| mode-performance | PASS | - | 17.1 (17.5) | 17.1 (17.5) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 (18.4) | 17.75 (18.68) | 0 |
| turn-first | PASS | - | 99.5 (100) | 99.5 (100) | 6 (9) |
| turn-drag-performance | FAIL | 3.31 (3.32) | 17.54 (18.36) | 124.43 (133.13) | 155 (168) |
| mode-fidelity-turned | PASS | - | 16.7 (17.2) | 16.7 (17.2) | 0 |
| turn-drag-fidelity | PASS | 0 | 17.6 (18.4) | 17.8 (18.64) | 0 |

**glass-r2b, Mac, low: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.5 | 81.4 (83.3) | 37 (39) |
| mode-fidelity | PASS | - | 16.5 (16.7) | 16.5 (16.7) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.77 (18.89) | 21.81 (22.01) | 0 |
| commit-depth | PASS | - | 16.8 | 16.8 | 0 |
| mode-performance | PASS | - | 16.8 (17.1) | 16.8 (17.1) | 0 |
| depth-drag-performance | PASS | 0 | 18.4 (18.42) | 18.7 | 0 |
| turn-first | PASS | - | 116.7 | 116.7 | 14 |
| turn-drag-performance | FAIL | 5.85 (6.62) | 18.46 (18.5) | 162.52 (192.08) | 264 (303) |
| mode-fidelity-turned | PASS | - | 16.8 (18.3) | 16.8 (18.3) | 0 |
| turn-drag-fidelity | PASS | 0 | 18.37 (18.4) | 18.67 (18.8) | 0 |


### 2026-12-22-9hbpem34

2026-12-22 00:38 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17 (49.4) | 17 (49.4) | 0 (7) |
| mode-fidelity | 2 NOT-APPLICABLE, 1 PASS | - | 16.6 | 16.6 | 0 |
| depth-drag-fidelity | PASS | 0 | 18.66 (18.87) | 19.85 (20.27) | 0 |
| commit-depth | PASS | - | 16.8 (17.6) | 16.8 (17.6) | 0 |
| mode-performance | PASS | - | 16.93 (26.98) | 16.93 (26.98) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 (18.85) | 17.73 (19.8) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.6) | 49.1 (50.9) | 10 (12) |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 17.78 (17.84) | 18.79 (18.82) | 0 |
| commit-depth | PASS | - | 49 (50.6) | 49 (50.6) | 12 (21) |
| mode-performance | PASS | - | 23.16 (25.6) | 23.16 (25.6) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 | 17.7 | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 67.4 (82.3) | 35 (43) |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 18.14 (18.47) | 20.69 (20.95) | 0 |
| commit-depth | PASS | - | 66.9 (67.5) | 66.9 (67.5) | 36 (38) |
| mode-performance | PASS | - | 23.32 (25.68) | 23.32 (25.68) | 0 |
| depth-drag-performance | PASS | 0 | 17.52 (17.6) | 17.8 (17.84) | 0 |

**glass-r2, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.8) | 17.5 (33.3) | 0 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 18.61 (18.8) | 21.85 (22.34) | 0 |
| commit-depth | NOT-APPLICABLE | - | - | - | 0 |
| mode-performance | PASS | - | 34.1 (49.9) | 34.1 (49.9) | 0 |
| depth-drag-performance | PASS | 0 | 17.26 (17.6) | 17.82 (17.85) | 0 |

**glass-r2, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 51 | 9 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 17.67 (17.81) | 18.45 (18.76) | 0 |
| commit-depth | NOT-APPLICABLE | - | - | - | 0 |
| mode-performance | PASS | - | 83.3 (84.1) | 83.3 (84.1) | 0 |
| depth-drag-performance | PASS | 0 | 17.5 (17.52) | 17.7 | 0 |

**glass-r2, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 82.4 (84.3) | 35 (37) |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 (0.26) | 18 (18.02) | 20.49 (27.22) | 0 |
| commit-depth | NOT-APPLICABLE | - | - | - | 0 |
| mode-performance | PASS | - | 83.4 (100) | 83.4 (100) | 0 |
| depth-drag-performance | PASS | 0 | 17.5 | 17.7 | 0 |


### 2026-12-22-rgnho7la

2026-12-22 00:27 UTC, Chrome 151.0.7922.34

**glass-published, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 10.5 (30.1) | 20 (30.1) | 0 |
| mode-fidelity | 2 PASS, 1 NOT-APPLICABLE | - | 10.5 (11) | 10.5 (11) | 0 |
| depth-drag-fidelity | PASS | 0 (0.15) | 10.98 (11.55) | 13.4 (30) | 0 |
| commit-depth | PASS | - | 10.6 (11) | 10.6 (11) | 0 |
| mode-performance | PASS | - | 12.86 (130.1) | 12.86 (130.1) | 0 (73) |
| depth-drag-performance | PASS | 0 (0.62) | 10.63 (10.74) | 19.03 (56.97) | 0 |

**glass-published, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 10.9 (11) | 60 (60.8) | 10 (12) |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 11.17 | 12.94 (16.43) | 0 |
| commit-depth | PASS | - | 90 (90.7) | 90 (90.7) | 32 (33) |
| mode-performance | PASS | - | 17.45 (20.4) | 17.45 (20.4) | 0 |
| depth-drag-performance | PASS | 0 | 10.92 (10.94) | 11.51 (12.41) | 0 |

**glass-published, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 10.9 | 80 | 39 (41) |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 11.6 (11.62) | 13.15 (16.87) | 0 |
| commit-depth | PASS | - | 70.1 | 70.1 (79.1) | 33 (48) |
| mode-performance | PASS | - | 20.8 (30.1) | 20.8 (30.1) | 0 |
| depth-drag-performance | PASS | 0 | 10.9 | 11.1 (11.62) | 0 |

**glass-r2, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 10.5 (20) | 10.8 (20) | 0 |
| mode-fidelity | 2 NOT-APPLICABLE, 1 PASS | - | 10.8 | 10.8 | 0 |
| depth-drag-fidelity | PASS | 0 | 10.69 (10.95) | 15.01 (16.54) | 0 |
| commit-depth | PASS | - | 10.8 | 10.8 | 0 |
| mode-performance | PASS | - | 30 (130) | 30 (130) | 0 (65) |
| depth-drag-performance | PASS | 0 (0.62) | 10.64 (10.69) | 11.17 (69.9) | 0 (19) |

**glass-r2, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 10.9 | 50 (60.1) | 10 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 10.9 (11.05) | 11.79 (12.6) | 0 |
| commit-depth | PASS | - | 10 (11) | 10 (11) | 0 |
| mode-performance | PASS | - | 90.3 (90.7) | 90.3 (90.7) | 0 |
| depth-drag-performance | PASS | 0 | 10.9 (10.91) | 11.1 | 0 |

**glass-r2, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 10.9 | 90.1 (90.3) | 39 (42) |
| mode-fidelity | 2 NOT-APPLICABLE, 1 PASS | - | 9.3 | 9.3 | 0 |
| depth-drag-fidelity | PASS | 0 | 10.92 (11.4) | 16.39 (20.6) | 0 |
| commit-depth | PASS | - | 10.4 (10.8) | 10.4 (10.8) | 0 |
| mode-performance | PASS | - | 100 (100.1) | 100 (100.1) | 0 |
| depth-drag-performance | PASS | 0 | 10.9 | 11.02 (15.11) | 0 |


### 2026-12-22-eupzl9ac

2026-12-22 00:20 UTC, Chrome 159.0.8154.107

**glass-published, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 88.9 (133.3) | 88.9 (133.3) | 46 (144) |
| mode-fidelity | PASS | - | 11.2 | 11.2 | 0 |
| depth-drag-fidelity | FAIL | 66.67 (66.78) | 44.4 (55.4) | 87.92 (88.8) | 0 |
| commit-depth | PASS | - | 77.8 | 77.8 | 30 (33) |
| mode-performance | PASS | - | 66.6 (88.9) | 66.6 (88.9) | 0 (1) |
| depth-drag-performance | FAIL | 34.83 (35.57) | 33.4 | 34.86 (34.96) | 0 |

**glass-r2, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 111.1 (111.2) | 111.1 (111.2) | 69 (75) |
| mode-fidelity | PASS | - | 66.5 (77.8) | 66.5 (77.8) | 23 (27) |
| depth-drag-fidelity | FAIL | 24.83 (34.6) | 23.16 (23.35) | 44.5 (44.86) | 0 |
| commit-depth | PASS | - | 11.1 (11.2) | 11.1 (11.2) | 0 |
| mode-performance | PASS | - | 88.9 (166.6) | 88.9 (166.6) | 0 (86) |
| depth-drag-performance | FAIL | 16.5 (18.51) | 22.3 (22.86) | 44.5 | 0 |


### 2026-12-21-c87xofbw

2026-12-21 23:34 UTC, Chrome 159.0.8154.107

**glass-published, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 88.9 (111.1) | 111.1 (267.3) | 66 (223) |
| mode-fidelity | PASS | - | 11.1 | 11.1 | 0 |
| depth-drag-fidelity | FAIL | 77.27 (77.39) | 68.37 (69.53) | 100 (103.42) | 0 |
| commit-depth | PASS | - | 55.7 (66.7) | 55.7 (66.7) | 13 (29) |
| mode-performance | PASS | - | 66.7 (211.3) | 66.7 (211.3) | 0 (103) |
| depth-drag-performance | FAIL | 39.71 (39.97) | 33.3 (33.4) | 34.57 (44.5) | 0 |

**glass-before, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 133.3 (166.6) | 133.3 (166.6) | 85 (132) |
| mode-fidelity | PASS | - | 11.1 (22.1) | 11.1 (22.1) | 0 |
| depth-drag-fidelity | FAIL | 79.24 (79.82) | 77.8 | 89.72 (100) | 0 |
| commit-depth | PASS | - | 155.7 (355.6) | 155.7 (355.6) | 146 (211) |
| mode-performance | PASS | - | 177.8 (222.2) | 177.8 (222.2) | 99 (126) |
| depth-drag-performance | FAIL | 44.9 (49.28) | 33.4 (36.68) | 44.5 (53.35) | 0 |


### 2026-12-09-j14z9wqf

2026-12-09 23:26 UTC, Chrome 151.0.7922.34

**scroll-off, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.7 (16.9) | 16.7 (16.9) | 0 |
| scroll-down | PASS | 0.13 | 17.33 | 36.48 (37.8) | 0 |
| scroll-up | PASS | 0 | 17.32 (17.42) | 17.82 (17.85) | 0 |

**scroll-off, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (18.4) | 17.7 (18.7) | 0 |
| scroll-down | PASS | 0 | 18.1 (18.3) | 18.7 | 0 |
| scroll-up | PASS | 0 | 18.3 (18.32) | 18.7 | 0 |

**scroll-off, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.4 (18.5) | 34 (34.3) | 0 |
| scroll-down | PASS | 0 | 18.4 (18.43) | 18.7 | 0 |
| scroll-up | PASS | 0 | 18.43 (18.44) | 18.7 | 0 |

**scroll-rgb, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.7 (18.7) | 17.7 (18.7) | 0 |
| scroll-down | PASS | 0.13 (0.25) | 18.26 (18.35) | 39.39 (40.57) | 0 |
| scroll-up | PASS | 0 | 18.16 (18.17) | 18.76 (18.96) | 0 |

**scroll-rgb, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.2 (18.3) | 18.4 (18.7) | 0 |
| scroll-down | PASS | 0 | 18.4 (18.43) | 18.8 (19.29) | 0 |
| scroll-up | PASS | 0 | 18.3 (18.34) | 18.7 (18.72) | 0 |

**scroll-rgb, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.6 (18.7) | 34 (35.2) | 0 |
| scroll-down | PASS | 0 | 18.4 (18.43) | 18.8 (18.83) | 0 |
| scroll-up | PASS | 0 | 18.35 (18.42) | 18.73 (18.8) | 0 |

**big-off, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18 (18.1) | 18 (18.1) | 0 |
| idle-observe | PASS | 0 | 18.29 (18.32) | 19.09 (19.55) | 0 |

**big-off, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.4 (18.5) | 18.6 (18.7) | 0 |
| idle-observe | PASS | 0 | 18.4 (18.46) | 19.11 (20.14) | 0 |

**big-off, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.5 (18.7) | 33.6 (34.4) | 0 |
| idle-observe | PASS | 0 | 18.56 (18.62) | 19.75 (19.97) | 0 |

**big-on, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.7 (18) | 16.7 (18) | 0 |
| idle-observe | PASS | 0 | 17.2 (17.63) | 18.7 (20.3) | 0 |

**big-on, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 17.6 | 0 |
| idle-observe | PASS | 0 | 17.57 (17.66) | 18.27 (18.28) | 0 |

**big-on, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 33.5 (34.3) | 0 |
| idle-observe | PASS | 0 | 17.79 | 18.62 (18.81) | 0 |

**big-rgb, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (33.4) | 17.6 (33.4) | 0 |
| idle-observe | PASS | 0 | 16.94 (17.03) | 21.92 (22.46) | 0 |

**big-rgb, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (17.7) | 17.7 | 0 |
| idle-observe | PASS | 0 | 17.63 (17.84) | 18.14 (18.2) | 0 |

**big-rgb, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (17.7) | 33.4 (34.1) | 0 |
| idle-observe | PASS | 0 | 17.87 (17.94) | 18.53 (18.77) | 0 |


### 2026-12-09-3ql0l6hr

2026-12-09 23:10 UTC, Chrome 151.0.7922.34

**idle-off, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.7 | 16.7 | 0 |
| idle-observe | PASS | 0 | 17.31 (17.44) | 18.11 (19.11) | 0 |

**idle-off, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 | 17.6 | 0 |
| idle-observe | PASS | 0 | 17.57 (17.62) | 18.61 (19.29) | 0 |

**idle-off, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (17.7) | 33.5 (34.1) | 0 |
| idle-observe | PASS | 0 | 17.87 (17.91) | 18.74 (19.24) | 0 |

**idle-on, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.1 (17.7) | 17.1 (17.7) | 0 |
| idle-observe | PASS | 0 (2.08) | 18.1 (18.21) | 20.12 (25.96) | 0 |

**idle-on, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 17.7 | 0 |
| idle-observe | PASS | 0 (0.63) | 17.67 | 18.18 (18.23) | 0 |

**idle-on, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.7) | 33.4 (50.1) | 0 |
| idle-observe | PASS | 0 | 17.79 | 18.57 (18.64) | 0 |

**idle-rgb, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.2 (17.5) | 17.2 (17.5) | 0 |
| idle-observe | PASS | 0 (2.5) | 16.98 (17.1) | 19.58 (27.02) | 0 |

**idle-rgb, Mac, mid: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 17.6 (17.7) | 0 |
| idle-observe | PASS | 0 | 17.67 (17.71) | 18.1 (18.29) | 0 |

**idle-rgb, Mac, low: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 (17.7) | 33 (33.9) | 0 |
| idle-observe | PASS | 0 | 17.84 (17.88) | 18.53 (18.91) | 0 |

**scroll-off, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17 (17.1) | 17 (17.1) | 0 |
| scroll-down | PASS | 0.31 (0.62) | 17.27 (17.3) | 38.1 (50.36) | 0 |
| scroll-up | PASS | 0 | 17.24 (17.35) | 17.73 (17.77) | 0 |

**scroll-off, Mac, mid: INVALID** (0 of 3 runs measured)

Not measured because: sample-too-small

**scroll-off, Mac, low: INVALID** (0 of 3 runs measured)

Not measured because: sample-too-small

**scroll-on, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.7 (17.2) | 17.1 (17.2) | 0 |
| scroll-down | PASS | 0.31 | 17.16 (17.18) | 37.06 (39.77) | 0 |
| scroll-up | PASS | 0 | 17.2 | 17.53 (17.7) | 0 |

**scroll-on, Mac, mid: INVALID** (0 of 3 runs measured)

Not measured because: sample-too-small

**scroll-on, Mac, low: INVALID** (0 of 3 runs measured)

Not measured because: sample-too-small

**scroll-rgb, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 16.8 (17.2) | 16.8 (17.2) | 0 |
| scroll-down | PASS | 0.31 (0.62) | 17.33 (17.62) | 39.86 (46.99) | 0 |
| scroll-up | PASS | 0 | 16.94 (16.98) | 17.83 (17.88) | 0 |

**scroll-rgb, Mac, mid: INVALID** (0 of 3 runs measured)

Not measured because: sample-too-small

**scroll-rgb, Mac, low: INVALID** (0 of 3 runs measured)

Not measured because: sample-too-small


### 2026-12-09-0cawb67n

2026-12-09 15:13 UTC, Chrome 151.0.7922.34

**targets-local/vitrine.html, Mac, desk: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | 4 PASS, 1 FAIL | 3.42 (4.64) | 17.55 (17.64) | 49.57 (133.65) | 0 |
| scroll-up | PASS | 0.58 (0.88) | 17.49 (17.54) | 34.24 (50.69) | 0 |

**targets-local/vitrine.html, Mac, ios-specs: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.3 (18.7) | 18.6 (18.8) | 0 |
| scroll-down | PASS | 0 (0.57) | 18.1 (18.6) | 23.28 (73.09) | 0 |
| scroll-up | PASS | 0.15 | 18.24 (18.6) | 33.49 (33.95) | 0 |

**targets-local/vitrine.html, Mac, mid: FAIL** (4 of 5 runs measured)

Not measured because: coverage-below-minimum

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.25 (18.6) | 34.3 (35) | 0 |
| scroll-down | 2 PASS, 2 FAIL | 3.18 (3.66) | 18.49 (18.52) | 99.49 (138.79) | 0 |
| scroll-up | PASS | 0.14 | 18.26 (18.3) | 33.03 (33.33) | 0 |

**targets-local/vitrine.html, Mac, low: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 35.2 (50.1) | 51.5 (51.9) | 0 (9) |
| scroll-down | PASS | 0 (0.14) | 18.4 (18.5) | 18.7 (41.33) | 0 |
| scroll-up | PASS | 0.14 | 18.4 (18.41) | 32.91 (33.94) | 0 |


### 2026-12-09-1c0cnswp

2026-12-09 14:32 UTC, Chrome 151.0.7922.34

**targets-local/vitrine.html, Mac, desk: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | 4 NOT-APPLICABLE, 1 PASS | - | 16.6 | 16.6 | 0 |
| scroll-down | PASS | 3.16 (3.42) | 17.57 (17.62) | 49.64 (50.02) | 0 |
| scroll-up | PASS | 0.58 (1.17) | 17.45 (17.51) | 34.03 (50.41) | 0 |

**targets-local/vitrine.html, Mac, ios-specs: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.4 (18.5) | 18.5 (33.3) | 0 |
| scroll-down | FAIL | 1.7 (2.52) | 18.04 (18.2) | 116.48 (123.58) | 0 |
| scroll-up | 1 PASS, 4 FAIL | 0.87 (1.01) | 18.01 (18.2) | 102.63 (104.38) | 0 |

**targets-local/vitrine.html, Mac, mid: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.5 (33.2) | 33.3 (35.1) | 0 |
| scroll-down | 1 PASS, 4 FAIL | 4.49 (4.64) | 18.53 (18.6) | 116.33 (117.87) | 0 |
| scroll-up | 2 FAIL, 3 PASS | 0.86 (1) | 18.37 (18.39) | 99.15 (104.4) | 0 |

**targets-local/vitrine.html, Mac, low: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 33.8 (50.3) | 48.9 (51.6) | 0 (8) |
| scroll-down | FAIL | 1.76 (1.9) | 18.4 (18.5) | 103.3 (105.1) | 0 |
| scroll-up | PASS | 0.69 | 18.4 | 86.47 (87.46) | 0 |


### 2026-12-09-5qoxlsl2

2026-12-09 14:18 UTC, Chrome 151.0.7922.34

**targets-local/vitrine.html, Mac, desk: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | PASS | 1.84 (3.95) | 17.5 (17.55) | 49.58 (49.67) | 0 |
| scroll-up | PASS | 0.58 (0.88) | 17.45 (17.52) | 34.16 (50.1) | 0 |

**targets-local/vitrine.html, Mac, ios-specs: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18 (18.5) | 18.3 (18.6) | 0 |
| scroll-down | 4 FAIL, 1 PASS | 1.84 (2.25) | 18 (18.15) | 116.54 (117.41) | 0 |
| scroll-up | 3 FAIL, 2 PASS | 0.87 (1.15) | 17.99 (18.1) | 102.41 (103.72) | 0 |

**targets-local/vitrine.html, Mac, mid: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.7 (18.8) | 33.7 (35.1) | 0 |
| scroll-down | PASS | 3.67 (3.94) | 18.56 (18.61) | 73.38 (99.92) | 0 |
| scroll-up | 3 FAIL, 2 PASS | 0.86 (1) | 18.23 (18.39) | 100.77 (101.32) | 0 |

**targets-local/vitrine.html, Mac, low: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 34.4 (51.8) | 50.4 (51.8) | 0 |
| scroll-down | FAIL | 2.03 (2.42) | 18.4 (18.41) | 102.14 (107.87) | 0 |
| scroll-up | 4 FAIL, 1 PASS | 0.83 | 18.4 (18.5) | 101.21 (103.34) | 0 |


### 2026-12-09-wvcd1d5h

2026-12-09 13:19 UTC, Chrome 151.0.7922.34

**vitrine, Mac, desk: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | 1 FAIL, 4 PASS | 3.41 (38.86) | 17.56 (33.33) | 49.66 (900.02) | 0 |
| scroll-up | 1 FAIL, 4 PASS | 1.44 (13.35) | 17.45 (17.56) | 50.25 (200.1) | 0 |

**vitrine, Mac, ios-specs: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (18.5) | 17.5 (18.6) | 0 |
| scroll-down | FAIL | 2.53 (4.49) | 18.08 (18.22) | 116.59 (213.69) | 0 |
| scroll-up | 4 FAIL, 1 PASS | 0.87 (1.99) | 18.06 (18.14) | 102.59 (104.83) | 0 |

**vitrine, Mac, mid: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.6 (34) | 34.2 (35.1) | 0 |
| scroll-down | 1 FAIL, 4 PASS | 4.34 (5.45) | 18.56 (18.59) | 98.6 (99.89) | 0 |
| scroll-up | 3 PASS, 2 FAIL | 0.86 | 18.4 (18.52) | 88.84 (102.21) | 0 |

**vitrine, Mac, low: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 35.1 (50) | 49.9 (50) | 6 (12) |
| scroll-down | FAIL | 2.69 (3.72) | 18.41 (18.51) | 101.63 (141.94) | 0 |
| scroll-up | 2 PASS, 3 FAIL | 0.83 | 18.42 (18.5) | 101.93 (104.43) | 0 |

**glass-baseline, Mac, desk: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18 (33.3) | 18 (33.3) | 0 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 18.87 (19.12) | 21.03 (21.13) | 0 |
| commit-depth | PASS | - | 34.4 (35.1) | 34.4 (35.1) | 0 |
| mode-performance | PASS | - | 22.47 (183.3) | 22.47 (183.3) | 0 (79) |
| depth-drag-performance | PASS | 0 (0.77) | 18.43 (19.34) | 20.47 (69.36) | 0 |

**glass-baseline, Mac, ios-specs: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18 (18.2) | 18.6 (34.3) | 0 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 19.34 (19.48) | 21.08 (21.29) | 0 |
| commit-depth | PASS | - | 33.3 (33.4) | 33.3 (33.4) | 0 |
| mode-performance | PASS | - | 21.19 (22.32) | 21.19 (22.32) | 0 |
| depth-drag-performance | PASS | 0 | 18.04 (18.19) | 18.73 (19.08) | 0 |

**glass-baseline, Mac, mid: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.4 (18.6) | 33.3 (34.8) | 5 (7) |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 18.53 (18.66) | 19.46 (19.65) | 0 |
| commit-depth | PASS | - | 133.4 (134.3) | 133.4 (134.3) | 156 (160) |
| mode-performance | PASS | - | 35.2 (35.3) | 35.2 (35.3) | 0 |
| depth-drag-performance | PASS | 0 | 18.31 (18.44) | 18.7 (18.8) | 0 |

**glass-baseline, Mac, low: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.5 (18.6) | 66.7 | 32 (33) |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 18.81 (18.83) | 20.62 (21.12) | 0 |
| commit-depth | PASS | - | 118.5 (118.7) | 118.5 (118.7) | 131 (132) |
| mode-performance | PASS | - | 50 (51.7) | 50 (51.7) | 0 |
| depth-drag-performance | PASS | 0 | 18.32 (18.48) | 18.7 | 0 |

**glass-r1, Mac, desk: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.2 (18.6) | 18.5 (33.3) | 0 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 18.96 (19.1) | 20.88 (21.15) | 0 |
| commit-depth | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| mode-performance | PASS | - | 16.7 (18.2) | 16.7 (18.2) | 0 |
| depth-drag-performance | PASS | 0 | 19.1 (19.17) | 20.94 (21.61) | 0 |

**glass-r1, Mac, ios-specs: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18 | 18.5 (34.7) | 0 |
| mode-fidelity | 1 PASS, 4 NOT-APPLICABLE | - | 18.3 | 18.3 | 0 |
| depth-drag-fidelity | PASS | 0 (0.26) | 19.14 (19.25) | 20.78 (25.35) | 0 |
| commit-depth | PASS | - | 16.8 (17.4) | 16.8 (17.4) | 0 |
| mode-performance | PASS | - | 16.7 (17.4) | 16.7 (17.4) | 0 |
| depth-drag-performance | PASS | 0 | 18.19 (18.96) | 19.17 (20.77) | 0 |

**glass-r1, Mac, mid: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (17.6) | 33.4 (50.8) | 6 (8) |
| mode-fidelity | 4 NOT-APPLICABLE, 1 PASS | - | 16.8 | 16.8 | 0 |
| depth-drag-fidelity | PASS | 0 | 17.81 (17.84) | 18.73 (20.19) | 0 |
| commit-depth | PASS | - | 49.9 (50.9) | 49.9 (50.9) | 12 (14) |
| mode-performance | PASS | - | 17.6 (17.7) | 17.6 (17.7) | 0 |
| depth-drag-performance | PASS | 0 | 17.53 (17.54) | 17.7 | 0 |

**glass-r1, Mac, low: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.6 | 66.7 (83.4) | 32 (34) |
| mode-fidelity | 2 PASS, 3 NOT-APPLICABLE | - | 17.05 (17.5) | 17.05 (17.5) | 0 |
| depth-drag-fidelity | PASS | 0 | 18.08 (18.19) | 19.04 (19.64) | 0 |
| commit-depth | PASS | - | 50 (50.6) | 50 (50.6) | 10 (12) |
| mode-performance | PASS | - | 17.58 (21.84) | 17.58 (21.84) | 0 |
| depth-drag-performance | PASS | 0 | 17.6 | 17.7 (17.8) | 0 |

**glass-r1-untouched-control, Mac, desk: INVALID** (0 of 5 runs measured)

Not measured because: never-drew-a-frame

**glass-r1-untouched-control, Mac, ios-specs: INVALID** (0 of 5 runs measured)

Not measured because: never-drew-a-frame

**glass-r1-untouched-control, Mac, mid: INVALID** (0 of 5 runs measured)

Not measured because: never-drew-a-frame

**glass-r1-untouched-control, Mac, low: INVALID** (0 of 5 runs measured)

Not measured because: never-drew-a-frame


### 2026-12-09-6tkp986z

2026-12-09 11:18 UTC, Chrome 151.0.7922.34

**l0-control, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0 | 17.38 (17.4) | 18.54 (20.22) | 0 |

**l4-12layers, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0.42 (0.63) | 17.1 (17.11) | 37.06 (54.5) | 0 |

**l4-24layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 2.46 (5.56) | 66.79 (66.8) | 120.55 (185.52) | 0 |

**l4-36layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 5.56 (8.53) | 66.98 (67.41) | 168.7 (217.44) | 0 |

**l4-48layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 8.59 (14.07) | 67.11 (67.25) | 213.24 (268.44) | 0 |


### 2026-12-09-1vmgx087

2026-12-09 11:13 UTC, Chrome 151.0.7922.34

**l0-control, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0 | 17.45 (17.52) | 20.33 (23.68) | 0 |

**l4-12layers, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0.21 (0.63) | 17.12 (17.26) | 35.15 (36.63) | 0 |

**l4-24layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 2.46 (6.3) | 66.71 (66.72) | 67.02 (202.76) | 0 |

**l4-36layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 4.84 (10.08) | 66.93 (67.85) | 99.9 (200) | 0 |

**l4-48layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 13.43 (21.68) | 67.5 (99.85) | 196.04 (268.05) | 0 |


### 2026-12-08-tvbh52y4

2026-12-08 17:58 UTC, Chrome 151.0.7922.34

**l0-control, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0 (3.13) | 11.1 (11.2) | 12.1 (12.27) | 0 |

**l4-12layers, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0 (0.13) | 10.92 (10.96) | 11.66 (21.02) | 0 |

**l4-24layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 6.75 (7.26) | 20 | 38.41 (38.52) | 0 |

**l4-36layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 37.38 (37.83) | 21.73 (22.14) | 94.61 (100.64) | 0 |

**l4-48layers, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 1.97 (2.45) | 40.12 (41) | 50.1 (60) | 0 |


### 2026-08-28-zwfx6isl

2026-08-28 11:50 UTC, Chrome 151.0.7922.34

**vitrine, Mac, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | 1 PASS, 2 NOT-APPLICABLE | - | 16.7 | 16.7 | 0 |
| scroll-down | FAIL | 11.22 (11.49) | 17.53 (17.55) | 50.31 (84.02) | 0 |
| scroll-up | FAIL | 5.15 (5.4) | 17.37 (17.66) | 49.91 (50.33) | 0 |


### 2026-08-28-xtow8j50

2026-08-28 11:42 UTC, Chrome 151.0.7922.34

**fixtures/light/, Mac, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | 1 NOT-APPLICABLE, 2 PASS | - | 8.85 (16.7) | 8.85 (16.7) | 0 |
| scroll-down | PASS | 4.04 (4.22) | 17.72 (17.85) | 50.46 (50.49) | 0 |
| scroll-up | PASS | 2.39 (3.09) | 17.82 (17.84) | 50.87 (51.22) | 0 |


### 2026-08-28-zmgti4dy

2026-08-28 11:19 UTC, Chrome 151.0.7922.34

**vitrine, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | FAIL | 39.48 | 9.42 | 878.95 | 0 |
| scroll-up | FAIL | 8.81 | 9.25 | 191.7 | 0 |

**glass-baseline, Mac, desk: PASS** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.2 | 33.4 | 0 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 8.83 | 10.76 | 0 |
| commit-depth | PASS | - | 41.7 | 41.7 | 0 |
| mode-performance | PASS | - | 183.4 | 183.4 | 76 |
| depth-drag-performance | PASS | 1.15 | 8.81 | 79.6 | 0 |

**glass-r1, Mac, desk: PASS** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.2 | 33.3 | 0 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | PASS | 0 | 9.63 | 10.6 | 0 |
| commit-depth | PASS | - | 16.7 | 16.7 | 0 |
| mode-performance | PASS | - | 11.74 | 11.74 | 0 |
| depth-drag-performance | PASS | 0.13 | 8.71 | 9.74 | 0 |

**glass-r1-untouched-control, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.3 | 33.6 | 0 |
| idle-observe | FAIL | 0 | 9 | 234.7 | 0 |


### 2026-08-28-nh9i90gb

2026-08-28 11:17 UTC, Chrome 151.0.7922.34

**vitrine, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | FAIL | 41.99 | 28.81 | 41.7 | 0 |
| scroll-up | FAIL | 39.88 | 28.03 | 43.84 | 0 |

**glass-baseline, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.3 | 91.7 | 19 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | FAIL | 95.73 | 200 | 200.1 | 5048 |
| commit-depth | PASS | - | 200 | 200 | 150 |
| mode-performance | FAIL | - | 592.5 | 592.5 | 533 |
| depth-drag-performance | FAIL | 92.03 | 109.86 | 133.3 | 3557 |

**glass-r1, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.1 | 75 | 3 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | FAIL | 94.8 | 166.7 | 166.8 | 4603 |
| commit-depth | PASS | - | 8.4 | 8.4 | 0 |
| mode-performance | PASS | - | 349.9 | 349.9 | 289 |
| depth-drag-performance | FAIL | 89.1 | 83.4 | 108.3 | 2331 |

**glass-r1-untouched-control, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.3 | 75 | 2 |
| idle-observe | FAIL | 96.43 | 188.91 | 533.3 | 870 |


### 2026-08-28-8dg16m1m

2026-08-28 10:41 UTC, Chrome 151.0.7922.34

**vitrine, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | FAIL | 42.38 | 30.46 | 42.41 | 0 |
| scroll-up | FAIL | 40.88 | 28.33 | 40.3 | 0 |

**glass-baseline, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 8.9 | 91.7 | 20 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | FAIL | 95.78 | 202.83 | 208.3 | 4974 |
| commit-depth | PASS | - | 208.2 | 208.2 | 154 |
| mode-performance | FAIL | - | 562.45 | 562.45 | 529 |
| depth-drag-performance | FAIL | 91.99 | 116.7 | 116.8 | 3541 |

**glass-r1, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.1 | 75 | 2 |
| mode-fidelity | NOT-APPLICABLE | - | - | - | 0 |
| depth-drag-fidelity | FAIL | 94.8 | 166.7 | 166.8 | 4598 |
| commit-depth | PASS | - | 158.3 | 158.3 | 108 |
| mode-performance | PASS | - | 9.1 | 9.1 | 0 |
| depth-drag-performance | FAIL | 89.25 | 83.4 | 91.66 | 2340 |

**glass-r1-untouched-control, Mac, desk: PASS** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.2 | 75 | 2 |
| idle-observe | PASS | 0 | 8.7 | 9.4 | 0 |


### 2026-08-28-jues8rlz

2026-08-28 10:18 UTC, Chrome 151.0.7922.34

**vitrine, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | FAIL | 42.14 | 30.48 | 37.17 | 0 |
| scroll-up | FAIL | 43.64 | 29.68 | 75 | 0 |

**glass-baseline, Mac, desk: INVALID** (0 of 1 runs measured)

Not measured because: instrument-unavailable

**glass-r1, Mac, desk: INVALID** (0 of 1 runs measured)

Not measured because: instrument-unavailable

**glass-r1-idle-control, Mac, desk: FAIL** (1 of 1 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 9.2 | 75 | 2 |
| idle-observe | FAIL | 96.5 | 191.99 | 550 | 890 |


### 2026-08-28-ore14so5

2026-08-28 09:59 UTC, Chrome 151.0.7922.34

**fixtures/light/, Mac, desk: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | PASS | 0.5 (0.63) | 9.05 (9.16) | 33.26 (35.19) | 0 |
| scroll-up | PASS | 0 | 8.88 (9.23) | 33.26 (34.39) | 0 |

