---
layout: post
title: "Goals, Funded Bets, and Team Shape in One Board Pack"
description: "How SteerCo links strategic goals, funded bets, team shape and empirical evidence into one board-pack workspace."
date: 2026-12-05 09:00:00 +0000
category: leadership
tags:
  - Leadership
  - Engineering Management
  - Product Strategy
  - Team Topologies
image: /assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/steering-overview.png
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
4. Given that evidence, what are we choosing to **start, stop, continue or re-scope** today?

I built **SteerCo** ([steerco.mzworthington.co.uk](https://steerco.mzworthington.co.uk)) as a lightweight investment contract: goals, funded bets, team shape, evidence and steering decisions in one workspace you can export as a board pack.

<!--more-->

[![SteerCo steering overview for Northwind Q3: funded bets in a value stack with on-track, at-risk and stop statuses](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/steering-overview.png)](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/steering-overview.png)

---

## Why Existing Tools Create a Steering Blind Spot

When you lead engineering and quality across product and platform domains, the hard problems sit at the boundary between strategy, organisational design and empirical feedback.

Most organisations try to manage that boundary with three classes of tools, none of which fits:

- **Operational systems of record (Jira, Linear, Azure DevOps):** Built for tickets and sprint execution. Used for strategic steering, the signal drowns in subtasks, story-point rollups and status transitions that measure activity rather than outcome progress.
- **Slideware and static wikis (PowerPoint, Confluence):** Someone spends days stitching RAG status tables before a steering committee. When the meeting ends, the deck stops reflecting reality, and the rationale for funding or killing a bet vanishes into notes.
- **AI-generated decks and one-off dashboards:** Generating hundreds of bespoke HTML decks has never been cheaper, and most of them arrive packed with unnecessary interface clutter - dark-mode toggles, throwaway drag-and-drop widgets and animated cards. That creates two steering hazards: **inconsistent reporting** across domains (every team invents its own layout and definition of "on track", so leaders cannot compare bets side by side) and **bikeshedding** (time goes into polishing and debating the deck instead of critiquing the evidence).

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

[![SteerCo workspace home: open folder, create a file, or start from the Northwind sample](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/workspace-home.png)](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/workspace-home.png)

---

## Steering Overview and the Value Stack

**Steering overview** is the meeting view. It shows the period intent, how many bets are on track, at risk or ready to stop, and a **value stack** you can reorder by priority.

The sample period (Northwind Q3) makes the failure modes obvious in one glance: five funded bets, one stop recommendation ready for the board, and a portfolio mix you can defend without opening a spreadsheet. In _Making Work Visible_, Dominica DeGrandis warns that conflicting priorities and hidden unplanned work quietly stall delivery. Dragging a bet up the value stack forces a single rank order instead of treating everything as P1, while funding stance (`explore`, `exploit` or `sustain`) keeps capability and BAU drag visible beside strategic bets.

**Goals** sit underneath that overview: outcome language and **Measures of Success**, with bets linked to the goals they are supposed to move. As Richard Rumelt argues in _Good Strategy Bad Strategy_, real strategy pairs a clear diagnosis with coherent actions rather than a wish list of twenty unranked goals. Following _Working Backwards_'s distinction between controllable **input metrics** and lagging outputs, those measures track leading signals you can actually steer on - surfacing unfunded goals and orphan bets before the meeting starts.

**Product briefs** keep customer problem framing and explicit non-goals attached to the same tree (much like a lightweight PR/FAQ), giving teams outcomes to solve instead of feature-factory roadmaps (_Empowered_) so solution-first work does not float free of the outcome it claims to serve.

---

## How Work Is Organised

Strategy fails when it ignores organisational topology. **How work is organised** maps stream-aligned, platform and enabling teams and how they interact - topology intent for fast flow of value, not an HR reporting chart.

You can filter by domain, scrub an as-of date, and record a planned capacity or interaction change without rewriting today's picture. As Eliyahu Goldratt argued in _The Goal_, speeding up an upstream team does nothing if a shared platform or complicated-subsystem team is the system constraint. When several funded bets lean on the same platform team, SteerCo makes that bottleneck visible before delivery stalls - so leaders can fund extra platform capacity or pause a dependent bet instead of chasing local team velocity.

[![SteerCo organisation view: topology intent, as-of date and planned shape change for capacity](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/organisation.png)](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/organisation.png)

---

## Evidence Beside the Bet

Every funded bet is a hypothesis until measured. **Evidence** keeps what you actually saw - experiment results, leading indicators, telemetry or research - on the goal or bet it validates.

Instead of burying metrics in analytics links nobody opens during a review, the numbers sit with funding status. In the sample, promise hit rate and shared-service wait time sit next to the bets they affect, so a stop recommendation is not a vibe.

[![SteerCo evidence view: measured outcomes attached to goals and bets](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/evidence.png)](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/evidence.png)

---

## Decision Notes: Start, Stop, Continue, Re-scope

Steering meetings only matter if they change allocation. **Decision notes** capture one-page **Start / Continue / Stop / Re-scope** recommendations - lightweight governance, not slide archaeology. Borrowing _The Lean Startup_'s **validated learning** and **pivot-or-persevere** discipline - and Annie Duke's warning in _Thinking in Bets_ against judging decisions only in hindsight - pre-agreed kill criteria and attached evidence counter sunk-cost bias so failing bets actually stop.

Each note links to a bet, records why, and points at what you measured. Six months later a new leader can see why loyalty ledger unification was stopped without relying on hearsay.

[![SteerCo decision note recommending stop for Loyalty ledger unification with rationale and measures](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/decision-notes.png)](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/decision-notes.png)

---

## Export the Board Pack as a Pre-Read

Executives rarely want another dashboard to learn. **Export** lets you pull a board-ready PDF on demand, structured around three questions: how should we invest, how should work be organised, and what should we start, stop or continue.

Borrowing from _Working Backwards_, the pack works best as a **pre-read** rather than a slide presentation. When someone walks the room through a deck, the conversation defaults to whatever is top of people's heads. When everyone pulls the same current pack beforehand - or opens the meeting with ten quiet minutes reading the evidence and one-page decision notes - the room spends its time on considered critique and hard allocation calls.

[![SteerCo export: board pack section picker and live PDF preview for Northwind Q3](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/board-pack-export.png)](/assets/2026-12-05-goals-funded-bets-and-team-shape-in-one-board-pack/board-pack-export.png)

---

## What SteerCo Borrows from EDGE, DDD and Team Topologies

The screens above did not come from inventing a new management vocabulary. SteerCo is built around three existing bodies of work - **EDGE**, **Domain-Driven Design (DDD)** and **Team Topologies** - each answering a different part of the steering problem.

### EDGE: Value-Driven Investment and Periodic Review

EDGE provides the investment spine. SteerCo organises the workspace around EDGE's **Invest / Work / Adapt** loop:

- **Invest (Steering, Goals, Evidence):** Are we funding the right bets for the goals we care about?
- **Work (How work is organised):** Is team shape set up for fast flow of value?
- **Adapt (Decision notes, Export):** What should we start, stop, continue or re-scope - and can we share it?

Underneath that loop sits the **Lean Value Tree**: vision at the top, measurable **Goals** and **Measures of Success** beneath it, and time-boxed **Bets** (plus thin initiatives) funded to move those measures.

Where teams often stop at the tree, SteerCo also bakes in the rest of EDGE's operating model:

- **Product mindset:** Long-lived teams fund continuous value instead of temporary project theatre. **Product briefs** hold lightweight customer-problem framing (problem, customers, non-goals) linked to goals and bets; selecting a goal on **Goals** shows only the briefs tied to that outcome.
- **Measures of Success:** Leading indicators in a customer-value fitness function tied to goals and bets that fund work, rather than lagging vanity dashboards.
- **Tech@Core:** Capability bets carry revitalisation framing and an optional Tech Radar link, treating core systems as business investments rather than a cost centre.
- **Periodic Value Review (PVR):** **Decision notes**, bet review dates and pre-agreed **kill criteria** turn governance into regular, data-informed start / stop / continue / re-scope calls instead of annual stage-gates.
- **Integrated Backlogs:** Funding stance (`explore`, `exploit` or `sustain`), portfolio stack rank and portfolio mix cues cross-prioritise strategic work alongside BAU and capability work - mirroring Mik Kersten's _Project to Product_ by keeping opportunity bets, capability investments and sustain work visible on the same balance sheet without SteerCo owning Jira.

### Domain-Driven Design: Strategic Boundaries and Shared Language

In SteerCo, Eric Evans' Domain-Driven Design is not about software code - it is the strategic bridge between **what the business is trying to change** (goals and bets) and **how teams are shaped** (organisation):

- **Bounded contexts (`domains`):** A domain in SteerCo is a problem-space fence around a slice of the business - its concepts, rules and outcomes. On the **How work is organised** canvas, domains group related streams so leaders can filter the portfolio; they are not management tiers sitting above teams.
- **Ubiquitous language:** Domain, stream, goal, Measure of Success and bet titles all use business words rather than internal org-chart labels like "Digital Squad 4". When finance, product and engineering read the same board pack, they are naming the same slice of customer value.
- **Fracture planes:** When a bounded context grows too heavy for one team, you split it into peer sub-domains - each with its own stream and stream-aligned team - rather than stacking teams under a domain boss.
- **Light context mapping:** Explicit interaction modes between teams show where bounded contexts depend on one another without turning the workspace into a modelling diagram tool.

### Team Topologies: Shaping Flow, Platform Scope and Cognitive Load

If DDD draws the problem-space fences, Team Topologies (including the 2nd edition's shift from "fast flow" to **fast flow of value** across business and technology) shapes how work moves across them:

- **Four team types:** The four fundamental types remain **stream-aligned** (the delivery spine), **platform**, **enabling** and **complicated subsystem**. Stream-aligned teams are the **customers** of platform and enabling teams.
- **Platform groupings and scope:** Rather than treating "platform" as one monolithic team, platforms can be scoped to the whole organisation, a vertical of related streams or a single stream-aligned team - and scaled as multi-team **platform groupings** when load demands it.
- **Three interaction modes:** Relationships between teams are explicit - **X-as-a-Service**, **Collaboration** or **Facilitation** - with interaction spans tracked across the steering period in the **Timeline** view.
- **Three lenses on one slice:** Domain (what), stream (flow) and stream-aligned team (who) point at the same slice of value rather than a reporting chain.
- **Cognitive load as a first-class signal:** Calm mismatch cues surface platform overload, oversized teams (roughly 8 healthy vs ~15 oversized) and shared streams as prompts about flow drag, not HR headcount policing.

Engineering Directors and VPs still own line management, budgets and careers, and that HR structure stays off the canvas. In SteerCo, leaders sit outside the stream: they keep strategy, team shape and evidence aligned, sense cognitive load, spot fracture planes, sponsor platform and enabling teams when shared drag appears, and drive the **Inverse Conway Maneuver** - reshaping teams and interaction modes so the desired architecture can emerge, backed by _Accelerate_'s empirical finding that loosely coupled teams and architectures move faster and more reliably together.

### Plain Language First, Technical Mode When Needed

Default views keep the interface in plain business language ("value review" instead of PVR, "How work is organised" instead of topology specs). As Will Larson notes in _The Engineering Executive's Primer_ and _Staff Engineer_, written strategy works best when it stays legible to executives while giving senior engineers a concrete diagnostic surface. Staff+ engineers can switch on **Technical** mode in the workspace nav to inspect SteerSpec IDs and provenance, topology fitness checks, an EDGE/TT vocabulary bridge and catalog-file import.

---

## Running a Steering Cadence

Keep the cadence monthly or quarterly, not daily:

1. **Set goals and team shape:** Three to five outcome goals with measures, the bets funded against them, and which teams carry each bet.
2. **Update evidence and pull the pre-read:** Bet owners attach current evidence and refresh briefs where customer assumptions shifted, then export the pack so reviewers can read the numbers before the meeting.
3. **Critique and decide:** Walk the value stack from the pre-read. For every bet, record Start, Stop, Continue or Re-scope, and adjust interactions where capacity bottlenecks appear.
4. **Distribute the updated pack:** Export the final record so executives, finance partners and engineering leads share what changed and why.

---

## What Comes Next

With the core investment contract and topology model in place, next work focuses on three concrete improvements grounded in those learnings:

1. **Richer pre-read and board pack exports:** Tailored Markdown and print-ready PDF layouts built for _Working Backwards_-style pre-reads, board papers and concise Slack summaries.
2. **What-if constraint and fractal topology modelling:** Duplicate a snapshot to test stopping a bet, splitting an overloaded domain along a fracture plane, or zooming from a **platform grouping** down to its member teams before committing a change.
3. **Read-only connectors and leading-vs-lagging measure cues:** Pull goals, bets, capacity and evidence from the systems you already run, and distinguish controllable leading input metrics from lagging outputs in **Measures of Success** - cutting copy-paste status decks without making SteerCo another system of record.

---

## Clearer Bets, Fewer Status Decks

Strategy breaks down when goals, team capacity and measured evidence live in separate worlds. Unite them in one investment contract and leaders spend less time assembling status slides and more time deciding where to invest next.

Try the workspace and read the full [product guide](https://steerco.mzworthington.co.uk/docs/product-guide) at [steerco.mzworthington.co.uk](https://steerco.mzworthington.co.uk), or read the source at [github.com/mzworthington/steerco](https://github.com/mzworthington/steerco).

---

## Further Reading

- [EDGE: Value-Driven Digital Transformation](https://www.thoughtworks.com/content/dam/thoughtworks/documents/books/bk_EDGE_en.pdf) - Jim Highsmith, Linda Luu and David Robinson
- [Domain-Driven Design](https://www.domainlanguage.com/ddd/) - Eric Evans
- [Team Topologies (2nd Edition)](https://teamtopologies.com/book) - Matthew Skelton and Manuel Pais
- [Working Backwards](https://www.amazon.co.uk/Working-Backwards-Insights-Stories-Secrets/dp/1529033845) - Colin Bryar and Bill Carr
- [Making Work Visible](https://itrevolution.com/product/making-work-visible/) - Dominica DeGrandis
- [The Goal](https://en.wikipedia.org/wiki/The_Goal_(novel)) - Eliyahu M. Goldratt and Jeff Cox
- [The Lean Startup](https://theleanstartup.com) - Eric Ries
- [An Elegant Puzzle](https://lethain.com/elegant-puzzle/) and [Staff Engineer](https://staffeng.com/book/) - Will Larson
- [Good Strategy Bad Strategy](https://www.penguinrandomhouse.com/books/208668/good-strategy-bad-strategy-by-richard-rumelt/) - Richard Rumelt
- [Project to Product](https://projecttoproduct.org) - Mik Kersten
- [Thinking in Bets](https://www.annieduke.com/thinking-in-bets/) - Annie Duke
- [Accelerate](https://itrevolution.com/product/accelerate) - Nicole Forsgren, Jez Humble and Gene Kim
- [Empowered](https://www.svpg.com/books/empowered-ordinary-people-extraordinary-products/) and [Transformed](https://www.svpg.com/books/transformed-moving-to-the-product-operating-model/) - Marty Cagan
