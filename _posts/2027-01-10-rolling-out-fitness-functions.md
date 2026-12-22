---
layout: post
title: "Rolling Out Fitness Functions"
description: "A heroic first week finds thousands of violations and switches the rule off by Friday. Measure, then ratchet."
date: 2027-01-10 09:00:00 +0000
category: leadership
tags:
  - Leadership
  - Architecture
  - Fitness Functions
  - Contract Testing
  - AI Engineering
image: /assets/2027-01-10-rolling-out-fitness-functions/cover.jpeg
image_alt: "A navy wall of terracotta marks thinning from left to right, a ratchet gear beside it, and a train of blocks still moving underneath"
---

A team switches on an architecture rule, finds thousands of violations and fails every build. By Friday the rule is off. Or they spend a month on a sweeping refactor nobody can review. Both end the same way: the team learns that architecture checks are a tax.

This is part 3 of 4. [Part 1](/blog/leadership/architecture-you-can-fail-a-build-on) was the first rules inside a codebase. [Part 2](/blog/leadership/fitness-functions-at-the-seams) was the seam between services. This piece is how those rules survive contact with a system that is already shipping, and who owns them once they are on. Next week is what to do when the default is wrong for a particular function.

A new check must never stop a change that was safe yesterday, and must never be the reason for a giant diff. A 1,200-line agent PR is hard to review, and a "fix everything" refactor in commit one is the same problem with better intentions.

The commands for report-only mode, baselines and ratchets are in [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools).

<!--more-->

## Roll out by measuring, not by blocking

### Phase 1: Measure

Run the tool in report-only mode. No gating, no failing builds. The goal is a number you can trust.

Publish the baseline where the team can see it: violations by rule, by module and over time. Resist the urge to rank people. This is a picture of the system.

If contracts are in play, start with consumers publishing, providers verifying and deployments being recorded. Leave the deploy gate off until the broker knows what is in each environment.

### Phase 2: Ratchet

Now block *new* violations only. Everything already in production keeps shipping. The baseline is the debt register: it can shrink but must never grow.

If someone regenerates the baseline from the current run, new violations can disappear into the register. Keep the register shrink-only.

This is also the safe answer to production pressure. A Friday hotfix that touches billing should fail only if that hotfix introduced a new violation. A cycle that was already in the frozen baseline stays in the register, and the fix ships. If the ratchet is working, a hotfix can only fail on something it introduced, and that is usually worth knowing.

A good exception record has four fields: what is excepted, why, who owns it and when it expires. An exception without an expiry date is just a new rule nobody agreed to.

Keep debt and design apart even at this stage. A known violation you intend to fix is an exception. A lasting, deliberate departure is a deviation, and it needs its own decision. Part 4 is about that distinction. Do not park a design choice in the debt register because the ignore list was closer to hand.

### Phase 3: Chip away

Burn the baseline down in small, boring increments:

- **One finding, one change.** Each PR fixes a violation or a small cluster, reviewable in minutes. If it needs a plan note, it is too big.
- **Follow the churn.** Fix violations in the same area you are already changing, and in the hotspots that change most often. A cycle in a module nobody has touched for two years can wait. One in your busiest module cannot.
- **Keep fixes separate.** Land the structural fix in its own pull request, even when the same sprint also ships a feature in that area. Same area, same sprint, separate PR. If a fix changes what the code does, it is a different change and gets a different review.
- **Budget it.** A small fixed allowance per sprint beats a promised "clean-up quarter" that never arrives.
- **Use agents for the tedious ones, with the size limit on.** Moving a class behind a port or replacing a direct import is ideal agent work, provided each change is small and the tests, the rule itself and your contract tests all pass. An agent asked to "fix all violations" will produce exactly the sprawling diff you were trying to avoid.

Refactoring working production code to satisfy a rule is a cost with its own failure rate. That is a reason to prioritise by value and to leave stable, rarely changed code alone until you have a reason to touch it. Not every violation deserves a fix. Some deserve a documented, owned exception.

### Phase 4: Tighten

When a rule's baseline reaches zero, delete the baseline file and make the rule a hard failure with no exceptions list. That is the finish line, and it is worth marking. The count falling is the evidence the investment is paying off.

### What to measure

- Frozen violations by rule, trending down.
- New violations per week, which should be zero once the ratchet is on. If it is not, the rule is being bypassed or is too noisy.
- Age of the oldest exception.
- Median size of structural-fix pull requests, and median time to review them. If either starts climbing, the ratchet is getting harder to review.

## False positives, and their quieter cousins

Every team that adopts these tools hits the same wall.

Most false positives come from a rule that is cruder than the decision behind it. "No framework in the domain" is the decision. "No class in the domain package may import a framework type" is an approximation, and the gap between the two is where the annoyance lives. Tighten the rule to match the intent. Generated code, annotations, configuration classes, type-only imports and barrel files are the usual sources of noise. The companion lists what each tool tends to trip over.

False negatives worry me more, because a green build feels like assurance.

- **Vacuous rules.** A typo in a package pattern matches nothing, so the rule passes forever. In every tool, prove a rule can fail.
- **Dynamic wiring.** Reflection, string-based plugin loading and dependency injection by name are invisible to static analysis.
- **Coupling that is not an import.** Two modules sharing a database table, an event payload nobody versioned, or services that must be deployed in a particular order. No dependency graph shows these. A contract can cover the event. A shared table needs its own check.
- **Copy and paste.** Agents duplicate code across a boundary rather than importing it. The graph looks clean and the coupling is worse.

The cheapest defence is a **negative test**: a deliberately violating fixture that the rule must reject. If you have never watched a rule fail, you do not know it works. Controls need their own review and regular attempts to break them.

## Governing the rules

A rule set becomes its own piece of architecture, and it needs the same care.

**Every rule is traceable to a decision.** Link each rule to an ADR, or put one sentence in the failure message. A rule nobody can explain is the first one to be deleted in a rush or obeyed blindly.

**Rule changes get full review.** This is the "gates protect themselves" principle from the tiering model. Weakening a rule, adding an exception or adjusting an exclude is a change to your architecture. It belongs in the full-review tier, with an accountable owner.

**Owners are named, and they rotate.** If one architect owns every rule, you have rebuilt the review bottleneck in a different shape. Tech leads own the rules for their area, and understanding should not live in one head.

**Failure messages are documentation.** Treat them as a product for the person, or agent, who sees them at the worst moment.

**Agents can draft rules, not own them.** An agent can read a dependency graph and propose candidate rules and ADRs quickly, which is a useful way to get a first slice. The danger is a rule that describes what the code *is* rather than what it *should be*. It locks in whatever accidental structure exists today and makes it look intentional. Review generated rules like any other control: is there a decision behind it, an owner, a failure message that explains it and a negative test that proves it can fail?

**Keep the cost honest.** Rules that slow the build or fail for the wrong reasons will be bypassed. Track runtime, flakiness and how often a failure ends in "fix the rule" rather than "fix the code". A high rate of the second means your rules are crude.

A few signals tell me the rule set is healthy:

- The frozen-violation count is falling.
- Exceptions are young, and each has an owner.
- Failures are mostly real, and when a rule changes it is because the decision changed.
- Nobody has had to ask what a rule is for.

Do not turn these into individual scorecards. They measure the system, not the people.

## Who owns what

Rules without owners rot, and rules owned by a central team turn into the architecture police, which is the bottleneck again in a different shape. This split maps onto the platform and stream-aligned team idea from [*Team Topologies*](https://teamtopologies.com/book):

| Who | Owns |
| --- | --- |
| A platform or enablement team | The paved road: templates, shared rule libraries, CI steps, the contract broker, agent instruction templates and the traceability checks |
| Stream-aligned teams | Their own rules, module boundaries and contracts, plus their deviations and exceptions |
| A small architecture forum (tech leads, rotating) | Review of deviation ADRs and changes to shared defaults, and the cadence for retiring or promoting them |
| Engineering leadership | The expectations: what must be protected, what is a hard rule and what is a default, which deviations count as security-critical, and funding the time to burn down the baseline |

The platform team's job is to make the right thing the easy thing. If every deviation needs their sign-off, you have a queue. If no deviation needs anyone's, you have drift. The forum sits between the two: deviations are reviewed by the people who own the default, with the explanation in writing. Put CODEOWNERS on the ADR directory, or a required reviewer group on those pull requests, so the forum is actually notified. Give the forum two working days from that notification. For a deviation that loosens a rule in a non-sensitive area, silence in that window counts as approval, and the decision comes back on its review date. A security-critical deviation needs one named reviewer's explicit acknowledgement. Silence is not enough there. Engineering leadership names which areas and rule changes count as security-critical.

## Where to start this week

Take the cycle rule, or the first boundary from [part 1](/blog/leadership/architecture-you-can-fail-a-build-on), and run it in report-only mode. Publish the baseline. Write the first exception records with an owner and an expiry date. If contracts are in play, keep the deploy gate off until deployments are recorded.

Next week: how to keep the rules honest, including the difference between a temporary exception and a deliberate deviation.

## Sources and further reading

- Neal Ford, Rebecca Parsons, Patrick Kua and Pramod Sadalage, *Building Evolutionary Architectures*, 2nd edition: [chapter 2 on fitness functions](https://oreilly.com/library/view/building-evolutionary-architectures/9781492097532/ch02.html)
- Matthew Skelton and Manuel Pais, [*Team Topologies*](https://teamtopologies.com/book)
- How-to: [Fitness functions: the tools](/blog/guides/fitness-functions-the-tools)
- Series: [Part 1, the first rules](/blog/leadership/architecture-you-can-fail-a-build-on) · [Part 2, fitness functions at the seams](/blog/leadership/fitness-functions-at-the-seams)
- Previously: [Judgement Was Always the Bottleneck: Leading Engineering When Code Is Cheap](/blog/leadership/leading-engineering-when-code-is-cheap)
