---
layout: post
title: "AI Has Exposed the Old Risks"
description: "AI has exposed weaknesses that were already in the estate. See what you run, understand what is exposed and cut the estate to the smallest set you can defend."
date: 2026-12-25 09:00:00 +0000
category: leadership
tags:
  - Leadership
  - Security
  - Technical Debt
  - AI Engineering
mermaid: true
---

A deprecated endpoint still answers. A key sits in the history of a repository. An old website is still on the public internet, and nobody can name the person who owns it.

Those weaknesses have been in estates for years. Finding them used to take time, skill and patience. A service nobody had found was often a service nobody was looking for very hard. A great many organisations got through on that scarcity.

Agents changed the search. They did not open a new class of cyber risk. They exposed the old ones. The same tools have sped up the people who hunt for weaknesses and put that hunt within reach of far more people than before. It is the easiest it has ever been to learn how to attack a system. The systems on the other side carry years of debt that previously went unexploited.

The response is practical. See the estate. Understand what is exposed, including every way in. Keep a service catalogue that is current enough to trust. Then cut the estate to the smallest set you are willing to defend.

Faster delivery of code is a separate problem. I wrote about judgement and flow in [Judgement Was Always the Bottleneck](/blog/leadership/leading-engineering-when-code-is-cheap). This piece is about what an attacker can find.

<!--more-->

## What the evidence says

In [its November 2026 note on agentic attacks](https://www.ncsc.gov.uk/blogs/familiar-weaknesses-exploited-faster-defending-against-agentic-cyber-attacks), the UK's National Cyber Security Centre said the weaknesses being exploited were familiar ones. The tools in use were common. What had changed was speed, persistence and cost. An agent can move from discovery to exploitation in minutes. It will try every endpoint, parameter and credential it finds. It reads the error, adjusts and tries again. And it is cheap to run at scale, often on open models or on access bought through an illegal API reseller.

The NCSC's [2026 annual review](https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/ai-impact-cyber-threat) makes the same judgement at a wider scale. AI is almost certain to act as a force multiplier. The greatest impact is acceleration and scale of existing tactics, techniques and procedures. Models can now spot vulnerabilities and misconfigurations that historically stayed undetected. Some findings will never be exploitable. The ones that are exploitable no longer wait for a skilled operator to stumble across them, so the race is to shorten the time between discovery and a patch.

That race was already visible before this autumn. [Mandiant's M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026), drawn from investigations in 2025, estimated the mean time to exploit a vulnerability at minus seven days. Exploitation was routinely happening before a patch existed. Exploits remained the most common initial infection vector for the sixth year running, at 32% of the intrusions Mandiant investigated. Treat that figure as a picture of the cases Mandiant was called to, and treat the direction as the point.

[Verizon's 2026 Data Breach Investigations Report](https://www.verizon.com/business/resources/Teae/reports/2026-dbir-data-breach-investigations-report.pdf) found vulnerability exploitation as the leading breach entry point for the first time in 19 years, at 31%. Only 26% of the vulnerabilities on CISA's Known Exploited Vulnerabilities catalogue were fully remediated, down from 38%, and the median time to full remediation rose from 32 days to 43. [Verizon's announcement](https://www.verizon.com/about/news/breach-industry-wide-dbir-finds) says AI is shrinking the window defenders have, from months to hours. The incidents run from November 2024 to October 2025, so they predate the latest models. The patching numbers describe that period. Attackers have got faster since.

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

Between 6 and 8 December 2026, [an attacker chained bugs in PostHog](https://posthog.com/blog/posthog-attack-dec-2026): a bug in its MCP server, a deprecated internal endpoint with a SQL injection flaw and a validation weakness that gave elevated access. The attacker viewed the names and email addresses of 321 customers and took 329 AI provider keys that had been stored in plain text. PostHog does not attribute the attack to agent-written code. The lessons are about reach and leftovers. An internal tool could call systems it did not need. A deprecated endpoint was still part of the attack surface. A compromised service could read every database table. Secrets in traces and query logs had become a secret store.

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

## See the estate

You cannot cut what you cannot see, and you cannot defend a perimeter you cannot list. The first job is visibility: a current picture of what you run, who owns it and how traffic reaches it.

The NCSC starts its defence questions in the same place. Do you know what is exposed? Agents begin by mapping every device and service that is reachable. If you cannot name the internet-facing systems and the person responsible for each, you are defending a guess.

That picture has four parts.

**A service catalogue that is kept up to date.** Every service, site, API, admin panel, integration and environment needs a name, an owner and a reason to exist. A catalogue whose owners were last checked at launch is a map of the estate you used to have. When an incident starts, the useful question is still who owns the failing thing, and a stale catalogue sends people back to a chat channel to find out.

**Ingress.** Know every way in: public hostnames, load balancers, VPNs, partner connections, webhooks, admin ports and the paths that were opened for a migration and never closed. Ingress is the route from the outside world to a service. If the route is missing from the map, the service is missing from the defence.

**What faces the public internet.** List the hostnames and services that anyone can reach without already being inside. Most internal tools can sit behind identity. The set that must stay public should be small enough that you can name each one, patch it and watch it.

**The paths between things.** What can call what, using which identity. No single repository shows this. PostHog's attacker crossed an internal tool, a deprecated endpoint and a flawed access check. The catalogue has to hold those paths, or the first foothold becomes a tour of the estate.

I made a related argument for platform work in [Why Most Internal Developer Platforms Stall](/blog/guides/why-most-internal-developer-platforms-stall). Half the services in a neglected catalogue have outdated owners. The same map that shows you what you run shows you what an attacker can reach. Orphaned services, duplicate capabilities and resources with no owner were a cost problem and a reliability problem. They are now a security problem with a shorter fuse.

```mermaid
flowchart LR
  A[Current service catalogue] --> B[Ingress and public exposure]
  B --> C[Cut what you do not need]
  C --> D[Smaller estate to defend]
```

Visibility is the start of the work. The catalogue earns its keep when it tells you what to remove.

## Cut the estate

The cheapest risk to remove is the risk you no longer need. Deletion comes before another tool purchase. A smaller estate is a control that still works when the attacker is faster than you: less to patch, less to monitor and fewer paths between systems.

Start with whatever is reachable and privileged:

- Delete unused endpoints, services, admin panels, feature flags, integrations and dependencies.
- Retire the old website, the legacy host and the "temporary" environment that has been temporary for two years.
- Revoke stale credentials, unused tokens and accounts that no longer have a person behind them.
- Remove permissions that were granted for a migration, an incident or a contractor and never taken back.
- Close the ingress you cannot justify. A hostname with no owner is a door with no one behind it.
- Give everything that remains an owner. An asset with no owner is an asset nobody will patch.

Removal has its own risk. Check usage, delete in small steps and keep a way back. Ruthless means you stop treating "we might need it" as a reason to leave an unowned door open. If you might need it, keep it owned, patched, least-privileged and logged. If you cannot do those things, take it off the estate.

This is also how teams earn the focus to write better code: less to understand, less to patch and less for a change to break.

## Clean the houses

Cleaning the houses means making the systems you keep harder to abuse. Do that after you can see them, and after you have removed the ones that should not be running. New controls on a cluttered estate protect things nobody should be running.

The fundamentals have held. The NCSC's advice against these attacks is the advice it has given for years: know what is exposed, patch what faces the internet, fix identity settings that have drifted, keep secrets out of repositories, give each service only the access it needs and log enough to see what happened.

Do that on the things that remain, and be honest about where the work actually is.

- **Take what you can off the public internet.** Spend the hardening effort on the smaller set that must stay exposed.
- **Cut privilege to the job.** A service that can read every table turns one bug into a breach. Least privilege keeps a foothold from becoming a breach.
- **Treat logs, traces and prompts as places secrets go to hide.** If a key can land in a log, the log is a credential store. Remove secrets before you store the text.
- **Make failure quiet.** An agent reads every error and uses it. Messages shown to the outside world should give as little away as you can manage.
- **Assume the attacker will be persistent and exhaustive.** Rate limits on an IP address do little against something that rotates addresses. Watch behaviour: varied requests, rapid failures and retries that no person would make.

This is the programme most organisations already have on a slide, applied to an estate that is finally being searched properly.

## Where to start

Scale this to what you would lose. A two-person team building a throwaway prototype needs very little of it. A long-lived system with real users, on the public internet, needs much more.

- **This week:** list every internet-facing service and name an owner. Start or refresh the service catalogue from that list, including the hosts nobody wanted to claim. Delete or disconnect anything exposed that nobody will own. Revoke credentials and tokens that are unused. Search repositories and recent logs for secrets, and rotate anything you find.
- **This month:** map ingress, including partner connections, webhooks and admin paths. Take internal tools off the public internet where you can. Cut each remaining service to the permissions it actually uses. Close deprecated endpoints, including the ones nobody has called in months. Put the catalogue on a review cadence, so an owner that has moved is corrected before an incident asks.
- **This quarter:** make estate reduction a standing piece of work, with a backlog, an owner and a definition of done: the resource is gone, the credential is revoked and the spend line has dropped. Trace the paths between systems and remove the paths you cannot justify. Reconcile the catalogue against what is actually reachable, and treat a mismatch as a defect.

Start with your two or three biggest exposures. Defensive AI will help teams that already know their estate. A new product will not inventory a forgotten host, revoke a key nobody remembers issuing or decide that a service has no reason to exist. Those are leadership decisions. The attackers have already automated the search. The response that matches them is to know what you have and to have less for them to find.

## Sources and further reading

- NCSC: [Familiar weaknesses, exploited faster](https://www.ncsc.gov.uk/blogs/familiar-weaknesses-exploited-faster-defending-against-agentic-cyber-attacks), 24 November 2026
- NCSC: [The impact of AI on cyber threat](https://www.ncsc.gov.uk/collection/annual-review-2026/understanding-threat/ai-impact-cyber-threat), Annual Review 2026
- Mandiant: [M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026)
- Verizon: [2026 Data Breach Investigations Report](https://www.verizon.com/business/resources/Teae/reports/2026-dbir-data-breach-investigations-report.pdf) and [announcement](https://www.verizon.com/about/news/breach-industry-wide-dbir-finds)
- Anthropic: [Detecting and countering misuse of AI, September 2026](https://www.anthropic.com/threat-intelligence-report-september-2026)
- PostHog: [PostHog got attacked](https://posthog.com/blog/posthog-attack-dec-2026), 11 December 2026
- Next door: [Judgement Was Always the Bottleneck](/blog/leadership/leading-engineering-when-code-is-cheap)
- Next door: [Why Most Internal Developer Platforms Stall](/blog/guides/why-most-internal-developer-platforms-stall)
