# Frame Budget Bench

I built this to check whether a web page keeps up while you use it. It scrolls
the page, clicks things, drags sliders or calls a component's own functions, and
counts how many frames the browser was late with.

It's free and open source. Run it on my components, on yours, or on anything
else.

## Why I built it

Most performance tools measure how fast a page loads. People rarely complain
about that. They complain that a page stutters when they scroll or click, and
that's what this measures.

It also refuses to guess. If it can't actually exercise a page, it tells you
that instead of giving you a pass. The first version of this tool gave me six
passing results that had measured nothing, and this version exists so that
can't happen again.

## What you need

- A Mac, Windows or Linux computer
- Node 20 or newer (check with `node --version`)
- About 500MB of free disk space for the browser it downloads

## Install

```
git clone https://github.com/Fateh01/frame-bench.git
cd frame-bench
npm ci
npx playwright install chromium
```

Use `npm ci`, not `npm install`. `npm ci` installs the exact browser version I
test with. A different version can give different numbers.

## Check your computer first

```
npm run doctor
```

Every line should say `ok`. A `warn` line still lets you run, but read what it
says. A `FAIL` line means don't trust any results until you've fixed it.

```
npm run gate
```

This tests the bench itself on pages where I already know the right answer. It
takes a few minutes. It should end with `gate passed`. If it doesn't, the bench
isn't measuring correctly on your machine, and `SETUP.md` explains what each
failed line means.

## Measure a page

```
node bench.mjs --target https://example.com --profile mid
```

You can also point it at a file in this folder:

```
node bench.mjs --target fixtures/light/
```

It runs the page 5 times on each profile, prints a summary, and saves everything to
`results/<batch>/results.json`.

## The profiles

| profile | what it pretends to be |
|---|---|
| `desk` | a normal desktop, no slowdown |
| `ios-specs` | a screen and settings like an iPhone, no CPU slowdown |
| `mid` | a mid-range phone, CPU slowed down 4 times |
| `low` | a cheap phone, CPU slowed down 6 times |

These are your computer pretending. They aren't real phones, and there's more on
that below.

## Reading the results

Every test gives one of three answers:

- **PASS**: it measured the page and the page kept up.
- **FAIL**: it measured the page and the page fell behind.
- **INVALID**: it couldn't measure the page, and it tells you why. This is not a
  pass and not a fail. It means there's no answer.

A page passes a scroll or animation test when all four of these are true:

| number | limit |
|---|---|
| dropped frames | 5% or less |
| 95% of frames arrive within | 20ms |
| slowest single frame | 100ms or less |
| time the page was too busy to respond | 150ms or less |

A single action, like a click or loading the page, only has one rule: no gap
longer than 400ms.

You won't get a single overall score or an average FPS. An average hides the
stutter, and the stutter is what people notice.

## If you want to publish a number

I hold my own published numbers to these three rules:

1. **Run it with a visible browser window.** Add `--headful`. The hidden
   (headless) browser draws graphics differently. On a WebGL page I measured
   6.5fps hidden and 120fps visible, on the same Mac.
2. **Set your display to 60Hz.** The gate checks this and fails if it isn't.
3. **Say what machine you ran it on.**

```
node bench.mjs --target https://example.com --profile all --headful
```

Don't touch the computer while it runs.

## What it can't tell you

- **It isn't a phone.** The profiles slow down your computer's processor. They
  don't give it a phone's graphics chip. A `low` result tells you how the page
  behaves on a slowed-down desktop, not on any particular phone.
- **It can't slow down graphics.** A page whose cost is mostly heavy blur effects
  scores about the same on every profile. For pages like that, test on a real
  phone. See `phone-setup.md`.
- **It can't give an iPhone a pass.** Safari doesn't report how long the page
  was busy, so one of the four rules can't be checked there.

## More detail

- `SETUP.md`: full setup for Mac and Windows, and what every doctor and gate
  line means
- `METHODOLOGY.md`: exactly how every number is calculated. It's still a draft,
  and the parts I haven't settled are marked OPEN.
- `phone-setup.md`: connecting a real Android phone

## Licence

MIT. Use it, change it, and publish results that disagree with mine.
