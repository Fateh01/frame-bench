# Frame Bench

Measures whether a web page keeps up while someone uses it. It scrolls the page, clicks, drags and types, then counts how many frames the browser was late with.

If it can't exercise a page, it reports INVALID and gives the reason. It never turns missing data into a pass.

## Run it

Needs Node 20 or newer.

```
git clone https://github.com/Fateh01/frame-bench.git
cd frame-bench
npm ci
npx playwright install chromium
npm run gate -- --headful
node bench.mjs --target https://example.com --profile mid --headful
```

The gate runs the bench against pages with known answers. If it doesn't end with `gate passed`, don't trust anything else it reports on that machine.

## What passes

| | limit |
|---|---|
| dropped frames | 5% |
| 95th percentile frame | 20ms |
| slowest frame | 100ms |
| main thread blocked | 150ms |

A single action, like a click, passes if no gap is longer than 400ms. There's no overall score and no average FPS.

## Profiles

`desk` runs at full speed. `ios-specs` uses an iPhone-sized screen. `mid` and `low` slow the CPU 4x and 6x. None of them slow the graphics chip, so for GPU-heavy pages test on a real phone (`phone-setup.md`).

To publish a number: visible browser window (`--headful`), display at 60Hz, and name the machine.

`SETUP.md` covers setup and every gate line. `METHODOLOGY.md` defines every number.

MIT licence.
