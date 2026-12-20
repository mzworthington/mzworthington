---
layout: post
title: "Fitness Functions at the Seams"
description: "Static rules cannot see a renamed field or a changed event payload. Consumer-driven contracts, continual checks and a few estate-wide rules are how you protect the boundaries between services."
date: 2027-01-10 09:00:00 +0000
category: leadership
tags:
  - Leadership
  - Architecture
  - Fitness Functions
  - Contract Testing
  - AI Engineering
image: /assets/2027-01-10-fitness-functions-at-the-seams/cover.jpeg
image_alt: "Two modular buildings facing each other across a gap, with a navy beam that stops short of the right-hand building"
---

A provider renames a field on Friday afternoon. The consumer still compiles. On Monday the job that reads that field writes the wrong invoice, and two teams discover the break in production.

[Last week](/blog/leadership/architecture-you-can-fail-a-build-on) I wrote about fitness functions inside a codebase: cycles, layers, public APIs, adapters around vendors. Those rules cannot see this failure. A dependency graph stops at the edge of the repository. The failures that hurt most happen between codebases.

This is part 2 of 4. Inside a service, the check is usually static analysis. Between services, it is a contract. In production, it is a threshold the release has to stay inside. The architecture still has to fit the use case. A public event used by six consumers deserves a different check from an internal admin API used by one team.

The Pact workflow, broker flags and spec-diff commands live in [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools).

<!--more-->

## Between the boxes: consumer-driven contracts

Consumer-driven contract testing is the fitness function for the seam between services.

The consumer records what it actually uses from the provider, as a contract. The provider replays that contract against its real implementation in CI. If a provider change would break a consumer, the provider's build fails before anything ships. The contract is derived from real usage, so there is no shared document to go stale.

End-to-end suites are slow, flaky and fail without telling you whose fault it is. Shared schemas and OpenAPI specs describe what a provider *offers*, not what consumers *depend on*, so you either block harmless changes or miss harmful ones. Contracts check the intersection: what is actually relied on. That is what lets a team delete a field with evidence rather than hope.

### REST and events are the same discipline

The event side is where I would put the emphasis, since it is where teams feel safest and are most exposed. With HTTP, a broken contract is usually a loud 4xx. With events, a changed payload is silent: the consumer deserialises something unexpected, drops the message or, worse, processes it wrongly.

Schema registries protect compatibility rules on the wire. A consumer contract protects *which fields this particular consumer needs*, including semantics a schema cannot express. For events that matter, use both.

### What turns a contract into a control

A contract test on its own is a good habit. It becomes a gate when consumers publish on every build, providers verify against those contracts, and a broker can answer whether this version is safe to deploy beside what is already in the environment.

That last question is only honest if deployments are recorded. A gate that guesses gets bypassed. The full sequence, including pending contracts and the broker commands, is in the [tools companion](/blog/guides/fitness-functions-the-tools). [Part 3](/blog/leadership/rolling-out-fitness-functions) covers when to turn the gate on.

### Specs are a first rung, not the destination

For many integrations, comparing a consumer's expectations with the provider's published spec is the right first slice. It is cheap, it needs little from consumer teams and it gets contracts into the conversation. It is also shallow. It is only as truthful as the spec. It sees structure, not behaviour. Event payloads hide the assumptions a spec diff sees least.

Treat spec comparison as a rung on a ladder. Move the integrations that hurt most onto consumer-written contracts.

| Rung | What it looks like | What it gives you |
| --- | --- | --- |
| 0 | Nothing, or tribal knowledge | Surprise in production |
| 1 | Spec comparison in CI | Cheap detection of obvious breaks |
| 2 | Consumer-written contracts on the integrations that have hurt | Real dependency evidence |
| 3 | Message contracts for events, alongside schema registry rules | Protection where failures are silent |
| 4 | A deploy gate, with deployments recorded | A control, not a test |

### Adoption is the control

Consumer-driven contracts are a socio-technical practice with a technical wrapper. A contract only protects the consumers who publish one. Ten brilliantly engineered contracts covering a third of your integrations give you a false sense of coverage. This is the fitness function that fails most often for organisational reasons, and no tool fixes that.

What has to be true for it to stick:

- **A frictionless path.** The easiest way to build a new consumer or provider must include contracts. That means a template repository or pipeline step with publishing, verification and deployment recording already wired in. If adoption needs a wiki page and a favour, it will not happen.
- **A plan with a first target.** Pick one real pain, such as the integration behind your last incident, and one willing consumer and provider pair. Prove the loop there, then use the story to take it wider. Start report-only.
- **Engineering alignment.** Tech leads on both sides agree the expectation: consumers own their contracts, providers own verification and a broken contract is fixed before the next deploy rather than negotiated. Put it in the definition of done and in your agent instructions.
- **Consumers write them.** If the provider team writes contracts on their consumers' behalf, you have lost the dependency evidence that makes the practice worthwhile.
- **Support while it lands.** Office hours, a champion in each team and a short guide to the three things people get wrong first: over-specified matchers, provider-state sprawl and publishing from feature branches.
- **Visible progress.** Publish adoption, not just failures.

Measure it like any rollout: the share of integrations with a contract, the share of consumers publishing on every build, how stale the latest verification is and how many deploys go through the gate. If those numbers are flat, the problem is the path or the alignment, not the tool.

This links back to the tiering model from [Judgement Was Always the Bottleneck](/blog/leadership/leading-engineering-when-code-is-cheap). Letting internal changes in a well-covered service move to lighter review is only defensible if its public surface is genuinely protected, and that depends on contracts people actually use.

### The traps

- **Over-specified contracts.** Asserting exact values rather than matching on type or format creates brittle checks that fail on irrelevant changes. Match on what the consumer needs, and leave out fields it ignores.
- **Provider-state sprawl.** Hundreds of hand-built states become a maintenance burden. Keep states few and meaningful, and set them up through real code paths where you can.
- **Contracts that mirror the provider's response.** If the consumer team copies the provider's full payload into its contract, you have a schema test with extra steps. Record only what the consumer code reads.
- **Treating it as functional testing.** Contracts verify shape and expected behaviour at the interface, not business correctness. Pair them with provider-side tests for the logic.
- **Consumers you do not know about.** A contract only protects consumers that publish one. Public APIs and external partners need other controls, such as versioning, a deprecation policy and usage telemetry.

### Why this matters for agent-written code

An agent tidying a response model has no way to know who reads the field it just removed. A contract failure tells it immediately, and tells it *which consumer* and *which interaction*. That is a better review comment than most humans would write at five on a Friday.

## Beyond the commit: continual fitness functions

Most of these checks run when someone changes code. Some architectural characteristics cannot be judged at commit time, because they only show up under load, over time or in production. *Building Evolutionary Architectures* calls these continual fitness functions, and they are where canaries, automatic rollback and service objectives become part of the same picture.

A service has an objective for p99 latency and error rate. A progressive delivery tool promotes a canary only while its metrics stay inside those thresholds, and rolls it back when they do not. That is a fitness function. It is objective, it is automated, it protects a stated characteristic and it runs on every release without anyone reviewing a diff. The same family includes performance budgets in CI, error-budget burn alerts that pause releases, cost-per-request limits and data-quality checks on pipeline outputs.

The same rules apply: objective thresholds, an owner, an explanation in the failure message and a rollout plan. Two cautions. They need trustworthy signals, because thresholds on noisy metrics produce rollbacks nobody believes. And they have blind spots: slow data corruption, low-traffic paths and harm that cannot be undone are all invisible to them. Use static rules for what must never ship, and continual checks for what only production can tell you.

## When the estate spans many repositories

Rules inside a repository cannot see across repositories. A dependency rule in one service says nothing about the services that call it, and a team can pass every local check while the estate drifts. I default to scoping repositories around a product, but plenty of estates are polyrepo and work well with strong contract tests. Three things help.

- **Contracts at the seams.** They are the one fitness function designed to run between repositories.
- **Shared rule libraries and templates.** Publish your common rules as a versioned package or a pipeline template, so every repository starts with the same defaults and the same failure messages. Deviations are then local and explicit, with an ADR, rather than a forked copy of the config.
- **Estate-level visibility.** A few checks only make sense across the whole estate: which services depend on which, which dependency versions are in use, which endpoints have no owner. That is metadata work, and it feeds the estate clean-up from the earlier leadership piece.

The harder problem underneath all of this is choosing the seams in the first place. A perfectly enforced boundary in the wrong place will fight the teams that have to live with it. [Part 4](/blog/leadership/keeping-fitness-functions-honest) comes back to that.

## Where to start this week

Pick one painful integration and one willing consumer and provider pair. Run contracts there in report-only mode. If that is too much for a first step, put spec comparison in CI as the cheap first rung, and treat it as a start rather than the destination.

Do not enforce the deploy gate until deployments are recorded. And do not ask every team to adopt contracts in the same week. Prove the loop on the integration that already hurt.

Next week: [how to roll the rules out without stopping production](/blog/leadership/rolling-out-fitness-functions), including the false positives that teach teams to ignore the build.

## Sources and further reading

- Neal Ford, Rebecca Parsons, Patrick Kua and Pramod Sadalage, *Building Evolutionary Architectures*, 2nd edition: [chapter 2 on fitness functions](https://oreilly.com/library/view/building-evolutionary-architectures/9781492097532/ch02.html)
- How-to: [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools)
- Series: [Part 1, the first rules](/blog/leadership/architecture-you-can-fail-a-build-on) · [Part 3, rolling them out](/blog/leadership/rolling-out-fitness-functions) · [Part 4, keeping them honest](/blog/leadership/keeping-fitness-functions-honest)
- Previously: [Judgement Was Always the Bottleneck: Leading Engineering When Code Is Cheap](/blog/leadership/leading-engineering-when-code-is-cheap)
