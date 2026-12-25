---
layout: post
title: "AI Has Exposed the Old Risks"
description: "AI has made old weaknesses cheaper to find and chain. See what you run, understand what is exposed and cut the estate to the smallest set you can defend."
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

Those weaknesses were never safe. Scanners have swept the internet for years, and plenty of organisations were breached through exactly these gaps. For many others, I suspect the protection was the effort of connecting them: reading the error, adapting, finding the next step. That effort is now cheap.

The response is practical. Find what you run, including what you have forgotten. Cut it to the smallest set you are willing to defend. Harden what remains, and watch it.

Faster delivery of code is a separate problem. I wrote about judgement and flow in Judgement Was Always the Bottleneck. This piece is about what an attacker can find.

## What changed

In its November 2026 note on agentic attacks, the UK's National Cyber Security Centre (NCSC) said the weaknesses being exploited were familiar ones and the tools in use were common. What had changed was speed, persistence and cost. An agent can move from discovery to exploitation in minutes. It tries every endpoint, parameter and credential it finds, reads the error, adjusts and tries again. It is cheap to run at scale.

The people who can attempt this have changed too. Anthropic's September 2026 threat report describes a hacktivist, financially motivated individuals and a state espionage operator each sustaining campaigns that, a year earlier, would have needed many skilled operators. In its words, sophisticated attacks no longer require sophisticated attackers. This is a vendor reporting abuse of its own models, and it publishes the notable cases. Several of the most serious compromises were still directed by a person at every step. The NCSC likewise says skilled operators remain essential and still gain the most. Both things can be true: the best have become better, and the floor has risen. Many attackers need to know far less than they did.

Known vulnerabilities tell a related story. Verizon's 2026 Data Breach Investigations Report found exploitation of vulnerabilities was the leading breach entry point for the first time, at 31%. Only 26% of the flaws in CISA's Known Exploited Vulnerabilities catalogue were fully remediated. Mandiant's M-Trends 2026 estimated the mean time to exploit at minus seven days: exploitation routinely came before the patch.

Both reports mostly describe 2025, before the latest models, so they do not show that agents caused this. They show defenders were already behind. They also concern patchable flaws, while much of what follows is secrets, forgotten hosts, identity and configuration. The two meet at exposure. Patching faster cannot save you when exploitation arrives first, and it does nothing for a committed key. Having less exposed helps with both.

## What they find

The NCSC names the low-hanging fruit: credentials committed to repositories, misconfigured infrastructure as code, default or missing authentication and weak APIs. Once inside, an agent finds the familiar next step: over-privileged accounts and flat networks.

Between 6 and 8 December 2026, an attacker chained bugs in PostHog. A bug in its MCP server gave a route to internal services, a deprecated endpoint had a SQL injection flaw and a validation weakness gave elevated access. The attacker took 329 AI provider keys that had been sent to PostHog in plain text, and viewed the names and email addresses of 321 customers.

PostHog's write-up does not say the attacker used an AI agent, so I will not claim it. It says the attacker read its public code and probed over an extended period, and that most probes failed until a chain worked. The other lessons hold whoever was at the keyboard. An internal tool could reach systems it did not need. A deprecated endpoint was still attack surface. A compromised service could read every table. Traces and query logs had become a secret store.

```mermaid
flowchart LR
  A[Old weaknesses] --> B[Effort to connect them]
  B -->|Expensive| C[Many go unchained]
  B -->|Cheap| D[Chained into a breach]
```

## The new surface

The weaknesses are old, but some of the places they live are new. Teams are adding agents, MCP servers, model gateways and AI integrations, often with broad access so that they are useful. PostHog's chain started at one of them. Anthropic's report also describes attackers stealing AI keys and using prompt injection to extract them.

Treat these like any other service. Each one goes in the catalogue with an owner. Each gets the least access that does the job, and an AI key is protected like a production credential. An agent nobody uses is cut like anything else.

## Find it first

You cannot cut what you cannot see. A catalogue built from what people remember will leave out what they have forgotten, so start with discovery. Check DNS records, certificate transparency logs, cloud accounts, billing and source repositories, then scan from outside. Assign owners to what you find.

The picture needs four things:

- A current catalogue: every service, site, API, admin panel, agent and environment, with an owner and a reason to exist.
- Every way in: public hostnames, load balancers, VPNs, partner connections, webhooks and admin ports.
- What faces the public internet, a set small enough that you can name, patch and watch each one.
- What can call what, using which identity. No single repository shows this.

Then keep it current. When an incident starts, a stale owner sends people back to a chat channel to find out who can act. I made a related argument for platform work in Why Most Internal Developer Platforms Stall.

## Cut the estate

Every service, credential, permission and integration is a place something can go wrong. Code that nobody uses is risk without a benefit. The question for a leadership team is how much the estate carries that nobody would choose to carry if they had to defend it against something that never gets tired.

Deletion is often the cheapest control you have. A smaller estate still protects you when the attacker is faster than you: less to patch, less to monitor and fewer paths between systems. Start with whatever is reachable and privileged:

- Delete unused endpoints, services, admin panels, integrations and dependencies.
- Retire the old website, the legacy host and the "temporary" environment that is two years old.
- Revoke stale credentials, unused tokens and accounts with no person behind them.
- Take back permissions granted for a migration, an incident or a contractor.
- Close any way in that you cannot justify.

Removal has its own risk. Check usage, delete in small steps and keep a way back. If you might need something, keep it owned, patched, least-privileged and logged. If you cannot do those things, take it off the estate.

## Harden what remains, and watch it

New controls on a cluttered estate protect things nobody should be running. Once you have cut, apply the fundamentals to what is left:

- Patch what faces the internet and fix identity settings that have drifted.
- Cut each service to the access it needs, so that one bug does not become a breach.
- Keep secrets out of repositories, and strip them from logs, traces and prompts before storing the text.
- Give away as little as you can in error messages shown to the outside world.
- Block traffic between services unless it is needed.

A smaller estate will still be attacked, and sometimes breached. Log enough to reconstruct what happened. Alert on behaviour no person would produce, such as rapid, varied requests and bursts of failures, because an IP rate limit does little against rotating addresses. Decide who responds out of hours, and rehearse revoking credentials and isolating a service. PostHog says an AI-driven log investigation tool alerted it to this attack.

## Where to start

Scale this to what you would lose. A two-person team with a throwaway prototype needs very little of it. A long-lived system with real users needs much more.

- **This week:** search repositories and recent logs for secrets, and rotate anything you find. Take your most privileged internet-facing services, name an owner for each and check what they can reach. Revoke credentials you know are unused.
- **This month:** run discovery and build the catalogue from it, including AI tooling. Close deprecated endpoints and unowned hosts after checking usage. Take internal tools off the public internet where you can. Test that you would notice an intrusion.
- **This quarter:** make estate reduction standing work, with a backlog, an owner and a definition of done: the resource is gone, the credential is revoked and the spend has stopped. Trace the paths between systems and remove those you cannot justify. Treat any gap between the catalogue and what is reachable as a defect.

The attackers have automated much of the search, and a new product will not decide that a service has no reason to exist. That is a leadership decision. Know what you have, and have less for them to find.

## Sources and further reading

- NCSC: Familiar weaknesses, exploited faster, 24 November 2026
- NCSC: The impact of AI on cyber threat, Annual Review 2026
- [Mandiant: M-Trends 2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026)
- Verizon: 2026 Data Breach Investigations Report and announcement
- [Anthropic: Detecting and countering misuse of AI, September 2026](https://www.anthropic.com/threat-intelligence-report-september-2026)
- [PostHog: PostHog got attacked, 11 December 2026](https://posthog.com/blog/posthog-attack-dec-2026)
- Next door: Judgement Was Always the Bottleneck
- Next door: Why Most Internal Developer Platforms Stall
