---
layout: post
title: I built a build monitor, part 2
description: "Extending the Raspberry Pi build monitor with a Cloudflare web status page, PWA alerts, SwiftBar menu bar and CodeQL/SonarCloud checks."
date: 2026-12-03 09:00:00 +0000
category: guides
tags:
  - Observability
  - Tech
  - CI/CD
  - Path to Production
image: /assets/2026-12-03-i-built-a-build-monitor-part-2/web.png
code: https://github.com/mzworthington/gpio-build-monitor
demo: https://monitor.mzworthington.co.uk
prior: /blog/guides/i-built-a-build-monitor
tech:
  - Cloudflare
  - SwiftBar
  - C++
  - CodeQL
  - SonarCloud
mermaid: true
---

The [photo frame](/blog/guides/i-built-a-build-monitor) is still in the office. I look up and I know if a build needs me. Over the last few months I was at that desk less. More of the work was happening through cloud agents, on the move, and on the Mac I use for my own projects. The frame stays where it is, so the monitor had to grow a few more faces.

<!--more-->

## A site on the home screen

On 8 August 2026 I put the status on the web, at [monitor.mzworthington.co.uk](https://monitor.mzworthington.co.uk). The Pi reads that same snapshot. So does everything that came after it.

[![The status page, with the roll-up and the repos it is watching](/assets/2026-12-03-i-built-a-build-monitor-part-2/web.png)](/assets/2026-12-03-i-built-a-build-monitor-part-2/web.png)

I was using agents away from the desk, and a page I have to hunt for in a browser is the same dead end as the old build tab. I installed the site as a PWA so it lives on the home screen. On 10 August 2026 it started sending a notification when a build failed, and the day after that it sent another when the builds recovered.

[![Android notification: Build monitor, All builds passing](/assets/2026-12-03-i-built-a-build-monitor-part-2/pixel-all-builds-passing.svg)](/assets/2026-12-03-i-built-a-build-monitor-part-2/pixel-all-builds-passing.svg)

## Findings next to the builds

A green light means the pipeline finished. It does not mean the code is clean.

On 12 September 2026 the snapshot started carrying open [CodeQL](https://codeql.github.com/) alerts from GitHub code scanning. On 29 November 2026 it started carrying unresolved [SonarCloud](https://sonarcloud.io/) issues for the same repos. That is the SonarQube analysis these projects already publish. I left both off the lights. A failed build still changes the frame, and it is still the only ping. A finding waits on the page, beside the builds, with a link back to the alert or the issue.

```mermaid
flowchart TD
  finish[A pipeline finishes] --> failed{Did it fail?}
  failed -->|yes| ping[The frame changes and the phone pings]
  failed -->|no| quiet[The frame stays put]
  opened[CodeQL or SonarCloud opens a finding] --> page[The status page lists it beside the builds]
```

The hub writes that page. When it refreshes, it asks GitHub for the latest workflows and the open CodeQL alerts, and it asks SonarCloud for unresolved issues. Both land on the snapshot the page already reads. A finding does not move the CI status.

```mermaid
sequenceDiagram
  participant GitHub
  participant Hub as Status hub
  participant Sonar as SonarCloud
  participant Page as Status page
  Hub->>GitHub: Workflows and open CodeQL alerts
  Hub->>Sonar: Unresolved issues
  Hub->>Page: One snapshot
```

The snapshot is the model. A build is a repo, a workflow, a status, and a link. Pull requests and findings hang off that build. The roll-up reads pipeline status only, so a finding never moves the frame.

A failed build pushes into me from the page. When I look at the frame, the site, the menu bar, or the reader, the arrow goes the other way.

```mermaid
flowchart TB
  me["👤 Me"]
  page[Page]
  frame["Frame (look in the room)"]
  menu["Menu bar (check on the Mac)"]
  reader["Reader (glance when out)"]
  page -->|Failed build reaches me| me
  me --> page
  me --> frame
  me --> menu
  me --> reader
```

Under that, the adapters sit behind the domain, and the domain sits behind those four faces. GitHub and CircleCI write builds. GitHub also brings pull requests and CodeQL findings. SonarCloud adds findings. The roll-up drives the frame, the menu bar, and the reader. The page shows the build, the pull requests, and the findings.

```mermaid
flowchart TB
  ux["UX: Frame · Page · Menu bar · Reader"]
  domain["Domain: Build · Pull requests · Findings · Roll-up"]
  inbound["Inbound adapters: GitHub · CircleCI · SonarCloud"]
  ux --> domain --> inbound
```

## An e-reader in my pocket

I wanted a reason to write C++ again, and I wanted a glance that was not the photo frame and not a bright phone. CrossPoint, the firmware on the Xteink X3, is a C++ e-reader. On 9 September 2026 I started a build monitor for that device, and on 10 September it became an overlay on CrossPoint.

[![The Xteink X3 showing the build monitor](/assets/2026-12-03-i-built-a-build-monitor-part-2/xteink-x3.jpg)](/assets/2026-12-03-i-built-a-build-monitor-part-2/xteink-x3.jpg)

The reader asks the website for a small snapshot and draws the list. The lights stay on the Pi. When I am out, the panel is enough to know whether I need to open a laptop.

## A toolbar on my Mac

On 3 September 2026 I added a menu bar plugin for the machine I use on personal work. [SwiftBar](https://github.com/swiftbar/SwiftBar) polls the public snapshot every half minute. The icon uses the same colours as the LEDs on the frame.

[![The Mac menu bar, with a green check and the repo menu open](/assets/2026-12-03-i-built-a-build-monitor-part-2/menu-bar.png)](/assets/2026-12-03-i-built-a-build-monitor-part-2/menu-bar.png)

Anything that needs me sits at the top of the menu. Each repo opens its workflows. The rest of the time it is a mark in the toolbar, which is as much room as a healthy build should take.

The lights are still what I trust when I am in the room. They are on whether I think to check or not. Everything since the frame exists because I kept leaving that room.

I leave the page closed. A failed build reaches me before I sit back down.
