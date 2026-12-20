---
layout: post
title: "Architecture Worth Failing a Build For"
description: "A fitness function is a decision made once and checked on every change. The first rules worth writing inside a codebase, and why those checks matter more now that agents write so much of the code."
date: 2027-01-03 09:00:00 +0000
category: leadership
tags:
  - Leadership
  - Architecture
  - Fitness Functions
  - AI Engineering
image: /assets/2027-01-03-architecture-you-can-fail-a-build-on/cover.jpeg
image_alt: "A single modular building with a closed navy bar across the door and a terracotta block stopped at the entrance"
mermaid: true
---

A wiki page that says "billing must never import the legacy client" does not survive a Friday hotfix. A month later the import is there, the tests are green and nobody can say when the boundary moved.

Last time I argued that [when code is cheap, judgement has to move from individual changes to the controls every change passes through](/blog/leadership/leading-engineering-when-code-is-cheap). One of those controls was a short list: dependency rules, visibility constraints, contract tests, CODEOWNERS. Teams stall on that list. They agree it is a good idea, add one rule, hit a wall of false positives and quietly switch it off.

This is the first of four leadership pieces. This week is the idea and the first rules inside a codebase. [Next week](/blog/leadership/fitness-functions-at-the-seams) is the seam between services. After that: [how to roll the rules out](/blog/leadership/rolling-out-fitness-functions) without stopping production, then [how to keep them honest](/blog/leadership/keeping-fitness-functions-honest) as the system changes. The commands, config and tool flags live in a companion how-to: [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools).

A fitness function is a decision made once and enforced every time. The phrase comes from [*Building Evolutionary Architectures*](https://oreilly.com/library/view/building-evolutionary-architectures/9781492097532/ch02.html) by Neal Ford, Rebecca Parsons, Patrick Kua and Pramod Sadalage, which defines it as any mechanism that gives an objective integrity assessment of an architectural characteristic. The authors are strict about the word *objective*: if two people can disagree about the result, it is a conversation, not a fitness function. "Be maintainable" is not one. "No cycles between modules" is. ([Thoughtworks Radar entry](https://thoughtworks.com/radar/techniques/architectural-fitness-function)) The idea is older than the book. Anyone who has written a boundary on a wiki and watched it be ignored has wanted one.

One principle runs through the series: **the architecture has to be right for the use case, not a blanket rule set copied from the last system.** Fitness functions make each service's chosen architecture explicit and keep it that way. Be flexible about the shape and explicit about the reasons.

The title of this piece is a destination. A rule earns the right to fail a build only after you have measured it. A new check must never stop a change that was safe yesterday. Measure first. The ratchet comes later.

<!--more-->

## Why this matters more now

A human developer carries unwritten rules in their head. They know the billing module is off limits, that nobody calls the legacy client directly and that the shared package is a swamp. An agent knows none of this unless you tell it, and even then it optimises for what it can see: green tests and a plausible diff.

The failure mode is quiet. Each change looks reasonable. The import graph underneath slowly becomes a bowl of spaghetti, and review misses it because no single diff shows it. It is the same loop as before: more output, more demand on judgement, review skimmed, drift, rework.

Fitness functions apply architectural judgement to every change without a human in the queue. They also help agents directly. A failing rule with a good message is an instruction the agent can act on immediately. "Domain must not depend on infrastructure (ADR-007); depend on the port instead" fixes itself on the second attempt. A comment from a tired reviewer three days later does not.

[DORA's 2025 findings](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), which I cited last time, point the same way. The benefits of AI adoption concentrated in teams with loosely coupled architectures and fast feedback. Fitness functions do not create that loose coupling. They keep a chosen architecture from drifting, and they give the fast feedback those teams already depend on.

They also sit on top of tests, rather than replacing them. Last time I said that if you invest in only one thing, invest in a strong test suite. That still holds. A boundary rule on a weakly tested system freezes structure while behaviour still breaks. Tests tell you the code does what you meant. Fitness functions tell you the code still has the shape you chose.

```mermaid
flowchart TB
  A[Decision, ideally an ADR] --> B[Fitness function in the repo]
  B --> C[CI on every change]
  C --> D[Failure message explains why]
  D --> E[Human or agent fixes or escalates]
  E --> F[Exception recorded with owner and expiry]
  F --> B
```

## What this series actually covers

When people hear "fitness function" they think ArchUnit. That is one corner. The book is wider: mutation testing, performance budgets, error budgets, supply-chain policy. This series stays on the architectural decisions that drift first when agents write the code: module boundaries inside a codebase, contracts between services, and the production checks that only live traffic can judge.

| Question | What protects it |
| --- | --- |
| Do modules depend on each other in the ways we intended? | Static dependency rules |
| Are module boundaries real, not just folders? | Public APIs and structure checks |
| Do services still honour what their consumers rely on? | Consumer-driven contracts |
| Is it still healthy under real traffic? | Continual checks: canaries, objectives, error budgets |
| Who must look when a public surface changes? | CODEOWNERS, which routes review rather than failing a characteristic |

Pick the tools that fit your stack. Prefer the tool that runs where your developers already work, fails with a message people can act on and is cheap enough to run on every change. The technique matters far more than the brand. The how-to companion names the tools and the flags.

Most teams should start with checks that are atomic, triggered on a commit, and static. They are cheap and unambiguous. Holistic and dynamic checks are where the false positives live.

The split I find most useful is between **inside the box** and **between the boxes**. Dependency rules police the inside. Consumer-driven contracts police the seams between services. Neither can see the other's failures, so an estate with only one of them has a blind spot you can drive a release through. The seams are next week's piece.

## The first rules inside a codebase

The rules worth writing first encode decisions that are expensive to reverse and easy to violate by accident. Pick by decision value, not by how easy the rule is to write. The companion shows one way to encode each of these.

### 1. No cycles between modules

**The decision:** modules can be understood, tested and, if needed, extracted independently.

Cycles are the first sign that boundaries are eroding. They are also the easiest rule to agree on, since nobody defends one. This is the rule to switch on first, in report-only mode.

### 2. Dependencies point inward

**The decision:** the domain is the part of the system you most want to keep, so it must not know about the parts you are most likely to replace.

Write the sentence a new starter, or an agent, needs in order to understand why the build just failed. The reason is the whole point of this rule.

### 3. Modules are reached only through their public API

**The decision:** a module owns its internals, so it is free to change them.

This is the rule that makes a modular monolith modular rather than a monolith with nicer folders.

### 4. Third-party SDKs and persistence stay behind adapters

**The decision:** we can swap a vendor, a database or a framework without a rewrite.

Choose the two or three dependencies that would hurt most to replace and confine each to one package. Payment providers, identity providers and LLM clients are the usual candidates. Agents will happily import an SDK directly wherever they happen to be working.

### The controls that sit beside the rules

**CODEOWNERS** is not a fitness function. It does not give an objective pass or fail on an architectural characteristic. It routes a change to the people accountable for a public interface or a shared schema. Last time I listed it with the other controls for that reason. Keep it. A rule can stop a forbidden import. It cannot decide who should look when the public surface itself is changing.

**Hygiene rules** cost almost nothing and catch real incidents: production code must not import from test code or dev dependencies, imports must resolve and deprecated APIs must not be called.

**Contracts** are the fifth decision from the earlier list, and they are next week's subject. A dependency graph stops at the edge of the repository.

## Where to start this week

Pick your single most important boundary and write it down in one sentence. Run the cycle check in report-only mode and publish the baseline. Put that boundary in your agent instructions, along with what a failure message will look like.

Do not switch the rule to a hard failure on day one. Measure first. The ratchet comes later. The [tools companion](/blog/guides/fitness-functions-the-tools) has the commands.

Next week: [the failures that happen between codebases](/blog/leadership/fitness-functions-at-the-seams), where a renamed field or a changed event payload does not show up in any import graph.

## Sources and further reading

- Neal Ford, Rebecca Parsons, Patrick Kua and Pramod Sadalage, *Building Evolutionary Architectures*, 2nd edition: [chapter 2 on fitness functions](https://oreilly.com/library/view/building-evolutionary-architectures/9781492097532/ch02.html)
- Thoughtworks: [Technology Radar entry on architectural fitness functions](https://thoughtworks.com/radar/techniques/architectural-fitness-function)
- InfoQ: [fitness functions in architecture, with ArchUnit examples](https://www.infoq.com/articles/fitness-functions-architecture/)
- DORA: [2025 report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)
- How-to: [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools)
- Previously: [Judgement Was Always the Bottleneck: Leading Engineering When Code Is Cheap](/blog/leadership/leading-engineering-when-code-is-cheap)
- Series: [Part 2, fitness functions at the seams](/blog/leadership/fitness-functions-at-the-seams) · [Part 3, rolling them out](/blog/leadership/rolling-out-fitness-functions) · [Part 4, keeping them honest](/blog/leadership/keeping-fitness-functions-honest)
