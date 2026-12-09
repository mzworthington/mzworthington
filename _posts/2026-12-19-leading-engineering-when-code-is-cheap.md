---
layout: post
title: "The Bottleneck Moved: Leading Engineering When Code Is Cheap"
description: "Coding agents made code cheap, so review is now the constraint. Four shifts to protect flow, stability and senior engineers' attention."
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

Coding agents did not remove the constraint on delivery. They moved it one step downstream, to human attention.

The evidence is still maturing, but the direction is consistent. Faros AI's telemetry on more than 10,000 developers across 1,255 teams found that high-adoption teams completed 21% more tasks and merged 98% more pull requests, yet review time rose 91%, average PR size grew 154%, bugs per developer rose 9%, and organisation-level delivery metrics did not improve ([Faros AI, 2025](https://www.faros.ai/blog/ai-productivity-paradox-report-2025)). That is vendor data and correlational, but it matches what many engineering leaders report: more code, bigger diffs, queues that keep growing.

DORA's picture has shifted over time. Its 2024 report linked a 25% increase in AI adoption to roughly 1.5% lower delivery throughput and 7.2% lower delivery stability ([TechTarget's summary](https://www.techtarget.com/searchsoftwarequality/news/366631712/Google-DORA-Software-delivery-caught-up-to-AI-coding-tools)). The 2025 report found adoption now associated with higher throughput, but still with lower stability ([DORA, 2025](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report)). Faster is not the same as safer, and the gains concentrate in teams with loosely coupled architectures and fast feedback loops.

Perception is also unreliable. In METR's randomised trial of experienced open-source developers, tasks took 19% longer with early-2025 AI tools, while the developers believed they had been 20% faster ([METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)). That study was small and used older tools, so I cite it only for the gap between felt speed and measured speed. A dashboard that counts output will report success either way.

When generating code becomes nearly free, **human attention, review bandwidth and architectural coherence** become the scarce resources. Leading engineering in that environment means redesigning how work flows, not celebrating higher typing speed.

---

## Why "Faster Coding" Stalls Delivery

Adding agent throughput to a traditional PR workflow exposes three failure modes quickly.

1. **Review saturation.** Human comprehension does not scale linearly with token output. When one engineer opens four large agent-generated PRs in a morning, reviewers either burn out or start rubber-stamping changes they barely skimmed.
2. **Silent architectural drift.** Every individual PR can pass local tests while system boundaries quietly rot. By default, agents optimise for making the current ticket pass, not for preserving the shape of the codebase six months from now, unless the harness tells them otherwise.
3. **Output theatre.** If leadership still tracks PRs merged or lines changed, teams are rewarded for generating inventory rather than shipping working outcomes. Unreviewed and half-understood code is inventory, not value.

Review cost does not scale linearly with line count, because review is not reading. When a human writes code, the reviewer inherits context from the author: the reasoning behind the change, the shape of their usual mistakes, a track record that calibrates how hard to look. With agent output, the reviewer has to reconstruct all of that from the diff alone, then check it against their own model of the system. Cost per line goes up at exactly the moment the number of lines goes up.

These failure modes reinforce each other. A saturated queue produces rubber-stamping, rubber-stamping lets drift through, and drift creates rework that lands back in the same queue.

```mermaid
flowchart TD
  A[Coding agents: high code output] -->|more PRs| B[PR review queue saturated]
  B -->|less scrutiny| C[Rubber-stamped reviews]
  B -->|waiting time| D[Longer lead time to production]
  C -->|boundaries erode| E[Architectural drift and regressions]
  E -->|defects escape| F[Rework and incidents]
  F -->|more rework| B
  F -->|slower recovery| D
```

Typing was never the binding constraint. Knowing what to build, keeping boundaries clean and verifying behaviour under real conditions were. Agents now help with parts of all three, but accountability for them is still human, and so is the review cost. A developer who could only write so many careful lines a day was implicitly rate-limiting everyone who had to understand those lines. Remove that limit and the cost shows up in review, not in the editor.

---

## Four Shifts for Engineering Leaders

If you want higher throughput without trading away reliability or burning out your strongest engineers, four operating shifts matter most.

### 1. Automate everything a machine can judge, including your boundaries

Three things determine how much your harness catches before a human opens the PR: automated rules, readable conventions and repository shape.

Stop asking senior engineers to spend human attention on things a pipeline can check deterministically. Formatting, lint, static analysis, security scans, contract tests and coverage gates belong in automated checks that run before a human ever opens the diff. A strong test suite is the cheapest scalable form of verification you have, so if you can only invest in one thing, invest there.

The same logic applies to architecture, which is where most teams stop too early. Much of "does this respect our boundaries?" can be encoded as executable rules, often called architectural fitness functions (a term from _Building Evolutionary Architectures_ by Ford, Parsons and Kua):

- Dependency rules that fail the build when a module imports something it should not (ArchUnit, import-linter, dependency-cruiser and similar tools).
- Visibility constraints so internal packages cannot be reached from outside their module.
- CODEOWNERS (a GitHub and GitLab feature; other platforms have equivalents) on boundary directories, so changes to public interfaces and shared schemas automatically route to the people accountable for them.
- Contract tests between services, so an agent cannot quietly change an API shape that someone else depends on.

This matters because boundary review is exactly what saturated humans stop doing. If your only defence against drift is a tired reviewer, you do not have a defence. Encode the rules the agent must not break, and the harness will catch violations at the speed the agent produces them.

DORA's 2025 research points the same way: teams in loosely coupled architectures with fast feedback loops saw gains, while those in tightly coupled systems with slow processes saw little or none.

#### Make conventions readable by agents

Drift is cheaper to prevent than to review. Keeping docs, diagrams and policy as code was always good hygiene for humans, and it becomes essential with agents. Agents cannot read tribal knowledge or stale wikis. They can read repo-level instruction files, versioned Markdown, architecture specs, good test fixtures and a few exemplar modules they can imitate. A concrete starting point is an `AGENTS.md` (or your tool's equivalent) that states the diff-size limit, the boundaries that must not be crossed and where the exemplar modules live.

Dedicated repositories for ways of working, baseline defaults and cross-functional requirements take this further. You can scope them per product, per team or per domain, or across engineering and disciplines such as security, data and product. Every convention you write down once in a shared, reviewable place is a class of review comment you stop writing repeatedly.

#### Repository shape matters more than it used to

An agent working inside one repository cannot see the callers or shared contracts that live in another, so cross-repo changes need coordination that a single workspace gives you for free. Nx makes this argument, and sells tooling for it, so weigh it accordingly ([Nx on monorepo vs polyrepo](https://nx.dev/docs/concepts/decisions/monorepo-vs-polyrepo)). It is a tendency, not a law: polyrepos can work well with strong contract tests and cross-repo context tooling, and they remain the right call when access control or team independence dominates.

My default is to scope repositories around a product, so related services, contracts and boundary checks live together, and to split out only when there is a clear reason. One repository should not have to mean one deployable. The test is simple: can the agent, and the checks, see everything a change can break?

That leaves human review for what machines still miss: **does this solve the right problem, and is the design actually good?**

_Further reading: I wrote about the repository-level mechanics for enforcing specs, TDD and evaluation gates in [Giving Coding Agents a Release Bar](/blog/open-source/giving-coding-agents-a-release-bar/)._

### 2. Move review upstream: approve intent before code exists

"Review intent" only works if intent is written down somewhere reviewable. The practical answer is to move a meaningful share of review from the diff to the plan.

Before an agent writes a significant change, have the author (the human who owns the work) produce a short artifact:

- A one-page design note or ADR covering the problem, the approach, the alternatives rejected and the boundaries that will and will not be touched.
- An acceptance-criteria checklist that defines done in observable behaviour, ideally as tests written first.
- A scope statement listing the files or modules in play, so out-of-scope edits are visible immediately.

A colleague reviews the plan in a few minutes, while it is still cheap to change. The agent then implements against it, and the PR review becomes a comparison: does the diff match the approved intent, and do the checks pass? Reviewers stop reverse-engineering what the change was meant to do, which is the slowest and most error-prone part of reading a large agent diff.

| Stage         | Traditional PR flow                                 | Upstream-intent flow                                  |
| ------------- | --------------------------------------------------- | ----------------------------------------------------- |
| Before coding | Implicit in the ticket                              | Short plan, scope and test cases reviewed             |
| During build  | Agent optimises for green local tests               | Agent implements against approved plan and rules      |
| In PR review  | Reviewer reverse-engineers intent from a large diff | Reviewer checks diff against plan and automated gates |

This is not big design up front, and it fails if it turns into that. Three guardrails keep it honest:

- **Plans are cheap to revise.** If the agent discovers mid-build that the plan was wrong, the author updates the note and tells the reviewer. Divergence is expected and made visible, not forbidden.
- **Plan review has to be cheaper than diff review to be worth it.** It usually is: it happens earlier, covers a page rather than a thousand lines, and answers one question (is this the right approach?) instead of several. If plan reviews start taking as long as diff reviews, the notes are too long.
- **The author must understand the plan.** Agents can draft design notes too. The ownership norm below applies: if the author cannot defend the note in review, they do not own the change.

For trivial changes, skip this. The point is a proportionate gate: the bigger the blast radius, the more intent you review before any code is written.

### 3. Shrink the blast radius

Large diffs break both flow and safety. A 1,200-line agent PR is almost impossible to review well and risky to deploy, even when every test is green.

Set an explicit norm around **small, reversible vertical slices**. Smaller changes move through review in minutes, isolate failures and let teams roll back a bad assumption in one step instead of through a panic revert. This is also the most consistently supported advice here: DORA's AI Capabilities Model names working in small batches as a practice that amplifies the benefit of AI, precisely because AI can generate large blocks of code that are hard to review and test ([DORA AI Capabilities Model](https://cloud.google.com/blog/products/ai-machine-learning/from-adoption-to-impact-putting-the-dora-ai-capabilities-model-to-work)).

A few practical notes:

- **Feature flags are a tool, not a default.** They let you ship incomplete work safely and roll back with a config change, but they carry costs: flag debt, combinatorial test states and surprising interactions between flags. Give every flag an owner and an expiry date, and make removal part of the definition of done. Many small changes do not need a flag at all, since purely additive or dark-launched code can often ship without one, depending on your deployment model.
- **Small PRs can overload reviewers in a different way.** Twenty tiny PRs with no context are as hard to follow as one giant one. Use a parent plan or epic that explains the sequence, and stacked PRs where changes depend on each other, so reviewers keep the big picture. Stacked-PR tooling varies by platform, so check what yours supports.
- **Put the limit in the agent's instructions.** A diff-size guideline in the repo's agent configuration (for example, a target of a few hundred changed lines, with larger work split into stages) prevents the problem at the source instead of in review.

### 4. Measure flow and stability, not typing speed

When code is cheap, output metrics lie. Measuring how much code a team generates only tells you how fast your review queue is filling up.

Steer with flow and stability signals instead:

- **Time to first review:** how long a PR waits before anyone looks at it. This diagnoses review capacity.
- **Review WIP age:** how long pull requests sit waiting for feedback or merge. This diagnoses flow. The two fail differently, so track both.
- **Lead time to production:** time from first commit to live traffic, not from prompt to PR. If approved intent is part of your flow, decide whether the clock starts at plan approval or first commit, and say which, so teams cannot game the boundary.
- **Change-failure rate and recovery time:** whether higher throughput is holding steady in production or creating hidden rework.

Compare these against your own pre-agent baseline rather than industry benchmarks, and keep three cautions in mind. First, any metric you target can be gamed, and pressure to cut review WIP age is exactly what produces rubber-stamping. Pair it with a quality counter-signal such as revert rate, post-merge defect rate or escaped bugs, and watch the pair together. Second, none of these metrics detects rubber-stamping directly. Watch proxies: approval time relative to diff size, comments per hundred lines and post-merge defects traced to reviewed PRs. A review that takes forty seconds on a four-hundred-line diff is a signal, not a success. Third, these are instruments for steering the system, not for grading individuals. The moment they become personal scorecards, people optimise the number instead of the outcome.

If PR volume is up while lead time and change-failure rate are climbing, you are filling the review queue faster than you are shipping.

---

## Questions Every Team Will Ask

### Can agents review agents?

Yes, and it is worth doing, within limits. An AI reviewer is a good first pass on bounded questions: does the diff match the approved plan, are new branches tested, are there obvious bugs? It reduces the load on humans.

Its weakness is correlated error. Research on LLM judges shows models tend to favour their own output ([Do LLM Evaluators Prefer Themselves?](https://arxiv.org/html/2504.03846v3)), and a 2026 preprint found that the same action can be rated more favourably when it is implicitly attributed to the rating model ([Self-Attribution Bias](https://arxiv.org/html/2603.04582v1)). A reviewer built on the same model as the author can therefore approve the same mistake. The evidence is mixed and much of it is preprint, and some studies find little self-preference in narrower settings, so treat this as a reason for caution rather than a proven law.

In practice:

- Use a different model, or a separately prompted reviewer with access to the spec and not just the diff.
- Run deterministic checks before any model opinion.
- Keep a human approval for anything touching boundaries, data or money.

Checking a diff against a written plan is where AI review is strongest. Judging whether the design is good is where it is weakest. Treat it as another automated check in the pipeline, ahead of the human, and never as the final approval on anything that matters.

### Who owns the code when an agent writes it?

The person who directed the agent and opened the PR owns it, exactly as they would own code they typed themselves. "The agent wrote it" is not an explanation in a post-incident review. Stating this norm explicitly also fixes a quiet incentive problem: nobody should be able to ship what they have not understood and then disown it.

### How do junior engineers grow?

If seniors review and agents write, juniors risk never building the judgment that review requires. DORA's 2025 research flagged the erosion of the traditional apprenticeship path as a risk, which is why this needs to be deliberate rather than left to chance. Protect the learning path: have juniors write the design note before the agent codes, explain the generated diff in their own words in the PR description and take on review of small, well-scoped changes. The skill that matters most now is evaluating code you did not write, so teach it on purpose.

---

## What Would Change This Advice

Part of this is a transitional problem. If AI-assisted review and verification improve fast enough, some of the human bottleneck will ease, and some of the shift to upstream review may relax. I would watch two things: whether independent AI review catches real defects at a rate that justifies reducing human review on low-risk changes, and whether your own review WIP age and change-failure rate stay flat after you remove a control.

The controls here also cost something to build. Start with your two or three highest-risk boundaries and your slowest checks, not everything at once.

---

## Where This Advice Does Not Apply

A two-person team shipping a prototype does not need a plan-review gate or fitness functions, and for throwaway code, speed may genuinely be the right trade. The further you move toward long-lived systems, many contributors and real users, the more of this applies. Scale the controls to the cost of being wrong.

---

## A Starter Plan

If you want to act on this without a reorganisation:

- **This week:** agree a diff-size guideline and an ownership norm. Write both into your agent configuration and contribution guide.
- **This month:** move mechanical checks and your most important boundary rules into CI, and introduce a short design note for any change above a size threshold.
- **This quarter:** baseline time to first review, review WIP age, lead time and change-failure rate, pair each with a quality counter-signal and review them as a team every few weeks.

---

## Protect the Scarce Resource

Good engineering leadership has always been about protecting flow, clarity and ownership. Coding agents do not change that job; they raise the stakes on it. Attention is the budget you are actually managing, so spend it where only humans can: on intent, on design and on the boundaries that keep the system understandable.
