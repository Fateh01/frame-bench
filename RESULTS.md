# Results

These are the ten runs that decided something, newest first. I picked them by
hand, and the ones that failed are in here too. The other December runs were
steps in between, repeats, or tests of things I didn't keep. They're in the
history of this file.

**How to read it.** Each number is the middle one of the runs, with the worst
in brackets. While something moves, the limits are 5% dropped frames, 95% of
frames under 20 ms, worst frame under 100 ms and 150 ms blocked in total. For
a one-off, like loading or a click, the worst frame has to be under 400 ms.
[METHODOLOGY.md](METHODOLOGY.md) has the reasons.

The phone is a Samsung Galaxy A17. The Mac is an M3 Pro. On the Mac, `desk` is
as it is, and `ios-specs`, `mid` and `low` pretend to be weaker devices.

**Can you trust the bench?** Before a run on the Mac it tests itself, on pages
that have to pass and pages that have to fail. In December it did that 28
times and was wrong 5 times. Three of those were on 23 December, when my heavy
test page turned out to be too light for my external monitor, so I made it
heavier. On the phone it doesn't do this check.

<!-- runs -->

<!-- run 2026-12-24T09:14:56.644Z 2026-12-24-kaycn03r -->
### controls-before FAIL, controls-after FAIL

Moving the phone controls around the word. New and old did about the same. Each failed one run of three. The new one failed in the last run, where the phone slowed down before the controls were even open.

<details>
<summary>The numbers, phone, 2026-12-24</summary>

Run `2026-12-24-kaycn03r`, Chrome 159.0.8154.112.

**controls-before, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 66.6 (66.7) | 66.6 (66.7) | 22 (36) |
| thickness-drag | PASS | 0.51 (0.76) | 19.32 (19.43) | 33.4 (33.6) | 0 |
| thickness-release | PASS | - | 81.65 (81.97) | 81.65 (81.97) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag | PASS | 0 | 19.12 (19.23) | 23.15 (23.5) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |
| new-word | PASS | - | 16.8 (33.3) | 16.8 (33.3) | 0 |
| controls-open | PASS | - | 80.85 (83.3) | 80.85 (83.3) | 0 |
| slider-controls-open | 1 FAIL, 2 PASS | 2.56 (4.08) | 18.72 (18.74) | 71.28 (110.07) | 0 |

**controls-after, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 50.1 (66.8) | 50.1 (66.8) | 18 (19) |
| thickness-drag | 2 PASS, 1 FAIL | 0.26 (2.05) | 19.46 (21.74) | 35.13 (50) | 0 |
| thickness-release | PASS | - | 86.07 (326.09) | 86.07 (326.09) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag | 2 PASS, 1 FAIL | 0.26 (7.9) | 19.62 (28.24) | 26.55 (59.74) | 0 (6) |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |
| new-word | PASS | - | 16.8 (33.3) | 16.8 (33.3) | 0 |
| controls-open | PASS | - | 66.8 (116.7) | 66.8 (116.7) | 0 (25) |
| slider-controls-open | 2 PASS, 1 FAIL | 0.26 (1.53) | 19.35 (20.91) | 31.18 (36.58) | 0 |

</details>

<!-- run 2026-12-24T08:45:07.492Z 2026-12-24-wvch1tb8 -->
### balloon-old FAIL, balloon-now PASS

The fair one. My first Balloon, built on three.js, against the one on GitHub, taking turns. The old one makes you wait almost a second for the letters.

<details>
<summary>The numbers, phone, 2026-12-24</summary>

Run `2026-12-24-wvch1tb8`, Chrome 159.0.8154.112.

**balloon-old, phone: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 66.8 (100) | 66.8 (100) | 29 (56) |
| thickness-drag | PASS | 1.02 (1.54) | 18.45 (19.79) | 42.31 (85.02) | 0 |
| thickness-release | FAIL | - | 881.46 (1016.29) | 881.46 (1016.29) | 0 |
| turn-first | PASS | - | 16.8 | 16.8 | 0 |
| turn-drag | 2 FAIL, 3 PASS | 1.02 (2.05) | 19.87 (22.62) | 40.26 (70.78) | 0 |
| rest-after-turn | PASS | - | 16.8 | 83.3 (100) | 52 (75) |
| new-word | PASS | - | 16.8 | 33.3 (33.4) | 0 |

**balloon-now, phone: PASS** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 66.6 (100) | 66.6 (100) | 7 (55) |
| thickness-drag | PASS | 0.26 | 19.22 (19.85) | 33.3 (33.4) | 0 |
| thickness-release | PASS | - | 79.33 (96.36) | 79.33 (96.36) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag | PASS | 0.26 (0.51) | 19.42 (19.83) | 25.55 (27.91) | 0 |
| rest-after-turn | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| new-word | PASS | - | 16.7 (33.4) | 16.7 (33.4) | 0 |

</details>

<!-- run 2026-12-24T08:04:03.127Z 2026-12-24-r6owqq3w -->
### camera-before FAIL, camera-after PASS

Making far letters look smaller costs nothing I can measure. camera-before is the same file as thickness-after, which passed an hour earlier. So close to the limit, luck decides.

<details>
<summary>The numbers, phone, 2026-12-24</summary>

Run `2026-12-24-r6owqq3w`, Chrome 159.0.8154.112.

**camera-before, phone: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.3 (150.1) | 83.3 (150.1) | 25 (184) |
| thickness-drag | 2 FAIL, 1 PASS | 0.26 | 20.01 (20.07) | 33.3 | 0 |
| thickness-release | PASS | - | 79.79 (111.09) | 79.79 (111.09) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag | PASS | 0 | 19.49 (19.65) | 22.27 (22.91) | 0 |
| rest-after-turn | PASS | - | 16.7 | 16.7 | 0 |
| new-word | PASS | - | 33.3 (33.4) | 33.3 (33.4) | 0 |

**camera-after, phone: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 50 (66.7) | 50 (66.7) | 1 (23) |
| thickness-drag | PASS | 0.26 (0.51) | 18.9 (19.53) | 33.3 (37.67) | 0 |
| thickness-release | PASS | - | 83.11 (88.2) | 83.11 (88.2) | 0 |
| turn-first | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag | PASS | 0.26 | 19.37 (19.38) | 26.08 (28.08) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |
| new-word | PASS | - | 33.3 (33.4) | 33.3 (33.4) | 0 |

</details>

<!-- run 2026-12-24T07:11:17.541Z 2026-12-24-acvhud0i -->
### thickness-before PASS, thickness-after PASS

Letting the letters get fatter while you drag. It feels a lot better and costs nothing I can measure.

<details>
<summary>The numbers, phone, 2026-12-24</summary>

Run `2026-12-24-acvhud0i`, Chrome 159.0.8154.112.

**thickness-before, phone: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 83.4 (166.6) | 83.4 (166.6) | 46 (147) |
| thickness-drag | PASS | 0.26 (0.51) | 18.87 (19.5) | 33.4 | 0 |
| thickness-release | PASS | - | 101.83 (127.03) | 101.83 (127.03) | 0 |
| turn-first | PASS | - | 16.7 (16.8) | 16.7 (16.8) | 0 |
| turn-drag | PASS | 0 (0.51) | 18.97 (19.25) | 22.59 (27.99) | 0 |
| rest-after-turn | PASS | - | 16.8 | 16.8 | 0 |
| new-word | PASS | - | 16.8 (33.3) | 16.8 (33.3) | 0 |

**thickness-after, phone: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 50 (66.7) | 50 (66.7) | 19 |
| thickness-drag | PASS | 0 (0.26) | 19.04 (19.31) | 24.71 (33.3) | 0 |
| thickness-release | PASS | - | 69.83 (89.92) | 69.83 (89.92) | 0 |
| turn-first | PASS | - | 16.7 | 16.7 | 0 |
| turn-drag | PASS | 0 | 19.36 (19.57) | 21.98 (24.17) | 0 |
| rest-after-turn | PASS | - | 16.7 (16.8) | 16.8 | 0 |
| new-word | PASS | - | 16.7 (33.3) | 16.7 (33.3) | 0 |

</details>

<!-- run 2026-12-24T04:05:19.529Z 2026-12-24-e0onxsg8 -->
### balloon-old FAIL, balloon-next PASS

The first run without three.js, and the first Balloon that passed on my phone. The old one always went first here, so its loading looks worse than it is.

<details>
<summary>The numbers, phone, 2026-12-24</summary>

Run `2026-12-24-e0onxsg8`, Chrome 159.0.8154.112.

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

</details>

<!-- run 2026-12-23T12:33:01.974Z 2026-12-23-kmuru8e7 -->
### light-60 PASS, heavy-36 FAIL, heavy-48 FAIL, heavy-60 FAIL

Checking my own test pages. The light one has to pass and the heavy ones have to fail, and they do.

<details>
<summary>The numbers, Mac, 2026-12-23</summary>

Run `2026-12-23-kmuru8e7`, Chrome 151.0.7922.34.

**light-60, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0 | 17.95 (17.99) | 19.04 (21.31) | 0 |

**heavy-36, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 7.5 (11.88) | 33.3 | 50 (83.4) | 0 |

**heavy-48, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 75.05 | 66.94 (67.25) | 126.89 (142.73) | 0 |

**heavy-60, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 75 (75.05) | 67.01 (67.03) | 119.01 (132.59) | 0 |

</details>

<!-- run 2026-12-23T08:47:28.910Z 2026-12-23-s660lawg -->
### balloon FAIL

Why I dropped three.js. This is as far as I got with it, and it still failed on the phone.

<details>
<summary>The numbers, phone, 2026-12-23</summary>

Run `2026-12-23-s660lawg`, Chrome 159.0.8154.112. This run also measured another page, which is not shown.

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

</details>

<!-- run 2026-12-22T12:40:29.516Z 2026-12-22-36lyfz1m -->
### balloon PASS (desk, mid, low)

The same Balloon that kept failing on the phone passes everything on my Mac. That's why I test on a cheap phone.

<details>
<summary>The numbers, Mac, 2026-12-22</summary>

Run `2026-12-22-36lyfz1m`, Chrome 151.0.7922.34. This run also measured another page, which is not shown.

**balloon, desk: PASS** (3 of 3 runs measured)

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

**balloon, mid: PASS** (3 of 3 runs measured)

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

**balloon, low: PASS** (3 of 3 runs measured)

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

</details>

<!-- run 2026-12-09T13:19:46.418Z 2026-12-09-wvcd1d5h -->
### vitrine FAIL (desk, ios-specs, mid, low)

Vitrine, another page of mine, fails on every setting. In other runs that day it passed on some of them, so it's near the limit, not hopeless.

<details>
<summary>The numbers, Mac, 2026-12-09</summary>

Run `2026-12-09-wvcd1d5h`, Chrome 151.0.7922.34. This run also measured another page, which is not shown.

**vitrine, desk: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| scroll-down | 1 FAIL, 4 PASS | 3.41 (38.86) | 17.56 (33.33) | 49.66 (900.02) | 0 |
| scroll-up | 1 FAIL, 4 PASS | 1.44 (13.35) | 17.45 (17.56) | 50.25 (200.1) | 0 |

**vitrine, ios-specs: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 17.5 (18.5) | 17.5 (18.6) | 0 |
| scroll-down | FAIL | 2.53 (4.49) | 18.08 (18.22) | 116.59 (213.69) | 0 |
| scroll-up | 4 FAIL, 1 PASS | 0.87 (1.99) | 18.06 (18.14) | 102.59 (104.83) | 0 |

**vitrine, mid: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 18.6 (34) | 34.2 (35.1) | 0 |
| scroll-down | 1 FAIL, 4 PASS | 4.34 (5.45) | 18.56 (18.59) | 98.6 (99.89) | 0 |
| scroll-up | 3 PASS, 2 FAIL | 0.86 | 18.4 (18.52) | 88.84 (102.21) | 0 |

**vitrine, low: FAIL** (5 of 5 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | PASS | - | 35.1 (50) | 49.9 (50) | 6 (12) |
| scroll-down | FAIL | 2.69 (3.72) | 18.41 (18.51) | 101.63 (141.94) | 0 |
| scroll-up | 2 PASS, 3 FAIL | 0.83 | 18.42 (18.5) | 101.93 (104.43) | 0 |

</details>

<!-- run 2026-12-09T11:18:49.166Z 2026-12-09-6tkp986z -->
### l0-control PASS, l4-12layers PASS, l4-24layers FAIL, l4-36layers FAIL, l4-48layers FAIL

Can the bench tell cheap from expensive? One page with more and more blurred layers. It passes with 12 and fails from 24.

<details>
<summary>The numbers, Mac, 2026-12-09</summary>

Run `2026-12-09-6tkp986z`, Chrome 151.0.7922.34.

**l0-control, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0 | 17.38 (17.4) | 18.54 (20.22) | 0 |

**l4-12layers, desk: PASS** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | PASS | 0.42 (0.63) | 17.1 (17.11) | 37.06 (54.5) | 0 |

**l4-24layers, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 2.46 (5.56) | 66.79 (66.8) | 120.55 (185.52) | 0 |

**l4-36layers, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 5.56 (8.53) | 66.98 (67.41) | 168.7 (217.44) | 0 |

**l4-48layers, desk: FAIL** (3 of 3 runs measured)

| Part | Result | Dropped % | 95% of frames under, ms | Worst frame, ms | Blocked, ms |
|---|---|---|---|---|---|
| cold-load | NOT-APPLICABLE | - | - | - | 0 |
| idle-observe | FAIL | 8.59 (14.07) | 67.11 (67.25) | 213.24 (268.44) | 0 |

</details>

<!-- end of runs -->
