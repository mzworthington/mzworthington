---
layout: post
title: "Dark Means Good: Building a Commute Display"
date: 2026-12-12 09:00:00 +0000
category: open-source
tags:
  - Observability
  - Alerting
  - Embedded Systems
  - Rust
image: /assets/2026-12-12-dark-means-good/workbench-cancelled.jpg
code: https://github.com/mzworthington/thameslink-ticker
tech:
  - Rust
  - Embassy
  - Raspberry Pi Pico 2 W
  - Cloudflare Workers
  - Pulumi
mermaid: true
---

Checking train times on your phone before leaving for the station has an annoying side effect. You unlock the screen for a five-second departure check and immediately see overnight messages, email badges, calendar alerts and news notifications. Before you have finished your morning coffee, your head is already pulled into the workday.

I wanted to see whether the Thameslink service from Haywards Heath to London Bridge was disrupted without touching a phone screen.

I built **thameslink-ticker** ([github.com/mzworthington/thameslink-ticker](https://github.com/mzworthington/thameslink-ticker)): a 64×32 RGB LED matrix driven by a Raspberry Pi Pico 2 W and a stateless Rust API on Cloudflare Workers. It sits by the front door and follows two principles - **quiet by default** and **dark when healthy** - summed up by one rule: **dark means good**. When nothing needs my attention, not a single pixel lights up.

![Overhead view of the Raspberry Pi Pico 2 W on a breadboard driving the 64x32 RGB LED matrix, showing a live cancelled service (18:19 CANC), NEXT 18:31 and 9C cloudy weather inside a 2 px crimson border](/assets/2026-12-12-dark-means-good/workbench-cancelled.jpg)

_(Note: The photos in this post were captured with `--features always-display`, which bypasses the normal silence thresholds)_

---

## Why Dark Means Good

Most status displays - whether mounted on an office wall or sitting on a desk at home - fail because they demand attention when nothing is wrong. They glow green all day, scroll digital clocks, cycle through weather icons and train your eyes to ignore them. Once a display becomes background visual noise, you stop looking at it, which means you miss the one morning when it actually has something urgent to say. I hit the same rule with CI in [I Built a Build Monitor](/blog/guides/i-built-a-build-monitor/) and [Part 2](/blog/guides/i-built-a-build-monitor-part-2/): a wall display works best when it stays quiet until something breaks.

Leading engineering teams teaches the same lesson at production scale: noisy systems break flow and train people to stop trusting alerts.

When teams flood chat channels with low-severity warnings, pipe every informational log into an alert feed or fill walls with permanently green dashboards, three failure modes follow:

1. **Real signal gets buried under routine noise.** Engineers mute channels, batch-archive notifications or skim past status pages because most of what lights up requires no action. When a real outage hits, the alert looks identical to the twenty false alarms before it.
2. **Cognitive load creeps into off-hours.** Every badge, chime and glowing indicator pulls attention away from deep work or personal recovery, even when every service is inside its SLOs.
3. **Teams confuse visibility with observability.** A screen full of numbers does not tell an operator whether a system is healthy in two seconds. Observability answers a narrower question: _is user-facing behaviour degraded enough that a human needs to act right now?_

Good alerting is **quiet by default**: stay silent when healthy, speak clearly when an actionable threshold is breached and tell the operator what changed.

`thameslink-ticker` translates that rule literally to an LED matrix - **dark when healthy**, lit only when a commute threshold is crossed.

---


## Principles

To keep the display calm, the build follows two principles - **quiet by default** and **dark when healthy** - which combine into one operator mental model: **dark means good**.

### Quiet by Default (Time-Boxed & Actionable Thresholds Only)

A display lighting up at midday when nobody is home, or on a Saturday when I have no intention of getting on a train, is just noise. The Cloudflare Worker checks the time and marks the feed inactive outside **Monday to Friday, 05:00 to 08:00**, skipping upstream API calls so the Pico keeps every LED off - no standby glow, no manual switch and no power wasted when nobody is commuting.

Inside that window, light appears on the matrix only when live rail or weather data crosses a threshold that changes my morning decision:

- **Under 5 minutes delay (Dark):** Ignored. Minor timetable drift happens every morning on the Brighton Main Line and does not change when I leave the house.
- **5 to 14 minutes delay (Amber):** Lights a 1 px amber border alongside the delay, weather cue and next departing service. That gives me an early nudge while finishing coffee to leave five minutes sooner.
- **15 minutes or more delay, cancellations or severe weather (Crimson):** Switches to a 2 px crimson border. If a signal failure hits between Haywards Heath and London Bridge, a train is cancelled, or rain or frost triggers a weather alert, I see it before putting my coat on and can reroute or work from home instead of standing on a cold platform.


### Dark When Healthy

Inside the 05:00–08:00 window, the matrix stays completely black (`#000000`) when trains are running on time and the weather is unremarkable. There is no "all good" green banner, no scrolling clock and no ambient status glow.

### Dark Means Good

Put **quiet by default** and **dark when healthy** together and the daily habit becomes effortless: if I walk past the hallway with my coffee and the board is blank, everything is on time. There is no green tick to decode, no scrolling timetable to squint at and no phone screen to unlock - **dark means good**.

```mermaid
flowchart TD
    Wake[Poll Edge Worker] --> Window{Mon-Fri 05:00-08:00 UK?}
    Window -->|No| Off[Matrix Dark: Zero LEDs Lit]
    Window -->|Yes| Eval{Evaluate Commute Thresholds}
    Eval -->|Delay < 5 mins and Weather Normal| Dark[Stay Dark: Healthy Baseline]
    Eval -->|Delay 5-14 mins| Amber[Amber Border: Leave 5 Mins Earlier]
    Eval -->|Delay >= 15 mins, Cancelled or Weather Alert| Red[Crimson Border: Reroute or Work From Home]
```

![Close-up of the 64x32 RGB LED matrix displaying a 2 px crimson border, 18:19 CANC, NEXT 18:31 and a 9C cloud icon](/assets/2026-12-12-dark-means-good/matrix-cancelled-closeup.jpg)

---

## End-to-End Rust: From Cloudflare Edge to Dual-Core Microcontroller

Parsing verbose third-party JSON feeds, managing upstream API keys and evaluating delay and weather rules on a microcontroller adds failure modes and memory pressure.

Instead, the Pico does one job: fetch a tiny, pre-evaluated JSON payload over TLS and drive the LED matrix deterministically. All parsing, filtering and threshold logic lives at the edge.

The entire system is written in Rust across two tiers and provisioned with Pulumi.

```mermaid
flowchart LR
    subgraph Upstream [External Data Feeds]
        RDM[National Rail RDM LDBWS: HHE to LBG]
        OM[Open-Meteo Weather API]
    end

    subgraph Edge [Cloudflare Workers - Rust + Pulumi]
        Worker[Stateless Rust Worker]
        Auth[Bearer Token Auth]
        Filter[Direct Thameslink and Weather Filter]
        Rules[Threshold and Severity Evaluator]
        RDM & OM --> Worker
        Worker --> Filter --> Rules
        Auth --> Worker
    end

    subgraph Hardware [Raspberry Pi Pico 2 W - Embassy Rust]
        Core0[Core 0: Wi-Fi, TLS Poll and Diagnostic Button]
        Core1[Core 1: Deterministic HUB75 64x32 Matrix Driver]
        Matrix[Adafruit 64x32 RGB LED Matrix]
        Core0 -->|Display Watch| Core1
        Core1 --> Matrix
    end

    Worker -->|Compact JSON Payload| Core0
```

### Filtering Brighton Main Line Noise at the Edge

Haywards Heath (`HHE`) sits on one of the busiest commuter corridors in the UK. On any morning, the station board mixes fast Southern services to London Victoria, Gatwick Express trains and Thameslink services through London Bridge (`LBG`) toward Bedford, Peterborough or Cambridge.

Querying raw station departures without filtering lets a disruption on the Victoria branch trigger false alarms for a London Bridge commute.

At the edge, a stateless Rust service on **Cloudflare Workers** handles all noise reduction:

1. **Corridor filtering:** Queries the **National Rail / Rail Data Marketplace (RDM) Live Departure Board** (`GetDepBoardWithDetails`) for services from Haywards Heath (`HHE`) calling at London Bridge (`LBG`), keeping only Thameslink (`TL`) services and discarding unrelated branch traffic.
2. **Delay and cancellation calculation:** Compares booked departure times against live expected times and cancellation flags across upcoming services.
3. **Weather correlation:** Queries **Open-Meteo** for Haywards Heath and London Bridge so forecast rain (`>= 50%` and `>= 0.4 mm`) or morning frost (`<= 2 °C`) surfaces as a concise weather band alongside the train status.
4. **Compact embedded contract:** Evaluates all rules in Rust and serialises a minimal JSON payload so parsing stays allocation-free (`heapless` + `serde-json-core`) on the microcontroller.

### Dual-Core Embassy Rust on the RP2350

On the hardware side, a **Raspberry Pi Pico 2 W** drives the **Adafruit 64×32 RGB LED matrix** using async **Embassy Rust** split across both RP2350 cores:

- **Core 0 (Networking and Input):** Manages the CYW43 Wi-Fi chip, polls the Cloudflare Worker over TLS every 60 seconds and handles the `GP15` diagnostic button.
- **Core 1 (Deterministic HUB75 Matrix Scanning):** Dedicated exclusively to bit-banging the HUB75 shift registers, `A–D` row address lines and 4-bit brightness modulation on the 64×32 panel, with explicit 8-cycle (~53 ns at 150 MHz) setup and hold delays so `CLK` and `LAT` stay reliable over 3.3 V jumper wires.

Splitting networking from matrix refresh across physical cores prevents a classic embedded display glitch. HUB75 panels rely on rapid, uniform row multiplexing; if a TLS handshake stalls the refresh loop for even a few milliseconds, one row lingers brighter than the rest and creates visible horizontal flicker. With Core 1 isolated from network interrupts, the panel stays rock-steady regardless of what Core 0 is doing.

![Close-up of the 64x32 RGB LED matrix in always-display mode showing 16:42 OK, BENCH DBG and 9C cloudy weather](/assets/2026-12-12-dark-means-good/matrix-bench-ok.jpg)

---

## Secrets, Diagnostics and Next Hardware Steps

Keeping the display trustworthy in daily use comes down to three details:

- **Declarative infrastructure with Pulumi:** Worker routes, bindings and custom domain configuration live in **Pulumi**, keeping edge changes repeatable in Git.
- **Zero secrets in Git:** Upstream RDM credentials live in Cloudflare Worker secrets, while the Worker endpoint is gated behind a Bearer token managed in Bitwarden Secrets Manager (`bws`) and injected at build time.
- **On-demand diagnostic check:** Because a healthy board is blank, pressing the tactile button on `GP15` flashes `ALL CLEAR` (if the last edge poll succeeded) or `AUTH/NET` (if Wi-Fi, TLS or auth failed) for two seconds, then restores the previous frame.

The software is running on the workbench now. Two hardware jobs remain before it goes on the hallway wall:

- **Permanent soldering:** Move off temporary breadboard jumpers onto a soldered protoboard with strain-relieved HUB75 and 5 V connections.
- **Building the frame:** Enclose the 64×32 matrix, Pico 2 W and power jack in a wall-mounted frame with concealed cable routing.

![Raspberry Pi Pico 2 W wired on a breadboard with HUB75 jumper cables to the LED matrix](/assets/2026-12-12-dark-means-good/pico-breadboard.jpg)

If you want to build your own - whether for a different rail corridor, a CI pipeline or anything else you check too often - the Rust worker, Pulumi infrastructure and Embassy firmware are all on GitHub at [github.com/mzworthington/thameslink-ticker](https://github.com/mzworthington/thameslink-ticker). Clone it, swap the upstream feed and try designing your next tool around **dark means good**: quiet by default, dark when healthy and only lit when it actually needs you.
