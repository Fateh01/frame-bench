# Setup

Everything here works the same on macOS, Windows and Linux. Where a command
differs I've given both.

You need Node 20 or newer and about 500MB of disk for the browser download.

---

## 1. Check Node

```
node --version
```

If that says v20 or higher, you're fine. If the command isn't found, install
Node from nodejs.org and open a new terminal.

macOS with Homebrew: `brew install node`
Windows with winget: `winget install OpenJS.NodeJS.LTS`

---

## 2. Install a browser driver

The harness drives a pinned Chromium build. Two drivers work. Pick one.

**Playwright, which is what I test against.** From inside this folder:

```
npm ci
npx playwright install chromium
```

`npm ci` installs exactly the Playwright version pinned in `package-lock.json`
(1.62.1), and the Playwright version decides which Chromium build you get. That
pin is the point: a re-run six months from now uses the same browser rather than
whatever is current. Don't run `npm install playwright` on top of it, because that
pulls the newest release and quietly changes the browser. Every result records
the browser build string regardless.

**Or puppeteer, if you'd rather:**

```
npm install --save-exact puppeteer
```

Puppeteer isn't in `package.json` on purpose. `--save-exact` writes the version
your machine actually resolved, which is better than a version I guessed at.

If you install both, playwright wins by default on my machine and puppeteer wins
by default on yours only if it's the one that's present. To force one:

```
FBB_DRIVER=playwright node bench.mjs --gate      # macOS, Linux
set FBB_DRIVER=playwright && node bench.mjs --gate   # Windows cmd
$env:FBB_DRIVER="playwright"; node bench.mjs --gate  # Windows PowerShell
```

**Honest note about which one to pick.** I've run the whole harness end to end
against playwright: the gate, the compositor probe, the self-tests and the
`--connect` phone path. The numbers in `results/compositor-probe.json` came out
of that. The puppeteer path is written and syntax-checked but I have not executed
it. If you hit something odd on puppeteer, switch to playwright before assuming
the harness is wrong.

---

## 3. Check the machine

```
npm run doctor
```

This takes about thirty seconds and checks the things that, when broken, produce
plausible-looking numbers instead of an error. That's the failure mode worth a
minute to rule out.

You want every line to say `ok`. Lines that say `warn` don't stop a run, they
change what it means. Lines that say `FAIL` mean don't trust anything until it's
fixed.

What the less obvious ones mean:

| line | if it fails |
|---|---|
| `profile spoofing applies` | The page saw the real machine, not the profile. Every tier-detection result is wrong. Stop. |
| `long task observer works` | Blocking time can't be computed, so every steady verdict comes back INVALID. Stop. |
| `at least one scroll gesture source works` | No scroll pass can happen at all. Stop. |
| `touch gestures work on this build` | This one is a warning. Some headless builds accept a touch gesture and then scroll nothing. The scroll driver notices and falls back to a generic gesture, and records that it did. Runs from that machine are still valid, they just aren't a claim about compositor-thread touch scrolling. |
| `trace carries compositor frame events` | The presented-frame instrument can't work here, so verdicts fall back to the main-thread series only. Not fatal, but say so in anything you publish. |
| `trace carries raster work` | The compositor probe has no ground truth and can't be interpreted. |

---

## 4. Run the gate

```
npm run gate
```

This runs ten fixtures (thirteen rows, because one runs on all four profiles)
and three self-checks, and takes a few minutes. It is the
question "is this harness currently telling the truth", asked before you point it
at anything you care about.

Expected output, all sixteen lines `ok`:

```
  ok   light/desk                 expected MEASURED PASS          got MEASURED PASS
  ok   heavy-mainthread/desk      expected MEASURED FAIL          got MEASURED FAIL
  ok   heavy-mainthread/ios-specs expected MEASURED FAIL          got MEASURED FAIL
  ok   heavy-mainthread/mid       expected MEASURED FAIL          got MEASURED FAIL
  ok   heavy-mainthread/low       expected MEASURED FAIL          got MEASURED FAIL
  ok   compositor-cheap/desk      expected MEASURED PASS          got MEASURED PASS
  ok   compositor-heavy/desk      expected MEASURED FAIL          got MEASURED FAIL
  ok   no-scroll/desk             expected INVALID: no-driver     got INVALID: no-driver
  ok   interactive/desk           expected gap >= 250ms           got MEASURED, block-300 maxGap 300ms
  ok   actions-full/desk          expected sliderEvents>=20 ...    got MEASURED, sliderEvents=56 keyEvents=10 scrollTop=2000
  ok   api-component/desk         expected gap >= 250ms           got MEASURED, mode-switch maxGap 283.4ms
  ok   growing-page/mid           expected coverage >= 98%        got MEASURED, worst coverage 100%
  ok   touch-fallback/low         expected scroll gap < 300ms     got MEASURED, worst scroll gap 17.73ms, fallbacks inside window 0
  ok   same file in both slots: ...
  ok   throttle scales with requested rate: ...
  ok   display cadence matches METHODOLOGY: ...

gate passed
```

The gate also runs automatically before any normal batch. `--skip-gate` turns
that off, and you should only use it while debugging. It still checks the
display is at 60Hz before measuring anything, because that check takes two
seconds and a wrong refresh rate silently changes every number.

### If a gate row fails

| row | what it means |
|---|---|
| `light` fails on p95 by a couple of ms with under 3% dropped | The computer can't quite hold 60fps on a page with nothing in it. The gate prints a hint saying so. Close everything else and re-run. If it keeps happening, every number from that machine is pessimistic and none of them should be published. |
| `light` fails on dropped frames or blocking | Something is genuinely wrong. Run the doctor. |
| `heavy-mainthread` passes anywhere | The thresholds have drifted or the main-thread instrument is broken. Nothing else in the batch is trustworthy. |
| `compositor-heavy` passes while `compositor-cheap` also passes | Either your graphics chip is fast enough to draw the heavy page, or the bench can't see compositor cost on your machine. It can depend on which screen the window is on, that happened to me. METHODOLOGY section 5.4 has the details. Until it fails like it should, don't publish a compositor claim. |
| `compositor-cheap` fails on p95 by a fraction of a ms with under 3% dropped | Same as `light` above: the machine is marginal. The gate prints the same hint. Seen on a 2-core cloud machine with no GPU, never on a Mac. |
| `compositor-cheap` fails any other way | The fixture is wrong, not the harness. Re-run `npm run gen:fixtures` and `npm run check:fixtures`. |
| `no-scroll` produces anything other than INVALID | The single most important behaviour in v2 has regressed. Stop and fix it before anything else. |
| `interactive` shows a gap much under 300ms | The action driver isn't measuring the action it dispatched. |
| `actions-full` fails | One of drag, hover, key or scrollGesture didn't reach the page. The row prints the counters the page itself reported, so you can see which. |
| `api-component` fails | The api driver or the adapter format is broken. Every component adapter runs through the same code. |
| `growing-page` coverage under 98% | The scroll driver stopped short. This is the 72% traversal bug coming back. |
| `touch-fallback` gap over 300ms | A touch gesture that scrolls nothing is being discovered inside the measured window again, and its dead time is being counted as a stall. Every touch-profile scroll result is inflated by about a second. |
| `same file in both slots` fails | Run-to-run noise on this machine is bigger than the differences you'd be claiming. No comparison from it means anything. |
| `throttle scales` fails | CPU throttling isn't applying, so every profile difference in the batch is imaginary. Each profile is sampled three times and the median compared, so one noisy reading shouldn't trip it. If it fails twice in a row, believe it. |
| a run says `INVALID: display-faster-than-declared` | That run's window opened on a screen faster than 60Hz, usually a second monitor. Set every connected screen to 60Hz, or unplug the extra one, and run again. On an Android phone, set Motion smoothness to Standard. |
| `display cadence` fails | The display isn't running at 60Hz, so every frame figure is measured against the wrong clock. The line names the rate it saw. On a Mac with a 120Hz screen, set it to 60Hz in System Settings, Displays, Refresh rate. |

---

## 5. Measure something

One page, no config file:

```
node bench.mjs --target https://example.com/demo --profile mid --runs 5
```

A local file. The built-in server hosts the whole folder, so a path relative to
the harness root works:

```
node bench.mjs --target fixtures/light/ --profile desk
```

A component that exposes its own interface, through an adapter in `adapters/`:

```
node bench.mjs --target fixtures/api-component/ --mode api --adapter demo
```

A file that lives somewhere else on disk: put it inside the harness folder, or
point `--target` at a relative path that reaches it, for example
`--target ../VITRINE.html`.

Everything in `targets.json`:

```
npm run bench
```

Results land in `results/<batchId>/results.json`, and a summary prints to the
terminal.

### For a number you intend to publish

```
node bench.mjs --target <your page> --profile all --runs 5 --headful
```

Three conditions, and I hold my own numbers to all three:

- **Headed.** `--headful` opens a real browser window. Headless Chromium takes a
  different GPU path, and on a WebGL page that difference was a factor of twenty
  on the same Mac. Don't touch the machine while it runs.
- **60Hz.** Set the display to 60Hz first. The gate checks and refuses to pass
  otherwise.
- **A named machine.** Say what it ran on. A profile result is a number about a
  desktop under load, not about a phone.

---

## 6. Reading the summary

```
  FAIL     vitrine / mid
      cold-load        dropped n/a%  p95 n/ams  worst 210ms  blocking 180ms  [judged on raf]
      scroll-down      dropped 12.4% (max 31.2)  p95 34.1ms  worst 480.2ms  blocking 620ms  [judged on raf + drawframe]
```

- **dropped, p95, worst, blocking** are the four thresholds. Steady windows are
  judged on all four. Transient windows, like a cold load, are judged on the
  worst gap only.
- **the number in brackets after a figure** is the maximum across the five runs
  where it differs from the median. The median is the headline and the max is
  there because one 400ms frame is the thing a person remembers.
- **`n/a`** means the harness refused to report that number, not that it was
  zero. Usually the window was too short to carry a percentage.
- **judged on** lists which instruments the verdict used. Both means the verdict
  took the worse of the two, metric by metric.
- **INVALID** in place of a verdict means the harness did not measure the thing,
  and the reason is printed next to it. An INVALID is never a pass and never a
  fail. It's the harness saying it has nothing to tell you.

---

## 7. Pointing a phone at a fixture

```
node tools/serve.mjs --lan
```

Prints a URL your phone can open over wifi. See `phone-setup.md` for what a
phone measurement can and can't tell you, and how to set one up properly.

---

## Directory structure

```
frame-bench/
  bench.mjs                    the command line entry point, everything runs from here
  package.json
  targets.json                 batch config. Not needed for a single URL
  README.md
  SETUP.md                     this file
  METHODOLOGY.md               the contract. Metric definitions and thresholds

  lib/
    browser.mjs                launches a pinned Chromium, puppeteer or playwright
    server.mjs                 the built-in static server
    profiles.mjs               the four profiles, one table, no second copy
    cdp.mjs                    every CDP call goes through here, errors get recorded
    emulation.mjs              applies a profile and then proves it applied
    calibrate.mjs              throttle calibration, chunked across tasks
    page-monitor.mjs           the in-page monitor: rAF frames, long tasks, settle
    metrics.mjs                metric definitions. Change one and METHODOLOGY changes
    verdict.mjs                thresholds and the closed list of INVALID reasons
    runner.mjs                 one run, start to finish
    results.mjs                batch assembly and the results file
    gate.mjs                   the calibration gate
    trace.mjs                  CDP tracing, clock alignment, compositor cost
    instruments/
      index.mjs                the three frame sources
    drivers/
      index.mjs                driver selection, and the rule that says INVALID
      scroll.mjs               real gestures, limit recomputed every step, coverage
      actions.mjs              declarative JSON, dispatched through CDP Input
      api.mjs                  component adapters
      gesture.mjs              decides touch or mouse scrolling before any window opens
      idle.mjs                 watch a self-animating page. Explicit mode only

  adapters/
    demo.mjs                   worked example, drives the api-component fixture
    glass.mjs                  drives Volumetric Glass Typography through window.Glass

  fixtures/
    blank.html                 control page for the 1x calibration baseline
    light/                     known-good, has to pass
    heavy-mainthread/          known-bad, main thread, has to fail everywhere
    heavy-compositor/
      generate.mjs             writes the five rungs
      l0.html .. l4.html       generated, zero JavaScript
    no-scroll/                 has to return INVALID, never PASS
    interactive/               a button that blocks exactly 300ms, plus a slider,
                               cards to hover and a keyboard handler
    api-component/             exposes a surface for the api driver to call
    growing-page/              content-visibility, the page grows while scrolling

  tools/
    doctor.mjs                 environment check
    compositor-probe.mjs       the compositor experiment
    selftest.mjs               same file in both slots
    verify-connect.mjs         the --connect phone path, tested without a phone
    check-fixtures.mjs         fixture integrity, no browser needed
    serve.mjs                  static server on its own, for pointing a phone at
    run-suite.mjs              measures my own components in one batch
    digest.mjs                 turns a results.json into a short DIGEST.md

  test/                        browser-free unit tests
  results/                     output
```

---

## Every command

```
npm run doctor            check the machine
npm run gate              run the calibration fixtures and nothing else
npm run bench             run everything in targets.json
npm run test:unit         browser-free unit tests, about a second
npm run check:fixtures    fixture integrity, no browser needed
npm run gen:fixtures      regenerate the compositor ladder
npm run selftest          same file in both slots, four times
npm run verify:connect    check the phone path without a phone
npm run probe:compositor  the compositor experiment
npm run serve             static server on its own
npm run suite             my own components, one batch. Expects them in ~/Desktop/BAG
npm run digest            summarise a results.json into DIGEST.md

node bench.mjs --help     the full flag list
```

Windows: all of these work in PowerShell and cmd unchanged. The only difference
is setting an environment variable, shown in step 2.
