---
layout: post
title: "Keeping Fitness Functions Honest"
description: "Treat deviations as decisions, not ignore entries. Know what a green build still cannot tell you, and what the rules cost."
date: 2027-01-17 07:15:00 +0000
category: leadership
tags:
  - Leadership
  - Architecture
  - Fitness Functions
  - Contract Testing
  - AI Engineering
image: /assets/2027-01-17-keeping-fitness-functions-honest/cover.jpeg
image_alt: "A figure with a magnifying glass inspecting a marked side path off a navy road through modular buildings"
---

A reporting module reads the tables directly. Someone adds an ignore entry so the build goes green. Six months later nobody can say whether that was a design decision or a shortcut that never expired.

This is part 4 of 4. [Part 1](/blog/leadership/architecture-you-can-fail-a-build-on) was the first rules inside a codebase. [Part 2](/blog/leadership/fitness-functions-at-the-seams) was the seam between services. [Part 3](/blog/leadership/rolling-out-fitness-functions) was how to switch those rules on without stopping production, and who owns them. This piece is what to do when the default is wrong for a particular function, and what a green build still cannot tell you.

A default that cannot be left, visibly and with a reason, becomes either a hiding place or a law nobody believes. The sample rules that encode a deviation live in [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools).

<!--more-->

## Defaults, not laws: breaking the rules on purpose

The usual default is right for most of the system. Layering, public APIs and adapters around vendors suit the typical function. Some functions are not typical.

A high-throughput ingestion path may reasonably skip the domain layer because the allocation and indirection cost real money. A reporting module may read tables directly, because forcing every query through aggregates is a good way to build a slow report. A data pipeline, an admin screen or a thin integration shim may not need the ceremony that a pricing engine does. A security-critical module may need rules that are stricter than the default, not looser. If you treat the default as sacred, you get cargo-cult layering in places where it only adds cost, and engineers who learn that the rules are for obeying rather than understanding.

So the question is whether we break the rules visibly, with reasons, or quietly with an ignore list.

### Start from the use case, then derive the rules

The same applies to new work, and it is where blanket rules do the most damage. When a team starts something with a different shape, such as an event-driven service, a data pipeline, a read-heavy reporting product or an LLM-backed component, the lazy move is to copy the existing rule set. The better move is to choose the architecture for the problem first, write down why and then derive the fitness functions that protect *that* architecture.

| If the work is... | The decisions that matter most | Checks worth writing |
| --- | --- | --- |
| A transactional domain service | Domain stays independent of frameworks | Static rules: dependency direction, public API only, adapters around vendors |
| An event-driven service | Events are a published contract, handlers are safe to retry | Contract checks: message contracts and schema compatibility. Static rule: no handler reaching into another module's internals. Idempotency is a property test |
| A read-heavy reporting or query side | Fast, safe reads without loading aggregates | Static rules: read-only access, no writes, no imports from the domain |
| A data pipeline | Stages are independent and replayable | Static rule: no cycles between stages. Contract checks: data contracts. Shared mutable state needs a named check, such as a lint rule or a test, before it can fail a build |
| An LLM-backed component | The model is replaceable and its output is untrusted | Static rules: provider SDK behind one adapter, prompts and tools in reviewed locations. A lint or architecture rule can force model calls through one validating wrapper. That proves the wrapper is used. It does not prove the validation is any good |

None of these tables is the answer for your estate. The point is that the rule set is a consequence of the architecture. If the rule set came first, you will find yourself writing exceptions for every new service, and the exceptions will tell you the truth: the defaults do not fit the work.

Choosing that architecture is the leadership work the earlier pieces assume. Cycles, layers and public APIs only help if the modules themselves match the decisions and the teams. A rule cannot invent a boundary the organisation has not chosen.

### Three different things that look the same in a config file

| What it is | Example | How to handle it |
| --- | --- | --- |
| **An exception**: a temporary violation we intend to fix | A legacy module that still imports the old client | Baseline entry with an owner and an expiry date |
| **A deviation**: a lasting, deliberate departure for a specific function | The reporting module reads tables directly | A deviation ADR, plus a scoped rule that replaces the default for that area |
| **A rule change**: the default itself is wrong | Three teams have deviated in the same way | Update the original ADR and the rule, and retire the deviations |

Mixing these up is how rule sets rot. Treating a deviation as an exception means it never expires and everyone forgets why. Treating an exception as a deviation lets debt pass for design.

### Encode the deviation, do not silence the rule

When a function genuinely needs a different approach, the answer is a new decision, written down, with a rule that matches it.

1. **Write a deviation ADR.** It states the context, the default being departed from (linking the original ADR), the reason, the trade-offs accepted, the scope, an owner and a review date. "Reporting reads the schema directly through read-only views because aggregate loading made the nightly report take hours" is a good start. "Too hard to do it properly" is an exception, and belongs in the baseline.
2. **Scope the default rule so it no longer covers that area.** Narrowly. Name the package or module, not a pattern that will quietly grow.
3. **Add rules for the deviation itself.** This is the step teams skip. If the area is allowed to do something unusual, it should be held to something else instead. The reporting module can read directly, but may not write, may only use read-only views and may not be imported by the domain.
4. **Point both ways.** The ADR names the rules that enforce it, and the rules cite the ADR in their failure message and in their exclusions.

You can enforce traceability itself. A small script in CI can check that every exclusion, ignore entry or baseline line references an ADR number or carries an owner and an expiry. An exclusion that cannot say why it exists fails the build. That one check turns an ignore list from a hiding place into a register.

### Where the same pattern appears

The same discipline applies to SOPs, golden paths and any other default. A paved road is valuable because it makes the common case cheap. An escape hatch is what keeps it honest. Make leaving the road possible and visible: you explain, and the explanation is reviewed by the people who own the default. That review belongs in your full-review tier, with an accountable owner, like any other change to the controls.

### Deviations are data

Treat the list of deviations as a signal about your defaults. The reporting module that reads tables directly is the usual first case. When a second reporting product and a finance extract ask for the same read-only path, that is no longer a deviation. It is a variant: revise the ADR, give the pattern a name and write it up as an approved default. Review the deviation register on a fixed cadence, and ask of each entry whether it should be retired, promoted or left alone.

Ask one more question before agreeing to a deviation: would we make the same call for the next team in the same situation? If yes, you are describing a pattern, so write it as one. If no, make sure the reason is specific to this function rather than an inconvenience.

### What this means for agents

Agents make deviations fragile. An agent that sees a module skipping the domain layer will helpfully "fix" it by moving code back behind the layers, undoing a decision that was made for good reasons. So the deviation has to be visible where the agent looks: in the agent instructions, in the ADR and in the failure message of the rule that scopes it. Equally, when an agent hits a rule it cannot satisfy, the instruction should be to propose a deviation ADR for a human to review, never to add an exclusion itself. With the traceability check above, an unexplained exclusion fails in CI anyway.

### The anti-patterns

- **Ignore lists as a hiding place.** Entries with no ADR, no owner and no date.
- **Permanent "temporary" exceptions.** If it never expires, it was a deviation. Own it.
- **ADRs that are never revisited.** A decision made for a good reason in 2025 may be wrong in 2027. Review dates exist for this.
- **Sacred defaults.** Mandatory layering on a CRUD admin screen teaches people that the rules are bureaucracy.
- **Deviating because it is inconvenient.** Context-specific reasons are legitimate. "Our team does not like it" belongs in a conversation about changing the default.

## What fitness functions cannot do

I would be overselling this if I stopped there.

**They cannot tell you whether the boundary is in the right place.** A perfectly enforced wrong boundary is worse than a blurry right one, because it makes the wrong thing hard to change. The rules encode a decision, and decisions age. Review the rule set when the domain shifts, and be ready to delete rules as readily as you add them.

Part 2 promised a return to that choice. Two services can look independent on the import graph: billing and invoicing, each with its own repository and its own cycle rule. Both write the same `invoice_lines` table. A change to a column in billing breaks invoicing, and neither rule fires. That is the [coupling that is not an import](/blog/leadership/rolling-out-fitness-functions) from part 3. The seam that mattered was the table.

The cleaner fix is to stop sharing the table. Expose the data through a view, an API or an event, and a contract can then cover the seam. If the table has to stay shared, enforce the write path. Grant `INSERT` and `UPDATE` only to the owning service's database role, or add an architecture rule that only that module may touch the entity or repository. Put CODEOWNERS on that table's migrations. Then add a schema-diff test in CI that lists the columns invoicing actually reads, and fail the build when one of those columns changes or disappears. Pact covers HTTP and messages. A table needs that schema check.

**They check structure, not meaning.** Cohesion, naming, whether the domain model reflects the business, whether two services are secretly one: these need people. [Conway's law](https://www.melconway.com/Home/Committees_Paper.html) applies. If the boundary in the code does not match a boundary between teams, the rule will fight the organisation, and the organisation will win.

**They create false confidence if you stop looking.** A green dashboard is a statement about the rules you wrote, not about the architecture. It is the same trap as the flow metrics in [Judgement Was Always the Bottleneck](/blog/leadership/leading-engineering-when-code-is-cheap): a measure that becomes a target stops being a good measure.

**They can ossify.** A mature estate with hundreds of rules is brittle in its own way. Prefer a few rules that protect important decisions over a long list that protects everything.

**They show you what broke, not what the shape looks like.** A failing rule tells you a line was crossed. It does not show where the dependencies actually run, which modules have quietly become hubs, or whether the diagram on the wiki bears any relation to the code. That needs a map. I wrote about putting that map beside the file in [The Map Beside the Code](/blog/open-source/the-map-beside-the-code). The picture and the rules reinforce each other: the rules protect the lines you care about, and the map shows you the ones you forgot to protect.

This is also why keeping your judges close to the code still applies. The people who write good rules are the people who still understand the system. If your senior engineers have stopped reading code, their rules will drift from reality just as the code does.

## The cost, and the case for paying it

Fitness functions are not free, and a piece for leaders should say so. They cost build time, maintenance, false-positive triage, onboarding and some attention from your best engineers. The question is what you get for it.

- **Fewer expensive surprises.** Boundary and contract failures caught on a pull request, not in an incident review or a release rollback.
- **Less repeated review.** Every convention encoded is a review comment nobody writes again, which matters when agent output has multiplied the number of diffs.
- **Safer delegation.** Controls are what let you widen what agents and less experienced engineers can do without widening the risk, and what justifies lighter review tiers.
- **Cheaper change later.** Modules that stay independent can be changed, extracted or replaced without a programme of work.

Do not take my word for it, and do not rely on rule counts. Compare what the rules caught with what actually hurt you: incidents and escaped defects traced to boundary or contract problems, review time spent on structural comments and the lead time for changes that cross modules. If the rules catch things that would never have hurt, they are too broad. If incidents keep arriving from places no rule covers, you are protecting the wrong decisions. Either way, the answer is to change the rules.

## Where to start

Scale this to the cost of being wrong. A throwaway prototype needs almost none of it. A long-lived system with several teams needs more than you probably have.

- **This week:** if the first rule is not on yet, switch on the cycle rule and the hygiene rules with a frozen baseline, so only new violations fail. Start an exception register with expiry dates.
- **This month:** write the inward-dependency, public-API and adapter rules for your two or three most valuable modules, each with a negative test, an ADR link and a named owner. Make every exclusion cite an ADR or an owner. Take the contract practice from the pilot to the integrations that have caused incidents.
- **This quarter:** review the baseline and the exceptions as a team. Retire rules whose decisions have changed. Turn on the deploy gate once deployments are recorded. Decide, using your tiering model, which changes inside well-protected modules can move to lighter review. That only works if the fitness functions are trusted, so compare their failures with the incidents and defects you had, and ask what they missed.

Start with the decision that would hurt most to get wrong, and the cheapest rule that protects it. Everything else follows from whether people trust the first rule.

## One-page checklist

**Before you write a rule**

- [ ] I can state the decision it protects in one sentence, and link the ADR.
- [ ] The check is objective: two people would not disagree on the result.
- [ ] The architecture and the rule fit this use case, not just the last one.

**Writing it**

- [ ] The failure message explains why and says what to do.
- [ ] A negative test proves the rule can fail.
- [ ] It has a named owner.

**Rolling it out**

- [ ] Report-only first, with a published baseline.
- [ ] Then block new violations only. Nothing already in production is stopped.
- [ ] Fixes are small, follow the churn and land in their own pull request, separate from behaviour changes.
- [ ] Agent instructions name the rule, the ADR and the escalation path.
- [ ] Every exception has an owner and an expiry. Every deviation has an ADR and its own rules.

**Between services**

- [ ] Consumers write the contracts, and providers verify them.
- [ ] Deployments are recorded before the deploy gate is switched on.
- [ ] There is a frictionless path for new services: a template, a pipeline step and support.

**Keeping it honest**

- [ ] Changes to rules get full review.
- [ ] Exclusions without an ADR or an owner fail the build.
- [ ] The rule set is reviewed on a cadence, and rules are retired or promoted as decisions change.
- [ ] Rule failures are compared with real incidents, and rules that do not earn their place are changed.

## Sources and further reading

- Neal Ford, Rebecca Parsons, Patrick Kua and Pramod Sadalage, *Building Evolutionary Architectures*, 2nd edition: [chapter 2 on fitness functions](https://oreilly.com/library/view/building-evolutionary-architectures/9781492097532/ch02.html)
- Melvin E. Conway, [How Do Committees Invent?](https://www.melconway.com/Home/Committees_Paper.html), *Datamation*, April 1968
- How-to: [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools)
- Series: [Part 1, the first rules](/blog/leadership/architecture-you-can-fail-a-build-on) · [Part 2, fitness functions at the seams](/blog/leadership/fitness-functions-at-the-seams) · [Part 3, rolling them out](/blog/leadership/rolling-out-fitness-functions)
- Next door: [The Map Beside the Code](/blog/open-source/the-map-beside-the-code)
- Previously: [Judgement Was Always the Bottleneck: Leading Engineering When Code Is Cheap](/blog/leadership/leading-engineering-when-code-is-cheap)
