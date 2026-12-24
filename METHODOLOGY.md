# Methodology

**Version 1.2, draft. Not yet ratified.**

This is the contract. Every number the harness publishes is defined here. If a
definition in this file changes, the version increments and every published
result has to be re-run, because a number measured under one definition and
printed next to a number measured under another is worse than no number at all.

Nothing has been published from v2 yet, so the re-run cost is currently zero.
That is the argument for settling all of this before the first results page
rather than after.

Two things are marked **OPEN** below and need deciding before this stops being a
draft. They're listed at the end.

---

## 1. What a verdict means

Three outcomes. They are not three points on a scale.

| outcome | meaning |
|---|---|
| `PASS` | The harness measured the thing, and every threshold that applies was met. |
| `FAIL` | The harness measured the thing, and at least one threshold was not met. |
| `INVALID` | The harness did not measure the thing. There is no verdict. |

`INVALID` is the whole reason v2 exists. On 2026-08-25 the previous harness
produced six `PASS` verdicts and not one of them was publishable: a template
with 36 live `backdrop-filter` elements traced identically to a blank page, and
three targets reported `scrolled: false` and printed `PASS` anyway.

An `INVALID` is not a failure of the component. It is the harness saying it has
nothing to tell you. There is no code path that reaches `PASS` from missing data,
and the tests in `test/verdict.test.mjs` exist to keep it that way.

A fourth marker, `NOT-APPLICABLE`, appears on one phase only: a cold load that
finished in fewer than two frames. There is no gap to measure between fewer than
two frames. It carries no verdict in either direction and does not affect the
run.

### The closed list of INVALID reasons

A reason not on this list cannot be used. Adding one means editing
`INVALID_REASONS` in `lib/verdict.mjs` and adding it here in the same change.

`no-driver`, `no-scroll-range`, `sample-too-small`, `throttle-not-applied`,
`protocol-error`, `target-error`, `never-drew-a-frame`,
`coverage-below-minimum`, `emulation-not-applied`, `instrument-unavailable`,
`display-faster-than-declared`.

`display-faster-than-declared` is checked on every run, not only in the gate.
Frames that arrive more than 20% faster than 16.667ms apart can only come from
a faster display, because a page can draw slower than its screen but never
faster. Each run opens its own browser window, and on a machine with more than
one screen that window can open on a faster one than the gate used.

---

## 2. Profiles

Four. `desk` exists as a sanity check and its numbers are marked
`publishable: false` in the output.

| profile | cpu | viewport | dpr | cores | memory | network | publishable |
|---|---|---|---|---|---|---|---|
| `desk` | 1x | 1440x900 | 1 | 8 | 8 | none | no |
| `ios-specs` | 1x | 428x926 | 3 | 4 | absent | Slow 4G | yes, as context |
| `mid` | 4x | 412x915 | 2.625 | 6 | 4 | Slow 4G | yes |
| `low` | 6x | 360x800 | 2 | 4 | 2 | Slow 4G | yes |

Slow 4G is 1.6 Mbit/s down, 750 Kbit/s up, 562.5ms round trip. Chrome DevTools
renamed its old "Fast 3G" preset to "Slow 4G"; the name moved and the numbers
didn't. They're written out in full in `lib/profiles.mjs` so this is reproducible
without owning the same Chrome build.

`hardwareConcurrency` and `deviceMemory` are overridden on every profile before
the first script runs. On `ios-specs`, `deviceMemory` is deleted rather than set,
because iOS Safari doesn't implement it at all and a tier detector has to cope
with it being absent.

**`ios-specs` is not an iPhone.** It's a Mac with spoofed navigator values. It's
called `ios-specs` and not `iphone14` because that name would invite the claim
"we tested on an iPhone 14", which is false. Its value is showing what a
spec-sniffing tier detector sees when it looks at iOS numbers, which is a real
finding about tier systems and worth publishing on its own.

None of these profiles is a phone. See section 7.

---

## 3. Frame metrics

One display frame is 16.667ms, from a 60Hz assumption.

**Dropped frames.** Two sources, and the output says which was used.

- Inferred from the gap between consecutive frames. A gap costs
  `round(gap / 16.667) - 1` frames, floored at zero. Rounding, not flooring, so
  a 17.9ms gap counts as a frame served slightly late rather than a dropped one.
- When the trace has them, the compositor's own `DroppedFrame` events. This is
  the browser counting the frames it tried to make and missed. Events marked
  `hasPartialUpdate` are left out. Those frames reached the screen and scrolled
  correctly but carried a main-thread update one frame late. On a static page
  they are invisible, and on a page where they are not, the `raf` instrument
  catches the late main-thread work on its own. Counting them put a static text
  page at 4 to 5% dropped on a Mac. Leaving them out puts it at 0 to 0.5%. The
  number of partial frames is still saved with every result.

When both exist, I use whichever count is larger, and
`droppedPct = dropped / (dropped + presented) * 100`. The compositor's count
alone is not enough. When it falls far enough behind, it lowers its own frame
rate, and the frames it never attempts are not counted as dropped. On
2026-12-09 a blur-heavy page on an M-series Mac at 60Hz presented one frame
every 66.7ms, which is 15fps. The compositor's count said 5.56% dropped. The
gaps said 75%. The larger count is the true one.

**p95 frame interval.** Nearest-rank, so the value reported is always one that
was actually observed. No interpolation.

**Worst frame interval.** The largest gap in the window. Across runs, both the
median and the max are reported. Taking a median of five worst-frame numbers
throws away the outlier, and the outlier is the entire reason the metric exists.

**Total blocking time.** Sum of `(duration - 50ms)` over long tasks overlapping
the window, counting only the part inside the window. Main thread only. If the
browser has no long task API this is reported as `null`, not as zero. Null and
zero are different claims and Safari can only support one of them.

**Sample floor.** No dropped-frame percentage is reported for a window covering
fewer than 300 display frames, which is about five seconds. Below that the
window reports counts and is marked `sample-too-small`.

What happens to a short window then depends on what produced it, and the two
cases are genuinely different. A scroll pass or an idle observation that came in
under five seconds means the page was too short to measure, and that returns
`INVALID: sample-too-small`. A slider drag is over in a second because that is
how long a drag takes, and refusing every drag would mean the action driver could
never produce a result at all. So an action phase below the floor is judged on
the transient set instead: the worst gap alone, no percentage. The phase is
marked `downgradedToTransient` and the terminal output says so, because a pass
that checked one threshold is not the same claim as a pass that checked four.

The floor is on the window's duration, not on the number of frames observed.
That distinction matters and I got it wrong first: a page presenting 90 frames in
ten seconds has an enormous sample, and an observed-frame floor would have
thrown it out. The worse a component performs, the more likely an observed-frame
floor is to excuse it. The case the floor exists to kill is still killed: the
2026-08-25 letter runs measured 517ms, which is 31 display frames, far under.

---

## 4. Instruments

Two instruments can carry a verdict, and both run over the same window in the
same run, so a comparison between them is never a comparison between two runs.

**`raf`.** Timestamps from `requestAnimationFrame`, plus long tasks from
`PerformanceObserver`. This is what the browser serves script.

**`drawframe`.** `DrawFrame` and `DroppedFrame` events from the CDP trace
category `disabled-by-default-devtools.timeline.frame`. This is what the
compositor actually presented. Trace timestamps are aligned to the page clock
with a `performance.mark` laid inside the measured document, so no offset is
guessed.

**`screencast`** is recorded but never carries a verdict. It coalesces frames
under load and costs compositor time itself, so it's a presence check, not a
timing instrument.

### How the verdict picks between them

It doesn't. Each threshold is judged on whichever instrument reported the worse
figure, and the output records which one that was, metric by metric.

That rule replaced a "pick one primary instrument" design after the gate caught
the reason it can't work. Both instruments have a blind spot and they are
different blind spots:

- A 300ms main-thread block, on a page whose animation runs on the compositor,
  is close to invisible to `drawframe`. The compositor keeps presenting frames
  while script is stuck. Measured on the `interactive` fixture: a button that
  blocks for exactly 300ms produced a 33ms worst gap on `drawframe` and 300ms on
  `raf`.
- A compositor stall can be invisible to `raf` whenever the compositor doesn't
  apply back pressure to the main thread. That is the shape of the Vitrine
  result.

Picking one instrument means accepting one of those blind spots on every run.
Taking the worse of the two accepts neither. The cost is that a broken
instrument can produce a false `FAIL`, which is the direction to be wrong in.

`--primary raf` or `--primary drawframe` forces one instrument, and the setting
is recorded in the batch.

---

## 5. Thresholds

Declared in advance, identical for every component, and never tuned to fit a
result.

### 5.1 Steady windows

A scroll pass, a slider drag, a hover sweep, playback, a self-animating idle
observation.

| metric | threshold |
|---|---|
| dropped frames | 5% or under |
| p95 frame interval | 20ms or under |
| worst frame interval | 100ms or under |
| total blocking time | 150ms or under |

All four must be met. A threshold that could not be evaluated is not a pass: the
phase comes back `INVALID: instrument-unavailable`.

### 5.2 Transient windows

A cold load, a mode switch, a text rebuild, a click.

| metric | threshold |
|---|---|
| worst gap | 400ms or under |

Worst gap only. No dropped-frame percentage: the sample is far too small to
carry one. A cold load legitimately contains a 400ms task and that isn't the
same kind of failure as a stuttering scroll.

**OPEN 1.** The 400ms transient limit is my number, not a measured one. It is
declared here before any v2 result is recorded so it can't be tuned afterwards.
Change it before the first published run or not at all.

### 5.3 Scroll coverage

A scroll pass covering less than 95% of the scrollable range returns
`INVALID: coverage-below-minimum`. Coverage is measured against the document
height at the end of the pass, not the start, because pages that use
`content-visibility` grow while you scroll them. The `growing-page` fixture
requires 98% or better.

### 5.4 What a pass covers

A pass covers main-thread cost and compositor cost, on the machine that ran it.

That sentence is stronger than the one this section was expected to carry, and it
is backed by a measurement rather than an argument. The compositor probe
(`npm run probe:compositor`) runs a five-rung ladder of the same fixture: same
DOM, same animation, blur radius and layer opacity the only variables, zero
JavaScript on the page.

I first measured it on a Linux machine with software rasterisation and no GPU,
when the ladder had 12 layers per rung. That run also predates the
dropped-frame changes in section 9, so read the percentages for their size,
not their exact value:

| rung | compositor draw cost per frame | raf dropped | drawframe dropped |
|---|---|---|---|
| l0, no blur | 10.8ms | 0% | 0% |
| l1, blur 8px | 493.8ms | 96.2% | 96.4% |
| l2, blur 20px | 522.5ms | 96.6% | 96.9% |
| l3, blur 40px | 583.6ms | 96.9% | 97.0% |
| l4, blur 64px | 647.3ms | 97.4% | 97.6% |

The ground truth in the first column is the mean duration of
`DirectRenderer::DrawFrame`, a duration rather than a frame count, so nothing
that fools a frame counter can fool it. It is 60 times higher at l4 than at l0,
and both instruments see it.

Two things I expected and got wrong, recorded because they matter:

1. I predicted `raf` would be blind to compositor cost. It wasn't, in this
   environment. When the compositor can't keep up it stops issuing frames to the
   main thread, so `raf` slows with it. That does not make `raf` safe on its own,
   because that back pressure is not guaranteed, and it is exactly what the
   worst-of-two rule in section 4 protects against.
2. I predicted raster time would be the ground truth. It isn't, for this class of
   cost. Rasterisation happens once at load, and a transform animation over a
   blurred backdrop re-rasterises nothing, so raster time sits near zero while the
   page is drowning. Raster time is the right ground truth for a repainting page
   and the wrong one here.

Then on real hardware: an M3 Pro MacBook Pro, display at 60Hz, visible browser
window, 2026-12-09. With 12 layers the top rung did not fail at all. The GPU
drew it at a p95 of 17.1ms, a full 60fps, so the gate could no longer prove the
instrument sees compositor cost. More layers at the same blur:

| layers at 64px blur | p95 frame interval | verdict |
|---|---|---|
| 12 | 17.1ms | PASS |
| 24 | 66.8ms | FAIL |
| 36 | 67.0ms | FAIL |
| 48 | 67.1ms | FAIL |

So I moved the ladder to 36 layers. Those numbers all came from the MacBook's own
screen, and that turned out to matter. On 2026-12-23 I ran the gate with the
window on an external monitor, same Mac, also at 60Hz, and the heavy rung passed
in three gates out of four. The Mac draws the same page much faster on that
monitor. I didn't measure why. Three runs each on the monitor:

| layers on the monitor | blur | dropped | p95 frame interval | verdict |
|---|---|---|---|---|
| 36 | 64px | 7.3 to 11.9% | 33.3ms | FAIL, but it passed in three gates that day |
| 48 | 64px | 75.1% | 66.9ms | FAIL |
| 60 | 64px | 75.0% | 67.0ms | FAIL |
| 60 | none | 0% | 18.0ms | PASS |

The ladder now has 60 layers on every rung. I ran the gate twice more, once per
screen, and it passed both times. The heavy rung dropped 75.4% and 77.6%, and the
cheap rung dropped 0.2% and 0.8%.

What to take from this: the screen the window is on changes the result, even on
the same machine at the same refresh rate. Only compare runs made on the same
screen.

**The limit that remains.** A fixed fixture is only heavy relative to the GPU
running it. A fast enough GPU will pass the heavy rung, and the gate will fail
and say so, which is the right outcome: on that machine the harness has not
shown it can see compositor cost. More generally, the harness can say "this
dropped frames on this machine under these conditions". It cannot say "this
will drop frames on a phone". See section 7.

---

## 6. Provenance

Every result carries the evidence for its own validity. These are read back from
the page or the protocol, not copied from what was requested.

| field | what it proves |
|---|---|
| `driver` and `driverAttempts` | how the page was exercised, and why every rejected driver was rejected |
| `status` and `invalidReasons` | verdicts exist only for `MEASURED` |
| `pageSaw.dpr` | the device pixel ratio the page actually saw. A fill-rate bound component at the wrong DPR is off by a large factor |
| `pageSaw.cores` and `pageSaw.memory` | the spoof applied |
| `calibration` | the CPU throttle applied, as a ratio against a 1x baseline measured on the same machine in the same batch |
| `protocolErrors` | no CDP override was silently rejected. Any failed call makes the run `INVALID` |
| `judgedOn` | which instrument produced each judged figure |
| `detail.coveragePct` | how much of the page a scroll pass actually traversed |
| `detail.gestureFellBackFromTouch` | whether touch gestures worked on this build, or the driver had to fall back |
| `detail.gestureCheckedBeforeWindow` | that the touch check happened before the window opened. The check scrolls the page 120px and puts it back, after load and before the first phase. If it couldn't decide, the driver checks inside the window instead and `gestureFallbackFrom` says so, because a dead touch gesture inside a window is timed as a stall of about a second |
| `readbackStart` and `readbackEnd` | named expressions evaluated in the page before and after the drivers run. This is where a component's tier at window start and end goes, and it is also how a fixture proves an action reached the page rather than trusting the driver's report of itself |
| `bytes` | transferred bytes, from CDP network events rather than the page's resource timing, and marked `partial` if anything was still downloading when the window closed |
| `host`, `browser`, `git`, `batchId`, `contextMode` | what ran it, on what, from which commit, in which context mode |

**Byte accounting.** Resource timing reports zero bytes for any cross-origin
response without a `Timing-Allow-Origin` header, which is why the 2026-08-25
letter runs reported `jsBytes: 0` while loading three.js from unpkg, and why the
same file measured 44KB on one profile and 88KB on another. The browser always
knows the real number, so v2 asks the browser instead of asking the page.
Requests still in flight when the window closes are counted separately rather
than silently omitted.

---

## 7. What this harness cannot tell you

Stated plainly because the whole positioning of this project is that we publish
our own limits.

**It is not a phone.** Every profile is a desktop browser with spoofed values
and a throttled CPU. There is no mobile GPU anywhere in the loop, no thermal
behaviour, no iOS Safari. A `low` profile result is a reproducible number about a
desktop under load, and that is worth something, but it is not a prediction about
any handset.

**CPU throttling does not throttle rasterisation.** So the four profiles barely
separate a compositor-bound component. `--software-gl` is the only lever we have
for GPU stress and it is a ceiling, not a simulation of anything.

**A physical device spot check is not optional for a GPU-bound claim.** Section 2
of the old spec called it optional. On the evidence in section 5.4 it isn't, for
anything whose cost is compositor-side. See `phone-setup.md`.

**iOS cannot produce a v2 pass at all.** Safari has no long task entry type, so
total blocking time can't be computed there. Three of the four steady thresholds
are computable on a phone and one is not. A phone measurement is a different,
smaller result shape and has to be reported as one, never averaged into a batch
next to a profile result.

**OPEN 2.** Whether a phone spot check gets its own section in this document
with its own reduced threshold set, or stays outside the methodology entirely as
context. I lean towards its own section, clearly separated, so the reduced shape
is documented rather than improvised.

---

## 8. Run structure

Five runs per target per profile. Median is the headline, max is reported
alongside, spread is published.

**Order on a phone.** The pages take turns, and the one that goes first changes
every round. One run goes before the real ones and is thrown away. Phone
batches before 2026-12-24 12:00 UTC did not do this. They ran all of one page
and then all of the next, and the very first page of a batch took about 640ms
to open against 210ms for the rest. So in those batches the loading numbers of
whichever page was listed first are too high.

**Context mode.** Both are supported and the output records which was used.

- `cold`: a fresh browser for every run. Required for any absolute number you
  intend to publish.
- `shared`: one browser for all targets. Better for an A/B, because conditions
  are identical.

A cell where fewer than half the runs came back `MEASURED` is reported as
`INVALID` as a whole. A median over the two runs that happened to work is not a
measurement of anything.

**The calibration gate runs before every batch.** Ten fixtures, thirteen rows,
and three self-checks, listed in `SETUP.md`. If the gate fails, no target runs.

---

## 9. Changes from v1.1

Metric definitions that changed, so v1.1 results cannot be printed next to v1.2
results:

- dropped frames are the larger of the compositor's own count and the count
  inferred from gaps, rather than always being inferred from gaps
- `DroppedFrame` events marked `hasPartialUpdate` no longer count as dropped
- when the scroll driver has to start a new gesture (the page grew, or a
  fallback), and at the end of every gesture, where a touch gesture without
  momentum holds still for about 100ms before lifting, the pause while nothing
  scrolls is taken out of the window: the
  gap containing the restart is shortened to one frame and the window loses
  that time. A touch gesture takes about 100ms to start moving even with no CPU
  slowdown, which put a 90 to 117ms worst frame into every touch-profile scroll
  result, a static text page included. A gap over 250ms at a restart is left
  in and counts against the page. Every result lists the pauses it closed and
  any it left open
- the scroll driver covers the page in one continuous gesture. Until 2026-12-09
  it moved one screen at a time and stopped between screens, which added about
  one stall per second to every scroll result, worth 3 to 5% dropped frames on
  a static page. Scroll results from before that date are too high by roughly
  that much and should not be compared with later ones
- the sample floor is on window duration, not observed frame count
- the worst frame is reported as median and max, not median alone
- a verdict is judged on the worse of two instruments, not on one
- blocking time is `null` rather than `0` when unmeasurable
- bytes come from network events, not resource timing
- a steady window below the sample floor is judged on the worst gap when the
  driver does not require a full sample, instead of being refused outright
- the gap-inferred dropped-frame rule changed twice over. v1.1 took the run's
  own median interval as the display frame, fell back to 16.667ms only when that
  median was over 20ms, and counted a frame as dropped when its interval was
  over 1.5 of those frames. v2 always uses 16.667ms and counts the frames a gap
  skipped, `round(gap / 16.667) - 1`, so one 150ms gap now counts as 8 dropped
  frames where v1.1 counted it as 1

Definitions that did **not** change, so scroll results measured under v1.1 remain
comparable on these axes alone: the four steady threshold values (5% dropped,
20ms p95, 100ms worst frame, 150ms blocking) and the 50ms long task definition.
Dropped-frame percentages from the two versions are not comparable, for the
reason in the last bullet above.

I checked this section line by line against the v1.1 document on 2026-12-09.
