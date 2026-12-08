# Measuring on a real phone

Written for my own setup: a MacBook running the harness, an iPhone 14 Plus, and
a cheap borrowed handset. Everything here also works from Windows or Linux with
the same commands unless I say otherwise.

Read section 1 before buying or borrowing anything. The device you want is
probably not the one you'd guess.

---

## 1. Borrow an Android, not an iPhone

This is the single most useful thing in this document.

**An Android phone running Chrome exposes the full DevTools protocol over USB.**
That means the harness can drive it exactly the way it drives a local browser:
real gestures, real trace, presented frames, long tasks, and CPU throttling,
because `Emulation.setCPUThrottlingRate` is a renderer feature and the renderer
is on the phone. You get all four thresholds on real hardware with a real GPU
and real thermal behaviour.

**An iPhone gives you almost none of that.** Safari has no DevTools protocol.
It has the WebKit remote inspector, which is a different protocol with no
equivalent of CPU throttling, and Safari does not implement the long task entry
type at all. So on an iPhone you cannot compute total blocking time, which means
**an iPhone can never produce a PASS under this methodology**. Three of the four
steady thresholds are computable there and one is not.

| | Android + Chrome | iPhone + Safari |
|---|---|---|
| Harness can drive it | yes, over CDP | no, manual or WebDriver only |
| Real GPU and thermals | yes | yes |
| CPU throttling | yes | no, and there is no substitute |
| Network throttling | yes, over CDP | yes, via Network Link Conditioner on the device |
| Presented frames | yes | only in Safari's own timeline, by eye |
| Long tasks and blocking time | yes | no |
| Can produce a v2 verdict | yes, marked not publishable | no |

So: my iPhone 14 Plus is useful as a sanity look, and it is not the measurement
device. If I'm spending money to close the GPU gap, it goes on a cheap used
Android, not a second iPhone.

**Which Android.** A recent flagship tells you almost nothing, because it passes
everything. The device worth having is roughly what a visitor to a client's site
is actually holding: something in the Moto G / Galaxy A / Redmi Note class,
three or four years old, 4GB of RAM. Used, that is around 60 to 120. That is the
device that turns "this dropped frames under software rasterisation on a
MacBook" into "this dropped frames on a phone".

---

## 2. Android, the full path

About twenty minutes the first time, two minutes every time after.

### 2.1 On the phone, once

1. Settings, About phone, tap **Build number** seven times. It will say you are
   now a developer.
2. Settings, System, **Developer options**, turn on **USB debugging**.
3. Also in Developer options, turn on **Stay awake** so the screen does not sleep
   mid-run.
4. Plug it into the Mac with a cable that carries data. A charge-only cable will
   look exactly like a broken setup, and this wastes more time than anything else
   in this document.
5. Open Chrome on the phone and leave one tab open.

### 2.2 On the Mac, once

Install the Android platform tools, which is where `adb` lives.

```
brew install --cask android-platform-tools
```

Windows: `winget install Google.PlatformTools`
Linux: `sudo apt install adb`

### 2.3 Every session

```
adb devices
```

The first time, the phone shows a dialog asking whether to trust this computer.
Say yes and tick "always". Expected output:

```
List of devices attached
ABC123XYZ	device
```

If it says `unauthorized`, the dialog is still waiting on the phone. If the list
is empty, it is the cable or USB debugging.

Forward Chrome's debugging socket from the phone to a port on the Mac:

```
adb forward tcp:9222 localabstract:chrome_devtools_remote
```

Check it worked:

```
curl -s http://127.0.0.1:9222/json/version
```

You want JSON back with a `Browser` field naming the Chrome version on the
phone. If you get nothing, Chrome is not running on the phone or USB debugging
is off.

Now the other direction. The phone has to be able to load fixtures served by the
Mac, and `localhost` on the phone means the phone. `adb reverse` fixes that by
making a port on the phone tunnel back to the Mac:

```
adb reverse tcp:8099 tcp:8099
```

### 2.4 Run it

Start the harness with a fixed port so the reverse tunnel lines up, and attach to
the phone:

```
node bench.mjs \
  --target fixtures/heavy-compositor/l4.html \
  --mode idle \
  --connect http://127.0.0.1:9222 \
  --port 8099 \
  --runs 3
```

For a component with its own adapter, add `--mode api --adapter <name>`.

Add `--device-cpu 4` to throttle the phone's CPU by 4x on top of whatever it
already is, and `--device-network` for Slow 4G.

What the harness does differently when `--connect` is used:

- It does not override the viewport, the pixel ratio, the core count or the
  memory. Those are real. It records what the device reported instead of
  checking them against a table.
- It applies the CPU throttle and network conditions, because those are real
  levers on real hardware.
- It skips the calibration gate, because the gate assumes a browser this process
  launched. It says so rather than doing it quietly.
- It marks the result `publishable: false` and the profile `device`.
- It uses one connected session for all runs rather than a cold browser each
  time, because reconnecting per run would mean unplugging a phone five times.

**How far this is tested.** Everything `--connect` does except adb itself is
covered by an automated check:

```
npm run verify:connect
```

That launches a browser with a debugging port open, attaches to it exactly the
way it would attach to a phone, and runs a real measurement through it. It checks
that the connection is marked remote in provenance, that nothing about the screen
was overridden, that the CPU throttle still applied, that the scroll driver
worked out the viewport from the page rather than from a profile table, and that
no protocol call failed. All eight checks pass here.

What is still untested is adb: the USB transport, the port forwarding, and
whether Chrome on your particular phone behaves like Chrome on a desktop. Run
`npm run verify:connect` first. If it passes and the phone still misbehaves, the
problem is in section 2.3, not in the harness.

Once connected, run the same fixture twice and check the numbers agree. If they
are wildly different, or a run comes back INVALID with `protocol-error`, tell me
what it printed rather than working around it.

### 2.5 A first run worth doing

Run the compositor ladder on the phone. It is the fastest way to learn whether a
real GPU changes the picture, and it needs no component of ours to be ready.

```
node bench.mjs --target fixtures/heavy-compositor/l0.html --mode idle --connect http://127.0.0.1:9222 --port 8099 --runs 3
node bench.mjs --target fixtures/heavy-compositor/l2.html --mode idle --connect http://127.0.0.1:9222 --port 8099 --runs 3
node bench.mjs --target fixtures/heavy-compositor/l4.html --mode idle --connect http://127.0.0.1:9222 --port 8099 --runs 3
```

**Prediction, written before the run.** On a MacBook with software rasterisation
the ladder is close to binary: l0 sits at 0% dropped and every blurred rung sits
above 96%. On a real phone GPU I expect l0 and l1 to pass, l2 to be marginal, and
l3 and l4 to fail. If the phone passes l4, either the phone is far stronger than
I think or something in the setup is not measuring the phone at all, and the
second is more likely than the first.

### 2.6 Tidying up

```
adb forward --remove-all
adb reverse --remove-all
```

Turn USB debugging off on the phone when you give it back.

---

## 3. iPhone 14 Plus, the look-with-your-eyes path

Ten minutes, no code, and genuinely useful even though it produces no number the
harness can record.

### 3.1 Once

- On the iPhone: Settings, Apps, Safari, Advanced, turn on **Web Inspector**.
- On the Mac: Safari, Settings, Advanced, tick **Show features for web
  developers**.
- Plug the phone in and trust the computer.

### 3.2 Every time

Start the static server bound to the network:

```
node tools/serve.mjs --lan
```

It prints something like `http://192.168.1.24:53311`. Open that on the phone,
over the same wifi. Then on the Mac: Safari, Develop menu, your iPhone's name,
and pick the page. That opens the real Web Inspector against the real phone.

The Timelines tab has a rendering track. Watch it while you scroll the page on
the phone with your finger.

### 3.3 What this is for

Exactly one thing, and it is worth doing before you trust any Mac number:
**confirming that the compositor ladder is genuinely expensive on real mobile
hardware.**

Open `heavy-compositor/l0.html` and `heavy-compositor/l4.html` in turn. If l4
visibly stutters and l0 does not, the fixture is validated in a way no amount of
tracing on a Mac can match. If they look the same, the fixture is not doing what
I think it is doing, and every conclusion drawn from it needs revisiting.

Nothing from this path goes in a results file. It is a reality check, not a
measurement.

### 3.4 Network throttling on iOS, if you want it

Settings, Developer, **Network Link Conditioner** (the Developer menu appears
once the phone has been paired with Xcode at least once). Pick a profile, turn
it on.

Two warnings. It is device-wide, not per-tab, so everything else on the phone
gets throttled too. And it has a long history of being left switched on and
quietly ruining someone's afternoon. Turn it off when you're done.

### 3.5 The scriptable iPhone path, and why I did not build it

macOS ships `/usr/bin/safaridriver`, and Apple supports WebDriver sessions
against a real iOS device with `platformName: 'ios'` and the device's UDID, once
**Remote Automation** is enabled in Settings, Safari, Advanced. That gets you
real gestures on a real phone under script.

What it does not get you is any instrumentation. No trace domain, no presented
frame counts, no CPU throttling. Everything would have to be measured from
inside the page in JavaScript, and Safari has no long task API, so blocking time
stays uncomputable. You would have a scriptable way to produce three quarters of
a verdict.

There is a deeper path, `ios-webkit-debug-proxy`, which bridges the WebKit
inspector protocol over TCP. WebKit's `Timeline` domain does have a rendering
frames instrument, which is the nearest thing to presented frames on iOS. It is
maintained but lightly, roughly quarterly releases, and it would be a permanent
maintenance obligation attached to a third-party bridge. Still no CPU throttling.

I did not build either. If we ever need scriptable iOS, it is its own project
and it should be argued for on its own.

---

## 4. What a phone number can and cannot mean

**It is a spot check, not a profile.** It never goes in the same table as a
`mid` or `low` result, and it is never averaged into a batch. Putting a phone
number next to a spoofed-profile number in one table is the exact category error
that renaming `iphone14` to `ios-specs` was meant to prevent, and it would be
worse coming from us because we would have real data making the mistake look
rigorous.

**It is not reproducible the way a profile is.** Thermal state, battery level,
whether it is charging, Low Power Mode, OS version and whatever else the phone
decided to do in the background all move the number. Two runs ten minutes apart
are not the same conditions. Run three, publish the spread, and say what the
phone was.

**One handset is a sample of one.** Two different mid-range Androids can differ
by a factor of three. A result from one phone is evidence that a thing happens on
that phone, not a claim about a class of device.

**The right way to publish one.** As its own line, in its own words:

> Also measured on a physical Moto G Power (2022), Android 13, Chrome 141,
> unthrottled, three runs: 14.2% dropped frames, worst frame 84ms. Blocking time
> and the profile thresholds are not comparable with the table above.

Not as a row in the profile table. Not as "tested on mobile".

---

## 5. Where phone results go

```
results/
  <batchId>/
    results.json        the phone run, with profile "device" and publishable: false
```

Nothing special. The batch records `browser.remote: true` and `connectedTo`, so a
device run is identifiable in the file without needing to remember which batch
was which.

For the eyes-only iPhone checks, there is nothing to store. Write down what you
saw in the project notes, with the date and the iOS version, and say plainly that
it was a visual check.

---

## 6. Quick reference

```
# Android, every session
adb devices
adb forward tcp:9222 localabstract:chrome_devtools_remote
adb reverse tcp:8099 tcp:8099
node bench.mjs --target <path> --connect http://127.0.0.1:9222 --port 8099 --runs 3
adb forward --remove-all && adb reverse --remove-all

# iPhone, every session
node tools/serve.mjs --lan
# open the printed network URL on the phone
# Mac Safari, Develop menu, iPhone, page, Timelines tab
```
