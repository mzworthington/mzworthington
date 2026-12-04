---
layout: post
title: "Why Most Internal Developer Platforms Stall"
description: "Why internal developer portals stall after the launch demo, and how to run a Backstage IDP as a living internal product."
date: 2026-10-11 09:00:00 +0000
category: guides
tags:
    - Platform Engineering
    - Developer Experience
    - Backstage
    - FinOps
    - Observability
image: /assets/2026-10-11-why-most-internal-developer-platforms-stall/idp-product-loop.svg
tech:
    - Backstage
    - IDP
    - FinOps
    - Observability
mermaid: true
---

Almost every Internal Developer Platform (IDP) starts with high energy and a compelling launch demo. A platform team stands up a portal, connects a handful of out-of-the-box plugins, asks engineering squads to invent catalog metadata from a blank page with no help, and announces a new "single pane of glass" for the organisation.

Twelve months later, the picture usually looks very different. Half the services in the catalog have outdated owners. The service pages are cluttered with generic widgets nobody clicks. When an incident hits at 2 AM, on-call engineers bypass the portal entirely and ask in a chat channel who owns a failing downstream dependency.

Most IDPs stall after the launch demo for a simple reason: organisations treat them as **one-off infrastructure projects** rather than **living internal products**. They invest heavily in initial setup, assume adoption will follow automatically, and fail to instrument how people actually use the platform once the announcement fades.

We did not set out to run a discovery *for* an IDP. We ran a structured discovery across technology and engineering practice - architecture, infrastructure, squad health and how work actually moved from idea to production. Only after that analysis did a pattern hold: an IDP with a specific set of capabilities was the cleanest answer to many of the pain points and opportunities we had found. We then built and scaled that platform on Backstage as a living product: personas once, then a continuous loop of hypothesis, MVP, measure and learn, and iterate or sunset, fed by smaller signals rather than replaying estate-wide discovery.

<!--more-->

---

## Discover Across Tech First; Let the IDP Emerge

One of the quickest ways to build the wrong platform is deciding to deploy a developer portal first and then searching for problems to justify it. That is an IDP use-case hunt dressed as discovery.

We did the reverse. The brief was not "choose or build an IDP". It was to understand where friction and opportunity lived across our technology estate and engineering practices. Before evaluating a single portal framework or vendor, we ran that discovery through four lenses:

1. **Technical architecture reviews:** Examining service boundaries, deployment pipelines, local development setup and how teams discovered and consumed internal APIs.
2. **Infrastructure audits:** Mapping cloud estates, account structures, networking layers and third-party vendor sprawl across environments.
3. **Soft measures and team health checks:** Running structured squad health-check workshops to baseline sentiment around speed, support, tooling, mission clarity and codebase health.
4. **Cross-discipline interviews:** Speaking directly with software engineers, QA specialists, product managers, operations and customer service staff, business stakeholders who only knew systems by capability name, and engineering leaders to hear how work moved from idea to production in practice.

```mermaid
flowchart LR
    subgraph Discovery [Tech & Engineering Discovery]
        TR[Technical Reviews]
        IA[Infrastructure Audit]
        SHC[Squad Health Checks]
        INT[Cross-Discipline Interviews]
    end

    TR & IA & SHC & INT --> Gaps[Pain Points & Opportunities]

    Gaps --> Missing[Missing Capabilities: Ownership, Cost, Goals & Orphans]
    Gaps --> MissedMark[Capabilities Missing the Mark: Noisy Tools & Manual Wikis]

    Missing & MissedMark --> Fit[IDP Emerges as the Fit]
    Fit --> Caps[Required Capabilities Named]
    Caps --> Decision[Build vs. Buy on That Basis]
```

Looking across those four inputs surfaced two very different categories of problems:

* **Missing capabilities:** Fundamental questions nobody could answer reliably without tribal knowledge. Which team owns this service when you only know it by a business capability or system nickname? What calls it in production? Where is the runbook? How much does this domain cost to run each month? Which cloud resources have no clear owner? Which capabilities are duplicated across the estate, and which services no longer contribute to any active goal?
* **Capabilities that missed the mark:** Tools and processes that existed on paper but failed in daily workflows, such as static architecture diagrams in wikis, manual onboarding checklists and fragmented dashboards that forced engineers to context-switch across a dozen tabs to diagnose a release issue.

We did not start with a portal shortlist and reverse-engineer a problem statement. The gap analysis came first. Only then was it clear that an **IDP with a named set of capabilities** - ownership and runbooks next to the entity, live dependency and blast-radius maps, FinOps attribution, goal links, golden paths and estate footprint signals - was the solution that addressed many of those pain points and opportunities in one correlation layer, rather than another spreadsheet, wiki or vendor console.

---

## Managed Services vs. Self-Hosted Backstage

Once we understood the capabilities we needed, we explored the market properly. We evaluated managed IDP offerings and invited multiple vendors in to demonstrate how their platforms handled real-world enterprise estates.

The demos were polished, yet a clear constraint emerged during technical deep dives. Our environment was genuinely complex: multiple cloud providers, legacy and modern runtime stacks, strict compliance boundaries and dozens of third-party vendors spanning CI/CD, observability, feature flagging, security scanning and incident management.

Every managed service we looked at covered the common path well, then hit sharp extension boundaries on the estate-specific remainder. Bridging our infrastructure, vendor integrations and internal workflows would require a substantial amount of custom plugin development regardless of which platform we picked.

Paying high SaaS licensing fees only to spend months working around vendor SDK constraints made little sense. Instead, we chose to self-host **Backstage** as an extensible foundation, giving us full control over the data model, custom ingestion pipelines and frontend user experience.

---

## Designing for Real Personas, Not "the Developer"

Internal portals often fail because they treat "the developer" as a single uniform user. Different roles arrive with different questions.

From our discovery interviews, we anchored design around **five personas**:

1. **Operations and customer service:** Who owns this service, where is the runbook, what is the escalation path and which IRM playbook applies? Runbooks, docs and incident context next to the entity make the portal useful outside engineering.
2. **Engineers:** Golden paths, tech docs aligned to the products and repos they join, live health, dependency maps, plus DORA, code health, build status, PR build-up and the cloud bill for infrastructure their team runs.
3. **QA:** Environment topology, deployment versions, coverage and contract dependencies before sign-off, with the same build and delivery signals engineers use to judge whether a change is safe to promote.
4. **Business and product:** Business arrives with a system nickname or capability name and needs an owner without chat archaeology. Product needs domain-to-system maps and where capacity sits. Both need to see whether a capability still contributes to a funded goal rather than sitting as unowned inventory. We modelled goal contribution as catalog links from systems and domains to the organisation's stated goals, plus scorecards that flagged entities with spend or runtime traffic but no active goal link.
5. **Tech leadership:** Estate risk, DORA trends, delivery health, FinOps attribution and the leverage to shrink footprint: orphans, duplicates and cloud resources with no accountable owner.

Designing for those personas stopped us from turning Backstage into an engineer-only tool. Onboarding to a new team also got easier: tech docs sat next to the products and repositories people were joining, so ownership, runbooks and delivery signals were discoverable from day one rather than passed on verbally.

---

## Solving the Cold-Start Problem: Automated Ingestion and Golden Paths

The fastest way to kill an IDP early is to launch an empty catalog and ask fifty teams to invent YAML from scratch with no help. Engineers already have enough administrative work; if the only path to an accurate entry is hand-editing opaque metadata with no baseline and no UI, the catalog will rot before quarter-end.

We focused on getting up and running quickly while still leaving teams owning the entity definition they live with day to day:

### 1. Automated Catalog Wiring

We built custom ingestion plugins and entity providers that pulled from source control, cloud accounts and deployment pipelines so repositories, infrastructure resources and baseline ownership signals appeared in the Software Catalog without waiting for every squad to invent an entry from a blank page.

Automation was the cold-start, not a replacement for team ownership. Teams still **wrote and maintained their own `catalog-info.yaml`** in the repository. That file was the contract they owned: owners, links, docs, lifecycle and the fields that only the team could keep honest. Owning the file made ownership of the catalog entry feel real, and made people more compelled to keep it up to date than a purely generated record they never touched.

When team YAML and automated enrichment disagreed, the merge rule was explicit: the team's `catalog-info.yaml` won for owners, docs, links and lifecycle; providers won for discovered resources, FQDN edges and cloud hierarchy facts the team should not have to maintain by hand.

Scaffolders made that ownership practical. Instead of editing raw YAML as the first experience, a friendly UI walked teams through entity creation and wrote a correct `catalog-info.yaml` into the repo. After that, the team maintained the file in source control like any other artefact, with automation continuing to enrich the graph around it.

### 2. Golden Paths via Backstage Scaffolders
Beyond writing the initial catalog file, we used **Backstage Scaffolders** as the guided path for new services, libraries and infrastructure components: repository creation, CI/CD, observability hooks, security defaults and catalog registration in one flow. Kick-off moved from multi-day boilerplate copy-paste to a short guided run.

Scaffolders also covered **vendor and tooling onboarding**. Instead of chasing tickets across half a dozen admin consoles, a user could request access to approved tooling through a template that drove the right RBAC grants and approval steps in the systems that already owned identity and entitlements. The portal orchestrated the request; roles, approvals and audit trails still lived with the vendor or identity provider. Getting onto the observability stack or granting a team deploy rights became a guided path rather than tribal knowledge.

Scaffolders **orchestrated** templates that already lived in source control. They did not become a second source of truth for application code, infrastructure or access policy.

### 3. Bridging a Multi-Vendor Estate
Because our stack spanned so many third-party tools, we built and configured targeted plugins to pull key signals into one place. Rather than forcing engineers to remember which monitoring, security or deployment tool applied to a legacy system versus a new microservice, the service page surfaced the relevant context directly. Combined with scaffolder-driven onboarding, teams could both discover the right tool and gain access to it without leaving the platform workflow.

---

## Orchestrate the Estate; Do Not Own It

A durable IDP is a correlation and workflow layer, not a new system of record. Scaffolders pointed at templates in source control; IaC stayed in the repos and pipelines that already owned it; RBAC grants and approvals stayed with identity and vendor tooling; live signals for builds, health, incidents, spend and docs stayed in the systems that produced them.

The operational test was rebuildability. If the IDP database were wiped tomorrow, we would be back at the same level of value once our processors and providers ran again, excluding a few audit logs that lived only in the portal. Catalog entities, relationships and scorecards would rehydrate from source control, cloud accounts, pipelines and vendor APIs.

That boundary also failed in instructive ways. When a FinOps feed lagged or cloud tags were missing, team cost views went blank and trust dipped until we treated stale attribution as a platform incident with the same SLO urgency as a broken scaffolder. Portals that quietly become the only place a critical fact exists create a new tribal knowledge problem. Ours was designed so the graph could be reconstructed from the estate itself.

---

## Running the IDP Like a Real Product (And Sunsetting What Fails)

The shift that kept the platform useful after launch was operating the IDP team like a **product engineering team**, not a back-office tooling group.

![Tech discovery once leads to an IDP as the fit, then a continuous cycle of hypothesis, MVP, measure and learn, and iterate or sunset, fed by asking users, discussions and RUM](/assets/2026-10-11-why-most-internal-developer-platforms-stall/idp-product-loop.svg)

The estate-wide tech discovery did not need to run again. What had to stay continuous was a smaller loop on the platform we had decided to build: form a hypothesis, ship an MVP, measure and learn, then iterate or sunset. That loop was fed by ongoing signals such as asking users directly, opening discussion threads and reviewing RUM and session analytics, not by another estate-wide discovery programme.

We managed the platform with an explicit product roadmap, iterative delivery cycles and hypothesis-driven experiments. Equally important, we held the portal to the same operational bar as customer-facing software: full monitoring, alerting, SLOs and Incident Response Management (IRM). If an internal developer platform is slow, broken or showing stale data, people lose trust immediately and rarely come back.

### Feedback Channels That Matched How Teams Already Worked

Behavioural telemetry told us what people did. We still needed them to tell us what hurt.

We gathered open-ended product feedback through **discussion threads** on the same source-control host teams already used, where engineers, QA, operations and business stakeholders could propose ideas, share workflow friction and debate prioritisation in public. Pain points and defects went into the shared **issue tracker**, so bugs, stale metadata and broken integrations were tracked with the same rigour as any other product backlog. That split kept exploratory conversation separate from actionable work, and it kept the IDP team's intake inside tools the organisation already used rather than a private form nobody checked.

### Measuring Real Behaviour with Session Analytics

Most platform teams measure success using vanity metrics such as total registered entities or total plugin count. Those numbers tell you nothing about whether people actually find the portal useful.

We instrumented our Backstage frontend with **session and product analytics** to observe real usage patterns: which pages people visited, where they clicked, what they searched for, where they hit dead ends and which widgets sat completely ignored below the fold.

### Ruthless Sunsetting: What We Retired

Having real behavioural telemetry gave us the confidence to delete features that were not earning their keep, even if they were popular out-of-the-box plugins:

* **Retiring the work-tracker integration:** On paper, showing sprint tickets inside a service page sounds useful. In practice, usage telemetry showed very little real interaction, and the pages became noisy with stale issue lists. Engineers already lived inside their work tracker for sprint work; duplicating that view inside Backstage added noise without solving a real problem, so we turned it off.
* **Retiring the feature-flag plugin:** Similarly, telemetry showed minimal engagement with the embedded feature-flag widget. Teams preferred managing flag rollouts in their feature-flag console, where they had full targeting controls and audit logs. Removing the plugin simplified the UI and reduced maintenance overhead.

### Doubling Down on High-Signal Customisation

Every plugin we retired freed capacity to build where telemetry and interviews showed demand:

* **Custom observability and delivery plugins:** Instead of generic iframe embeds, we built plugins for the operational metrics, error budgets, DORA signals, code health, build status and PR build-up views that engineers, QA, operations and tech leadership used in triage and delivery reviews.
* **Custom frontend graph components:** The default Backstage dependency graph quickly becomes unreadable on a large, interconnected estate. We built richer interactive maps so users could filter by domain, trace blast radius and inspect system health visually.

---

## High-Leverage Automations That Made the Graph Useful Day to Day

Once we stripped away noisy widgets, adoption turned on **automations** that answered questions no spreadsheet, wiki or standalone vendor dashboard could answer cleanly.

### 1. Automated Relationship Detection Using FQDN
Manual `dependsOn` annotations in YAML files are almost always incomplete. Engineers forget to update them when they add a new downstream HTTP client, queue consumer or database connection, leaving blind spots during incidents and migrations.

We built the **service map** from two complementary feeds: signals from our observability tools where they were available, and custom **FQDN plugins** that scanned service configurations, ingress rules, DNS records and runtime routing metadata. Together they resolved which services communicated with which endpoints and generated verified dependency edges in the catalog graph. Teams could see undocumented runtime dependencies before an outage revealed them.

That dual path mattered for **legacy products and tools** that could not adopt, or actively broke on, the recommended observability platform. They still appeared on an up-to-date service map through FQDN resolution and estate metadata, so ownership, blast radius and dependency views did not stop at the modern stack's boundary.

The same FQDN spine also gave us a path from the **public URL inward**. Starting at front-door DNS tooling for a hostname, we could walk from the public name through DNS records, edge routing and ingress down to the owning service and the cloud resources behind it. Paste a public URL, land on the catalog entity for that host, and expand the full resource graph: edge, service, dependencies, ownership and infrastructure. That made incident triage and "what sits behind this customer-facing name?" questions answerable from one lookup instead of a scavenger hunt across DNS consoles, cloud accounts and wiki pages.

```mermaid
flowchart LR
    URL[Public URL / Hostname] --> DNS[Front-Door DNS]
    DNS --> Edge[Edge, Ingress & Routing]
    Edge --> Svc[Owning Service]
    Obs[Observability Signals] --> Map[Service Map]
    Svc --> Map
    Map --> Graph[Dependencies, Ownership & Cloud Resources]
```

### 2. Mimicking Cloud Hierarchies in Resource Flows

Enterprise cloud estates rarely map cleanly to flat lists of components. Teams work across multiple cloud accounts, projects, environments and resource groupings, each carrying distinct access, networking and compliance boundaries.

We modelled our Backstage resource flows to **mimic the organisation's real cloud hierarchies**. Grouping cloud resources under their actual organisational accounts, projects and environments meant engineers and infrastructure teams could trace a service down to the hierarchy hosting it. That same graph made cloud ownership concrete: every resource sat under a team, not in a shared pool nobody felt responsible for.

### 3. Estate-Wide FinOps and Footprint Reduction

Cloud and third-party vendor spend is hard to connect back to engineering ownership when billing exports are full of untagged resources and shared infrastructure. Without that link, teams cannot be responsible for the cost of their infrastructure, and leadership cannot tell which capabilities still earn their keep against organisational goals.

We integrated **FinOps tooling and billing data** into the Backstage model, attributing cloud and vendor spend to **systems, domains and teams**. Cost sat next to ownership, dependency maps and goal links, so a team could see the bill for what they ran rather than an opaque shared cloud line item. Engineering leads and product owners could spot runaway non-production spend, weigh architectural trade-offs with cost context and hold teams accountable for the infrastructure they owned.

Estate-wide visibility made a second job decidable: **shrinking the tech footprint**. With ownership, relationships, spend and goal links on one map, we could find orphaned services with no traffic and no owner, duplicate capabilities solving the same problem in several places and cloud resources with no active goal link. The platform team published a weekly footprint backlog from those scorecards; the owning team ran the decommission. Done meant the cloud resource was gone, the catalog entity was marked retired or removed and the attributed spend line dropped on the next FinOps ingest.

```mermaid
flowchart TD
    subgraph Sources [Live Estate Signals]
        Cloud[Cloud Accounts, Projects & Environments]
        Billing[FinOps Billing Feeds]
        Goals[Stated Organisational Goals]
        Map[Service Map & Ownership]
    end

    subgraph Engine [Backstage Correlation]
        Hier[Team Ownership Mapper]
        Cost[Cost Attributor]
        Align[Goal Link & Scorecard Evaluator]
    end

    Cloud --> Hier
    Billing --> Cost
    Goals --> Align
    Map --> Hier
    Map --> Align

    Hier & Cost & Align --> Catalog[(Catalog Graph)]
    Catalog --> Spend[Team Cost Views]
    Catalog --> Footprint[Orphans, Duplicates & Decommission Backlog]
```

---

## Adoption Is a Long Journey

Even with automated ingestion, golden-path scaffolders and live FQDN and FinOps graphs, **adoption did not happen overnight**.

Rolling out an IDP across a large organisation is a long, iterative journey. Habits built over years do not change because a new URL goes live. Sustaining momentum required continuous product work:

* **Office hours and ownership SLAs:** Weekly drop-ins with squads, plus a rule that catalog ownership disputes older than a sprint became platform issues, not chat folklore.
* **Golden-path gates:** New services created outside the scaffolder still had to pass catalog registration and baseline scorecards before production access, which pulled stragglers onto the graph.
* **Feedback in the open:** Ideas through discussion threads; bugs and pain points in the shared issue tracker; plugin requests rejected unless they served a validated persona need, including operations, customer service and the business.

---

## Run Your IDP Like a Product, Not a Project

Internal Developer Platforms do not stall because Backstage or any other framework lacks features. They stall because organisations start with a portal decision and stop doing product discovery the day it launches.

Start with the estate, not the portal shortlist. When the capabilities the organisation actually needs are named first, an IDP can earn its place as the correlation layer. The rebuildability test is the trust test: if the catalog can rehydrate from the estate, the portal is orchestrating rather than hoarding tribal knowledge. The payoff is when FinOps attribution, goal-linked scorecards and decommission backlogs make the map how the organisation decides what to keep running, not only where people look things up.

Treat that platform as a living product with telemetry, operational rigour and a willingness to prune, and the map becomes something the whole organisation relies on rather than a URL people visit out of obligation.
