---
layout: post
title: "AI Has Exposed the Old Risks"
description: "AI has exposed the weaknesses we already had, in delivery and in the estate. All code is risk. Put judgement in the controls, clean the houses, cut the estate and remove what you no longer need."
date: 2026-12-19 08:00:00 +0000
category: leadership
tags:
  - Leadership
  - AI Engineering
  - Security
  - Technical Debt
image: /assets/2026-12-19-leading-engineering-when-code-is-cheap/cover.jpeg
permalink: /blog/leadership/leading-engineering-when-code-is-cheap/
mermaid: true
---

A pull request waits because nobody has decided whether the change should exist. On the same estate, a deprecated endpoint still answers. A credential sits in a repository history. An internal service can read every table because nobody got round to narrowing it.

Those weaknesses have been sitting in estates for years. Knowing what to build, keeping boundaries clean and deciding whether something actually works were always the hard parts. What protected us was scarcity. A developer could only write so much in a day, which quietly rationed how much everyone else had to understand, question and approve. A forgotten service survived because nobody with the time, the skill and the patience happened to look. A great many organisations got through both on blind luck.

Coding agents removed that ration. They did not create a new constraint on delivery, and they did not open a new class of cyber risk. They exposed the old ones. Judgement is no scarcer than before, but the demand on it has exploded. The same tools have sped up the people who hunt for weaknesses and put that hunt within reach of far more people than before. It is the easiest it has ever been to learn how to attack a system. The systems on the other side carry years of debt that previously went unexploited.

We need to look at our systems through a new lens. All code is risk. Clean the houses. Cut the estate. Remove what you no longer need.

It is tempting to say the bottleneck has moved to code review. I think that is only where it has become visible. A queue of pull requests is a queue of undecided questions: is this the right problem, is this the right design, and what happens if we are wrong? Teams that answer those badly were doing so before agents arrived. They were just doing it slowly enough to absorb the consequences. Buying more review capacity, human or automated, helps only if those questions get answered better and earlier.

<!--more-->

## What the evidence says

Faros AI's [April 2026 telemetry study](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways) of 22,000 developers compared low and high AI adoption within organisations. Task throughput per developer rose 34%, but median time in review rose 441%, bugs per developer rose 54% and incidents per merged PR rose 243%.

Its [September follow-up](https://www.faros.ai/blog/ai-speed-trap-takeaways), which looks at teams deepening their AI use over the previous 12 months, is more mixed. Deployment frequency recovered and the increase in incidents per pull request slowed to 14.5%. But average PR size was up 72%, PRs merged without any review were up 76%, time in QA was up 301% and monthly incidents were up 125%. Each change may be getting safer relative to the first shock, while the system as a whole carries more risk.

This is correlational data from a vendor that sells engineering analytics. Treat the exact figures with care and the direction seriously.

[DORA's 2025 report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report) also found AI adoption associated with higher throughput and lower stability, with the gains concentrated in teams that had loosely coupled architectures and fast feedback.

Do not rely on how fast it feels. In [METR's early-2025 trial](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), experienced developers took 19% longer with AI while believing they had been 20% faster. METR's [2026 update](https://metr.org/blog/2026-02-24-uplift-update/) says developers are likely getting more speed-up now, though selection effects make the new estimate unreliable. The slowdown may be history. The need to measure rather than guess is not.

The same pattern shows up on the other side of the estate. In [its November 2026 note on agentic attacks](https://www.ncsc.gov.uk/blogs/familiar-weaknesses-exploited-faster-defending-against-agentic-cyber-attacks), the UK's National Cyber Security Centre said the weaknesses being exploited were familiar ones. The tools in use were common. What had changed was speed, persistence and cost. An agent can move from discovery to exploitation in minutes. It will try every endpoint, parameter and credential it finds. It reads the error, adjusts and tries again. And it is cheap to run at scale, often on open models or on access bought through an illegal API reseller.

The NCSC's [2026 annual review](https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/ai-impact-cyber-threat) makes the same judgement at a wider scale. AI is almost certain to act as a force multiplier. The greatest impact is acceleration and scale of existing tactics, techniques and procedures. Models can now spot vulnerabilities and misconfigurations that historically stayed undetected. Some findings will never be exploitable. The ones that are exploitable no longer wait for a skilled operator to stumble across them, so the race is to shorten the time between discovery and a patch.

That race was already visible before this autumn. [Mandiant's M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026), drawn from investigations in 2025, estimated the mean time to exploit a vulnerability at minus seven days. Exploitation was routinely happening before a patch existed. Exploits remained the most common initial infection vector for the sixth year running, at 32% of the intrusions Mandiant investigated. Treat that figure as a picture of the cases Mandiant was called to, and treat the direction as the point.

[Verizon's 2026 Data Breach Investigations Report](https://www.verizon.com/business/resources/Teae/reports/2026-dbir-data-breach-investigations-report.pdf) found vulnerability exploitation as the leading breach entry point for the first time in 19 years, at 31%. Only 26% of the vulnerabilities on CISA's Known Exploited Vulnerabilities catalogue were fully remediated, down from 38%, and the median time to full remediation rose from 32 days to 43. [Verizon's announcement](https://www.verizon.com/about/news/breach-industry-wide-dbir-finds) says AI is shrinking the window defenders have, from months to hours. The incidents run from November 2024 to October 2025, so they predate the latest models. The patching numbers describe that period. Attackers have got faster since.

## Why more code can mean less progress

Review is not reading. A reviewer has to work out what a change was meant to do, what it might break and whether it should exist at all. A human author brings context to that conversation. With agent output, I find much of that context has to be rebuilt from the diff.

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

Agents writing our software multiply the amount of code we have to judge. Agents probing our systems multiply the amount of that code an outsider can inspect. Both sides are now faster than the habits we built when writing a change and finding a weakness were slow.

## The skill barrier has dropped

For a long time, cyber operations were limited by two scarce things: working exploits and people skilled enough to use them. Finding a weakness in a large estate took patience, specialist knowledge and a willingness to sit with failure. Most organisations could assume that a forgotten service nobody had found was a service nobody was looking for very hard.

[Anthropic's September 2026 threat report](https://www.anthropic.com/threat-intelligence-report-september-2026) says that gap has collapsed. In the cases it disrupted between December 2025 and August 2026, a hacktivist, financially motivated individuals and a state espionage operator each sustained campaigns that, a year earlier, would have required many skilled operators. The report's own phrase is the useful one: sophisticated attacks no longer require sophisticated attackers. An operating model first seen in a suspected state campaign had spread across every class of actor Anthropic investigated, including people working alone.

This is a vendor report about abuse of one company's models, and the cases it publishes are the notable ones. Hold that caveat and keep the finding. Autonomy compresses the cost of an attack. It lowers the skill and the labour a campaign needs. Several of the more serious compromises Anthropic describes were still directed by a person at every step. What changed is who can attempt the work, and how many attempts they can afford.

The NCSC is more cautious about full autonomy, and that caution belongs in the same picture. Human operators remain essential for directing and validating the work, and the most skilled operators still get the largest gains. Both things can be true. The floor has risen. A person who could previously find a default credential, a committed key or an unprotected API can now be walked through it, and the same attempt can run against hundreds of targets while they sleep. Learning how to attack a system used to take years of craft. The easy half of that craft, probing what is exposed and retrying until something answers, is now a conversation and a loop.

Once a foothold exists, the same reports describe the next step in familiar terms. Credentials are over-privileged. Networks are flat or interconnected. An agent that gets in will explore, because exploring is what it was asked to do and it does not get bored.

## Debt that luck used to hide

The NCSC is specific about what these attacks are finding. The low-hanging fruit is years of technical debt:

- Credentials committed to code repositories.
- Misconfigurations in infrastructure as code.
- Default credentials, or no authentication at all.
- Weaknesses in APIs.

The services that get compromised are sometimes ones the organisation had forgotten: an old website, a piece of legacy equipment, an endpoint nobody can name an owner for. A forgotten key or an unprotected API that might once have gone unnoticed for years can now be found in minutes.

Between 6 and 8 December 2026, [an attacker chained bugs in PostHog](https://posthog.com/blog/posthog-attack-dec-2026): a bug in its MCP server, a deprecated internal endpoint with a SQL injection flaw and a validation weakness that gave elevated access. The attacker viewed the names and email addresses of 321 customers and took 329 AI provider keys that had been stored in plain text. PostHog does not attribute the attack to agent-written code or weak review. The lessons are about reach and leftovers. An internal tool could call systems it did not need. A deprecated endpoint was still part of the attack surface. A compromised service could read every database table. Secrets in traces and query logs had become a secret store.

That is the pattern. The weaknesses were already there. Reading public source, probing continuously and chaining one finding into the next used to require a rare combination of time and skill. PostHog said the attacker read its public code and probed for an extended period, and that most of those probes failed until the chain worked. Persistence used to cost a person their week. Leaving a probe running now costs almost nothing.

```mermaid
flowchart LR
  A[Old weakness] --> B[Luck: nobody looked]
  B --> C[Debt sits unexploited]
  A --> D[Cheap, persistent search]
  D --> E[Found in minutes]
  E --> F[Chained to the next weakness]
```

The left-hand path is the estate we have been running. The right-hand path is the estate an attacker now sees.

## All code is risk

The lens change is simple, and it is uncomfortable. Every line of code, every service, every credential, every permission and every integration is a place something can go wrong. Code that works is still risk. Code that nobody uses is risk without a benefit. A feature you shipped three years ago and have not thought about since is still on the public internet, still in the dependency graph and still answering whoever asks.

So the question for a leadership team changes. A scan and a penetration test still matter. They are snapshots. The question that now decides the risk is how much the estate is carrying that nobody would choose to carry if they had to defend it against something that never gets tired. If a service, an endpoint, a dependency or a credential does not earn its place, it is exposure.

Security teams have said versions of this for years. The cost of ignoring them has changed. A control that depended on attackers being scarce, slow or easily bored has lost the thing that made it work. Blind luck was doing work we had quietly assigned to it.

## Decide where judgement lives

A leader's job is not to find a way to review more. It is to decide where judgement lives.

Much of it has lived in pull requests, applied one diff at a time by whoever had a spare hour. More of it now belongs in the controls every change passes through: the tests, boundary rules, permissions, tier definitions and rollout safeguards. A senior engineer who improves a control makes that judgement once and applies it to every change that follows. Their job shifts from approving most diffs to owning the system that judges them, and to reviewing closely where that system cannot. It starts with [cleaning the estate](#clean-the-houses), so that those controls protect only what you still need.

The catch is that a flawed control repeats its mistake just as faithfully. So controls need named owners, their own review when they change and regular attempts to break them.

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

Added tests stay in lighter review because a passing test can agree with code that is wrong.

Documentation deserves care. A file that steers an agent or an operator changes behaviour, whatever its extension.

Tooling counts as isolated only if it runs in its own environment with no production credentials, no sensitive data and no network route to internal services, and the pipeline enforces all three. **A low-risk tier has to be proved, not declared.**

PostHog shows why "internal" is not enough. The attack above crossed an MCP server, a deprecated endpoint and a flawed access check. "Internal" described where the tool sat, not what it could reach. The lessons that belong in the review tiers are about reach and exposure:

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

To check that it is working, review at least one in ten unreviewed merges after the fact, and track reverts and escaped defects by tier. Be honest about capacity. If most of your changes still land in full review, tiering has not solved your problem.

The pipeline judges risk by which files a change touches. A one-line edit in an ordinary file can still change a result something else depends on, and only a test will catch that. Skip human review only when your checks would catch it. If they would not, you do not have that tier yet.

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

Flow is how long a change waits: time to first review, review queue age and lead time to production. Stability is whether it holds: change-failure rate and recovery time. Count the pull requests merged without review too.

Pair them with revert rate and escaped defects. Targeting review queue age on its own invites rubber-stamping. No metric detects that directly, so watch for proxies: approvals that are implausibly fast for the size of the diff, falling comments per hundred lines, and defects traced to reviewed PRs. Compare against your own baseline, and never turn these into individual scorecards.

## Clean the houses

Cleaning the houses means making the systems you keep harder to abuse. The fundamentals have held. The NCSC's advice against these attacks is the advice it has given for years: know what is exposed, patch what faces the internet, fix identity settings that have drifted, keep secrets out of repositories, give each service only the access it needs and log enough to see what happened.

Do that on the things that remain, and be honest about where the work actually is.

- **Know the perimeter.** Agents start by mapping everything reachable. If you cannot list the internet-facing services and name an owner for each, you cannot defend them.
- **Take what you can off the public internet.** Most internal tools can sit behind identity. Spend the hardening effort on the smaller set that must stay exposed.
- **Cut privilege to the job.** A service that can read every table turns one bug into a breach. Least privilege keeps a foothold from becoming a breach.
- **Treat logs, traces and prompts as places secrets go to hide.** If a key can land in a log, the log is a credential store. Remove secrets before you store the text.
- **Make failure quiet.** An agent reads every error and uses it. Messages shown to the outside world should give as little away as you can manage.
- **Assume the attacker will be persistent and exhaustive.** Rate limits on an IP address do little against something that rotates addresses. Watch behaviour: varied requests, rapid failures and retries that no person would make.

This is the programme most organisations already have on a slide, applied to an estate that is finally being searched properly. New controls on a cluttered estate protect things nobody should be running.

## Cut the estate

Hardening has to start with what you keep. The cheapest risk to remove is the risk you no longer need, so deletion comes before another tool purchase.

Start immediately, with whatever is reachable and privileged:

- Delete unused endpoints, services, admin panels, feature flags, integrations and dependencies.
- Retire the old website, the legacy host and the "temporary" environment that has been temporary for two years.
- Revoke stale credentials, unused tokens and accounts that no longer have a person behind them.
- Remove permissions that were granted for a migration, an incident or a contractor and never taken back.
- Give everything that remains an owner. An asset with no owner is an asset nobody will patch.
- Trace the paths between things: what can call what, using which identity.

That last one matters because no single pull request shows it. Make tracing these paths a regular exercise, not a one-off.

I made this argument for platform work in [Why Most Internal Developer Platforms Stall](/blog/guides/why-most-internal-developer-platforms-stall): once you can see the estate, you can shrink it. Orphaned services, duplicate capabilities and resources with no owner were a cost problem and a reliability problem. They are now a security problem with a shorter fuse. The same map that shows you what you run shows you what an attacker can reach.

This is also how teams earn the focus to write better code: less to understand, less to patch and less for a change to break. Removal has its own risk. Check usage, delete in small steps and keep a way back. Ruthless means you stop treating "we might need it" as a reason to leave an unowned door open. If you might need it, keep it owned, patched, least-privileged and logged. If you cannot do those things, take it off the estate.

Cutting the estate is also how the remaining security work becomes possible. Less to patch. Less to monitor. Fewer paths between systems. Smaller houses are easier to clean, and a smaller attack surface is a control that still works when the attacker is faster than you.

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

Scale this to the cost of being wrong, and to what you would lose. A two-person team building a throwaway prototype needs very little of it. A long-lived system with real users, on the public internet, needs much more.

- **This week:** sort your last 50 or so merged pull requests into the three tiers. Agree a diff-size guideline and an ownership norm, and put both in your agent configuration. List every internet-facing service and name an owner. Delete or disconnect anything exposed that nobody will own. Revoke credentials and tokens that are unused. Search repositories and recent logs for secrets, and rotate anything you find.
- **This month:** move your most important boundary rules into CI, try design notes on significant changes and name an owner for each control. Classify changes into tiers, but keep everything in human review while you check the classification. Take internal tools off the public internet where you can. Cut each remaining service to the permissions it actually uses. Close deprecated endpoints, including the ones nobody has called in months.
- **This quarter:** baseline your flow and stability measures. Release one well-tested category from human review, with progressive rollout if it deploys to production, and check the results as a team before releasing another. Make estate reduction a standing piece of work, with a backlog, an owner and a definition of done: the resource is gone, the credential is revoked and the spend line has dropped. Trace the paths between systems and remove the paths you cannot justify.

Start with your two or three biggest risks. Better AI verification may ease some of this, so revisit each control as the evidence changes. Defensive AI will help teams that already know their estate. A new product will not inventory a forgotten host, revoke a key nobody remembers issuing or decide that a service has no reason to exist. Those are leadership decisions. The attackers have already automated the search. The response that matches them is to have less for them to find.

## Sources and further reading

- Faros AI: [April 2026 telemetry study](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways) and [September follow-up](https://www.faros.ai/blog/ai-speed-trap-takeaways)
- DORA: [2025 report announcement](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)
- METR: [early-2025 trial](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) and [2026 update](https://metr.org/blog/2026-02-24-uplift-update/)
- NCSC: [Familiar weaknesses, exploited faster](https://www.ncsc.gov.uk/blogs/familiar-weaknesses-exploited-faster-defending-against-agentic-cyber-attacks), 24 November 2026
- NCSC: [The impact of AI on cyber threat](https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/ai-impact-cyber-threat), Annual Review 2026
- Mandiant: [M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026)
- Verizon: [2026 Data Breach Investigations Report](https://www.verizon.com/business/resources/Teae/reports/2026-dbir-data-breach-investigations-report.pdf) and [announcement](https://www.verizon.com/about/news/breach-industry-wide-dbir-finds)
- Anthropic: [Detecting and countering misuse of AI, September 2026](https://www.anthropic.com/threat-intelligence-report-september-2026)
- PostHog: [PostHog got attacked](https://posthog.com/blog/posthog-attack-dec-2026), 11 December 2026
- Next door: [Why Most Internal Developer Platforms Stall](/blog/guides/why-most-internal-developer-platforms-stall)
