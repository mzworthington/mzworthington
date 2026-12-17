---
layout: post
title: "Judgement Was Always the Bottleneck: Leading Engineering When Code Is Cheap"
description: "Coding agents removed what rationed demand on engineering judgement. Leaders now have to decide where that judgement lives."
date: 2026-12-19 09:00:00 +0000
category: leadership
tags:
  - Leadership
  - Engineering Management
  - Flow
  - AI Engineering
image: /assets/2026-12-19-leading-engineering-when-code-is-cheap/cover.jpeg
mermaid: true
---
 
Coding agents did not create a new constraint on delivery. They exposed the old one.
 
Knowing what to build, keeping boundaries clean and deciding whether something actually works were always the hard parts. What protected us was the cost of writing code. A developer could only produce so much in a day, which quietly rationed how much everyone else had to understand, question and approve. Agents have removed that ration. Judgement is no scarcer than before, but the demand on it has exploded.
 
It is tempting to say the bottleneck has moved to code review. I think that is only where it has become visible. A queue of pull requests is a queue of undecided questions: is this the right problem, is this the right design, and what happens if we are wrong? Teams that answer those badly were doing so before agents arrived. They were just doing it slowly enough to absorb the consequences. Buying more review capacity, human or automated, helps only if those questions get answered better and earlier.
 
## What the evidence says
 
Faros AI's [April 2026 telemetry study](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways) of 22,000 developers compared low and high AI adoption within organisations. Task throughput per developer rose 34%, but median time in review rose 441%, bugs per developer rose 54% and incidents per merged PR rose 243%.
 
Its [September follow-up](https://www.faros.ai/blog/ai-speed-trap-takeaways), which looks at teams deepening their AI use over the previous 12 months, is more mixed. Deployment frequency recovered and the rise in incidents per PR slowed sharply, to 14.5%. But average PR size was up 72%, PRs merged without any review were up 76%, time in QA was up 301% and monthly incidents were up 125%. Each change may be getting safer relative to the first shock, while the system as a whole carries more risk.
 
This is correlational data from a vendor that sells engineering analytics. Treat the exact numbers with care and the direction seriously.
 
[DORA's 2025 report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) also found AI adoption associated with higher throughput and lower stability, with the gains concentrated in teams that had loosely coupled architectures and fast feedback.
 
Do not rely on how fast it feels. In [METR's early-2025 trial](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), experienced developers took 19% longer with AI while believing they had been 20% faster. METR's [2026 update](https://metr.org/blog/2026-02-24-uplift-update/) says developers are likely getting more speed-up now, though selection effects make the new estimate unreliable. The slowdown may be history. The need to measure rather than guess is not.
 
## Why more code can mean less progress
 
Review is not reading. A reviewer has to work out what a change was meant to do, what it might break and whether it should exist at all. A human author brings context to that conversation. With agent output, I find much of it has to be rebuilt from the diff.
 
When that work piles up, people skim or skip it. Weak review lets architectural drift and defects through, and the rework lands back in the same queue.
 
```mermaid
flowchart LR
  A[More agent output] --> B[More demand on judgement]
  B --> C[Review skimmed or skipped]
  C --> D[Drift and defects]
  D --> E[Rework]
  E --> B
```
 
If leadership still counts PRs merged, this loop looks like success.
 
## Decide where judgement lives
 
A leader's job is not to find a way to review more. It is to decide where judgement lives.
 
Much of it has lived in pull requests, applied one diff at a time by whoever had a spare hour. More of it now belongs in the controls every change passes through: the tests, boundary rules, permissions, tier definitions and rollout safeguards. A senior engineer who improves a control makes that judgement once and applies it to every change that follows. Their job shifts from approving most diffs to owning the system that judges them, and reviewing closely where it cannot. It starts with [cleaning the estate](#clean-the-estate-starting-now), so that those controls protect only what you still need.
 
The catch is that a flawed control repeats its mistake just as faithfully. So controls need named owners, their own review when they change, and regular attempts to break them.
 
## Six shifts
 
### 1. Automate what a machine can judge
 
Human judgement should not be spent on anything a pipeline can check deterministically: formatting, lint, static analysis, security scans, contract tests and coverage. If you can invest in only one thing, invest in a strong test suite.
 
Go further and encode your architecture. _Building Evolutionary Architectures_ calls these checks fitness functions:
 
- Dependency rules that fail the build on a forbidden import (ArchUnit, import-linter, dependency-cruiser).
- Visibility constraints that keep internal packages internal.
- Contract tests, so an agent cannot quietly change an API someone depends on.
- CODEOWNERS on public interfaces and shared schemas, to route changes to the people accountable.
 
Write your conventions where agents can read them, such as an `AGENTS.md` that states the diff-size limit, the boundaries not to cross and the modules worth imitating. Every convention written down once is a review comment you stop repeating.
 
Make sure agents and checks can see everything a change could break. I default to scoping repositories around a product, though polyrepos work well with strong contract tests and cross-repo context.
 
### 2. Review intent before code exists
 
Before a significant change, the human who owns it writes a short note: the problem, the approach, the alternatives rejected, the boundaries in play and what done looks like, ideally as tests. A change is significant if it is hard to reverse, alters a boundary or spans several modules. A colleague challenges the note while changing course is still cheap. PR review then asks a narrower question: does the diff match the agreed intent, and do the checks pass?
 
| Stage | Traditional PR flow | Upstream-intent flow |
| --- | --- | --- |
| Before coding | Intent implicit in the ticket | Short plan, scope and test cases reviewed |
| During build | Agent optimises for green tests | Agent works to an agreed plan and rules |
| In review | Reviewer reverse-engineers intent | Reviewer checks diff against plan and gates |
 
This is not big design up front. Plans can change mid-build, provided the change is visible. Trivial work skips the step.
 
Plan review also costs senior time, and a good plan does not guarantee a good implementation. Trial it and check whether total review effort falls. If it only adds a second queue, shorten the notes or narrow which changes need one.
 
### 3. Shrink the blast radius
 
A 1,200-line agent PR is hard to review and risky to deploy, even with green tests. Make small, reversible slices the norm and put the size limit in the agent's instructions. DORA's [AI Capabilities Model](https://cloud.google.com/blog/products/ai-machine-learning/from-adoption-to-impact-putting-the-dora-ai-capabilities-model-to-work) identifies small batches as a practice that amplifies the benefit of AI.
 
Twenty tiny PRs with no context are no better than one giant one, so link them to a parent plan. Feature flags help ship incomplete work safely, but give each an owner and an expiry date.
 
### 4. Make human review the exception you design for
 
If every change needs a person, review capacity still caps delivery, and under pressure the choice of what to skim gets made by whoever is most tired. Decide it in advance instead.
 
| Tier | What belongs here | What it needs to merge |
| --- | --- | --- |
| No human review | Verified formatting, reproducible generated files, minor edits to human-facing docs, isolated tooling (see below) | All checks pass |
| Lighter review | Added tests, and changes inside modules on an approved list | Checks, agent review and a quick human look at intent and diff |
| Full review | Data migrations, authentication and permissions, service accounts, network rules, dependencies and lockfiles, agent instructions such as `AGENTS.md`, runbooks and specs, MCP servers and other agent-callable tools, money, public contracts, infrastructure | Agent review and approval from an accountable owner, plus a design note if the change is significant |
 
A module joins the approved list when its owner can show that it sits behind tested interfaces, its changes are easy to revert and its failures are visible. The pipeline cannot judge those qualities on each change, but it can check the list. Where categories overlap, the stricter tier wins, so a new dependency inside an approved module still gets full review.
 
The principle: skip human review only when there is no meaningful judgement left to make, or the change cannot reach anything that matters. Formatting counts when the pipeline confirms the syntax tree or build output is identical. Generated files count when the pipeline can reproduce them exactly from an approved source. Doc edits cover typos and copy, not instructions, commands, configuration examples, legal wording or security guidance. Added tests get a person because a passing test can agree with code that is wrong.
 
Documentation deserves care. A file that steers an agent or an operator changes behaviour, whatever its extension.
 
Tooling counts as isolated only if it runs in its own environment with no production credentials, no sensitive data and no network route to internal services, and the pipeline enforces all three. **A low-risk tier has to be proved, not declared.**
 
PostHog shows why "internal" is not enough. In [an attack between 6 and 8 December 2026](https://posthog.com/blog/posthog-attack-dec-2026), a bug in its MCP server let an attacker send requests to internal services, including a deprecated endpoint with a SQL injection flaw. Further weaknesses gave the attacker elevated access. The attacker viewed the names and email addresses of 321 customers, and took 329 AI provider keys that had been stored in plain text in data such as LLM traces and queries. PostHog does not attribute the attack to agent-written code or weak review. The lessons are about reach and exposure:
 
- **Deny internal traffic by default.** PostHog now allows each service, including its MCP server, to connect only to what it needs.
- **Limit what each service can do.** The compromised service could read every database table.
- **Remove what you no longer use.** A deprecated endpoint is still part of your attack surface.
- **Keep secrets out of logs and traces.** Stored in plain text, the logs become a secret store. PostHog says it is now removing keys from AI data before storing it.
- **Make failure visible.** An AI-driven log tool raised the alert, but some services and internal traffic had no logs.
 
Three rules make tiering work:
 
1. **The pipeline assigns the tier, not the author.** It goes by the paths and kinds of change touched. Anyone can move a change up a tier.
2. **Unclassified means full review.** A change earns its way into a lower tier.
3. **The gates protect themselves.** Weakening a test, editing CI or changing the tier rules always gets full review.
 
Tiers should move in both directions. As a starting point, consider moving a category or module down only after at least 30 consecutive merges with no revert or escaped defect, and then only with its owner's approval. A clean run is not proof of safety: 30 clean merges are still consistent with a failure rate of around 10%, so ask for more where the risk is higher. One serious escaped defect moves it back to full review until the gap in the controls is closed. Tune those thresholds to your own volume and risk.
 
To check that it is working, review at least one in ten unreviewed merges after the fact, and track reverts and escaped defects by tier.
 
Be honest about capacity. If most of your changes still land in full review, tiering has not solved your problem. Sort your last 50 merged pull requests into the three tiers before you promise anyone a speed-up.
 
Paths are a crude proxy for risk. A harmless-looking change can alter behaviour something else depends on, and only a test will catch it. A team therefore earns the first tier through the quality of its checks. If your tests are weak, you should not have that tier yet.
 
### 5. Let production judge, within your risk appetite
 
No reviewer can predict everything from a diff. Some judgement belongs after merge, provided a bad change reaches few people and can be withdrawn quickly.
 
- **Canary releases** send a change to a small share of traffic and compare errors, latency and key business measures with the current version.
- **Automatic rollback** withdraws it when those measures cross thresholds agreed in advance.
- **Feature flags and kill switches** separate deploying from releasing, and turn behaviour off without a redeploy.
- **Shadow traffic** runs new code against real requests without serving its responses. Side effects such as writes, emails and payments must be stubbed.
 
How far to lean on these depends on two things. Risk appetite: what harm, to how many people, for how long, is acceptable for this service? A recommendations panel and a payments ledger deserve different answers. And code maturity: can you trust your signals?
 
| If your codebase has | Then |
| --- | --- |
| Weak tests and little observability | Keep human review and build these first |
| Good tests, useful alerts, manual rollback | Canary with a person watching |
| Trusted tests, clear service objectives, rehearsed rollback | Automate promotion and rollback for suitable tiers |
 
Canaries have blind spots. Low-traffic paths may produce too little signal, slow data corruption can surface weeks later, and rolling back code does not recover leaked data or unsend a payment. Where harm cannot be reversed, judge before release.
 
In the first two tiers, anything that deploys to production should roll out progressively with automatic rollback. If you cannot do that for a change, keep it in full review. Use the same safeguards for full-review changes wherever possible, as an addition to approval rather than a replacement.
 
### 6. Measure flow and stability
 
Steer with time to first review, review queue age, lead time to production, change-failure rate and recovery time. Count the PRs merged without review too.
 
Pair speed measures with quality ones such as revert rate and escaped defects. Targeting review queue age on its own invites rubber-stamping. No metric detects that directly, so watch for proxies: approvals that are implausibly fast for the size of the diff, falling comments per hundred lines, and defects traced to reviewed PRs. Compare against your own baseline, and never turn these into individual scorecards.
 
<!-- ADD YOUR EXAMPLE: a boundary rule that caught something, a plan review that changed direction, or a gate that failed. -->
 
## Clean the estate, starting now
 
New controls on a cluttered estate protect things nobody should be running. Unused endpoints, forgotten tools, stale credentials and over-broad permissions were always debt. Agents on both sides, writing our code and probing our systems, make that debt more dangerous.
 
Start immediately, with whatever is reachable and privileged:
 
- Delete unused endpoints, services, tools, feature flags and dependencies.
- Revoke stale credentials and cut permissions back to what each service needs.
- Give everything that remains an owner.
- Trace the paths *between* things: what can call what, using which identity.
 
That last one matters because no single pull request shows it. PostHog's attacker crossed an MCP server, a deprecated endpoint and a flawed access check. Make tracing these paths a regular exercise, not a one-off.
 
This is also how teams earn the focus to write better code: less to understand, less to patch and less for a change to break. Removal carries its own risk, so check usage, delete in small steps and keep a way back.
 
## Keep your judges close to the code
 
A senior engineer who stops reading code will slowly lose the knowledge that made their controls good. Fewer approvals should not mean less contact. Some things worth trying:
 
- Rotate ownership of controls, so understanding does not sit with one person.
- Use the sampled merges as a learning session, not just an audit.
- Have seniors still build and debug in the riskiest parts of the system.
- After an escaped defect, ask which judgement was missing and where it should live.
 
## Three questions teams will ask
 
**Can agents review agents?** Yes, as a first pass. They are useful for bounded questions: does the diff match the plan, are new branches tested, are there obvious bugs? Faros's September data associates heavy use of agentic review with faster first reviews and lower change-failure rates, although unreviewed merges kept rising.
 
The risk is correlated error. A reviewer that shares the author's blind spots can approve the same mistake, and research suggests models can [favour their own output](https://arxiv.org/html/2504.03846v3). The evidence is still mixed, but it is cheap to be careful: use a different model or a separately prompted reviewer, give it the spec as well as the diff, and run deterministic checks first.
 
**Who owns agent-written code?** The person who directed the agent and opened the PR. "The agent wrote it" is not an explanation in a post-incident review.
 
**How do juniors develop judgement?** Deliberately. Have them write the design note before the agent codes, explain the diff in their own words and review small, well-scoped changes.
 
## Where to start
 
Scale this to the cost of being wrong. A two-person team building a throwaway prototype needs very little of it. A long-lived system with real users needs much more.
 
- **This week:** sort your last 50 merged pull requests into the three tiers. Agree a diff-size guideline and an ownership norm, and put both in your agent configuration. Start the estate clean-up with anything exposed, privileged and unused.
- **This month:** move your most important boundary rules into CI, try design notes on significant changes and name an owner for each control. Classify changes into tiers, but keep everything in human review while you check the classification.
- **This quarter:** baseline your flow and stability measures. Release one well-tested category from human review, with progressive rollout if it deploys to production, and check the results as a team before releasing another.
 
Start with your two or three biggest risks. Better AI verification may ease some of this, so revisit each control as the evidence changes.
 
Coding agents have made it cheap to produce an answer. Deciding whether it is the right one is still the job, and it always was.
 