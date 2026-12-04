---
layout: post
title: "Goals, Funded Bets, and Team Shape in One Board Pack"
description: "How SteerCo links strategic goals, funded bets, team shape and empirical evidence into one board-pack workspace."
date: 2026-12-06 09:00:00 +0000
category: open-source
tags:
    - Engineering Leadership
    - Product Strategy
    - Team Topologies
    - Governance
image: /assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/steering-overview.png
code: https://github.com/mzworthington/steerco
demo: https://steerco.mzworthington.co.uk
tech:
    - TypeScript
    - React
    - YAML
mermaid: true
---

Walk into almost any quarterly business review or executive steering meeting and you will see the same three artefacts sitting in separate tabs: a slide deck of strategic goals, a sprawling Jira or Linear backlog, and an org chart that barely resembles how software actually ships.

Because those views live in disconnected tools, steering meetings drift into status readouts instead of capital-allocation decisions. Nobody in the room can answer four questions from a single screen:

1. Which strategic goals actually have funded bets behind them, and which ones are wishful thinking?
2. Which teams are carrying those bets, and where are shared platform or dependency bottlenecks slowing them down?
3. What evidence have we gathered since we funded each bet?
4. Given that evidence, what are we choosing to **start, stop, continue, or re-scope** today?

I built **SteerCo** ([steerco.mzworthington.co.uk](https://steerco.mzworthington.co.uk)) as a lightweight investment contract: goals, funded bets, team shape, evidence and steering decisions in one workspace you can export as a board pack.

<!--more-->

[![SteerCo steering overview for Northwind Q3: funded bets in a value stack with on-track, at-risk and stop statuses](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/steering-overview.png)](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/steering-overview.png)

---

## Why Existing Tools Create a Steering Blind Spot

When you lead engineering and quality across product and platform domains, the hard problems sit at the boundary between strategy, organisational design and empirical feedback.

Most organisations try to manage that boundary with two classes of tools, neither of which fits:

* **Operational systems of record (Jira, Linear, Azure DevOps):** Built for tickets and sprint execution. Used for strategic steering, the signal drowns in subtasks, story-point rollups and status transitions that measure activity rather than outcome progress.
* **Slideware and static wikis (PowerPoint, Confluence):** Someone spends days stitching RAG status tables before a steering committee. When the meeting ends, the deck stops reflecting reality, and the rationale for funding or killing a bet vanishes into notes.

```mermaid
flowchart LR
    subgraph Fragmented [Disconnected Steering Tools]
        S1[Strategy Slide Deck]
        S2[Org Chart & Spreadsheets]
        S3[Jira / Linear Ticket Backlog]
        S1 -.->|No capacity link| S2
        S2 -.->|No outcome link| S3
        S3 -.->|No evidence loop| S1
    end

    subgraph Unified [SteerCo Investment Contract]
        V[Goals & Funded Bets] <--> T[How Work Is Organised]
        V <--> B[Briefs & Evidence]
        B --> D[Decision Notes]
        D --> P[Board Pack Export]
    end
```

SteerCo is not another system of record. It does not track tasks, sprints or individual velocity. It connects outcomes, the bets funded to achieve them, the team shape carrying the work, and the evidence required to keep funding them.

Open the workspace, start from the sample, and you are in a steering period with no account required. Everything stays on the device until you choose to connect systems.

[![SteerCo workspace home: open folder, create a file, or start from the Northwind sample](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/workspace-home.png)](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/workspace-home.png)

---

## Steering Overview and the Value Stack

**Steering overview** is the meeting view. It shows the period intent, how many bets are on track, at risk or ready to stop, and a **value stack** you can reorder by priority.

The sample period (Northwind Q3) makes the failure modes obvious in one glance: five funded bets, one stop recommendation ready for the board, and a portfolio mix you can defend without opening a spreadsheet. Drag a bet up the stack and you are saying what matters most this review—not which epic has the most tickets.

**Goals** sit underneath that overview: outcome language and measures of success, with bets linked to the goals they are supposed to move. That structure surfaces unfunded goals and orphan bets before the meeting starts.

Product briefs keep customer problem framing attached to the same tree, so solution-first work does not float free of the outcome it claims to serve.

---

## How Work Is Organised

Strategy fails when it ignores organisational topology. **How work is organised** maps stream-aligned, platform and enabling teams and how they interact—topology intent for fast flow of value, not an HR reporting chart.

You can filter by domain, scrub an as-of date, and record a planned capacity or interaction change without rewriting today's picture. When several funded bets lean on the same platform team, the contention is visible before delivery stalls.

[![SteerCo organisation view: topology intent, as-of date and planned shape change for capacity](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/organisation.png)](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/organisation.png)

---

## Evidence Beside the Bet

Every funded bet is a hypothesis until measured. **Evidence** keeps what you actually saw—experiment results, leading indicators, telemetry or research—on the goal or bet it validates.

Instead of burying metrics in analytics links nobody opens during a review, the numbers sit with funding status. In the sample, promise hit rate and shared-service wait time sit next to the bets they affect, so a stop recommendation is not a vibe.

[![SteerCo evidence view: measured outcomes attached to goals and bets](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/evidence.png)](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/evidence.png)

---

## Decision Notes: Start, Stop, Continue, Re-scope

Steering meetings only matter if they change allocation. **Decision notes** capture one-page **Start / Continue / Stop / Re-scope** recommendations—lightweight governance, not slide archaeology.

Each note links to a bet, records why, and points at what you measured. Six months later a new leader can see why loyalty ledger unification was stopped without relying on hearsay.

[![SteerCo decision note recommending stop for Loyalty ledger unification with rationale and measures](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/decision-notes.png)](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/decision-notes.png)

---

## Export the Board Pack

Executives rarely want another dashboard to learn. **Export** builds a board-ready PDF structured around three questions: how should we invest, how should work be organised, and what should we start, stop or continue.

Pick the sections, download the pack, and everyone reads the same investment contract instead of three conflicting decks.

[![SteerCo export: board pack section picker and live PDF preview for Northwind Q3](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/board-pack-export.png)](/assets/2026-12-06-goals-funded-bets-and-team-shape-in-one-board-pack/board-pack-export.png)

---

## Running a Steering Cadence

Keep the cadence monthly or quarterly, not daily:

1. **Set goals and team shape:** Three to five outcome goals with measures, the bets funded against them, and which teams carry each bet.
2. **Update evidence before the review:** Bet owners attach current evidence and refresh briefs where customer assumptions shifted.
3. **Make explicit decisions:** Walk the value stack. For every bet, record Start, Stop, Continue or Re-scope, and adjust interactions where capacity bottlenecks appear.
4. **Distribute the board pack:** Export so executives, finance partners and engineering leads share one record of what changed and why.

---

## What Comes Next

Future work focuses on five practical improvements for leadership teams:

1. **Richer board pack exports:** Tailored Markdown and print-ready PDF layouts for board papers and Slack updates.
2. **Hosted multi-leader workspaces:** Optional shared workspaces with role-based access when more than one browser needs the same live tree.
3. **What-if capacity and topology modelling:** Duplicate a snapshot to test stopping a bet or shifting platform capacity before committing.
4. **Optional metric references:** Lightweight links from evidence to external dashboards without turning SteerCo into a telemetry warehouse.
5. **Integration into the tools you already use:** Connectors that keep goals, bets, capacity and evidence up to date, so people can pull a current board pack whenever a review or decision needs it—cutting the toil of copy-paste status decks without making SteerCo another system of record.

---

## Clearer Bets, Fewer Status Decks

Strategy breaks down when goals, team capacity and measured evidence live in separate worlds. Unite them in one investment contract and leaders spend less time assembling status slides and more time deciding where to invest next.

Try the workspace and product guide at [steerco.mzworthington.co.uk](https://steerco.mzworthington.co.uk), or read the source at [github.com/mzworthington/steerco](https://github.com/mzworthington/steerco).
