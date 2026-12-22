---
layout: post
title: "Fitness Functions: the Tools"
description: "A how-to companion to the leadership series: the first rules, the ratchet, the Pact gate, and the config that keeps a baseline from swallowing new debt."
date: 2026-12-27 09:00:00 +0000
category: guides
tags:
  - Architecture
  - Fitness Functions
  - Contract Testing
  - CI/CD
image: /assets/2026-12-27-fitness-functions-the-tools/cover.jpeg
image_alt: "A navy clipboard of stacked blocks, a clock with a check mark, and two block stacks joined by a short connector"
---

This is the how-to companion to the leadership series that starts with [Architecture Worth Failing a Build For](/blog/leadership/architecture-you-can-fail-a-build-on). Those pieces cover the decisions, the rollout and the ownership. This piece covers the commands, the config and the checks.

Use it when you are ready to encode a decision you have already written down. If you cannot state the decision in one sentence, stop and write that first.

<!--more-->

## Before you start

You need:

- A named decision, ideally an ADR.
- A tool that can see the dependency or the contract you care about.
- A CI job that can run in report-only mode before it is allowed to fail the build.
- A place to publish the baseline.

Pick the tool that already runs where your developers work. There are hundreds of tools in this space. The examples below use ArchUnit, import-linter, dependency-cruiser and Pact because those are the ones I have used in anger. The same sequence works with the equivalent tool on your stack.

## 1. Encode the first rules

Work through the snippets for your stack and skip the others. Java examples use ArchUnit. Python examples use import-linter. JavaScript and TypeScript examples use dependency-cruiser.

### No cycles between modules

ArchUnit:

```java
@AnalyzeClasses(packages = "com.acme",
    importOptions = ImportOption.DoNotIncludeTests.class)
class ArchitectureTest {

  @ArchTest
  static final ArchRule no_cycles =
      slices().matching("com.acme.(*)..").should().beFreeOfCycles();
}
```

import-linter:

```toml
[[tool.importlinter.contracts]]
name = "No cycles between sibling modules"
type = "acyclic_siblings"
ancestors = ["acme"]
```

dependency-cruiser:

```js
{ name: "no-circular", severity: "error",
  from: {}, to: { circular: true } }
```

In a Spring Modulith application, `ApplicationModules.of(Application.class).verify()` already includes this check, along with the rule that modules are reached through their public API.

On every save, Oxlint's [`import/no-cycle`](https://oxc.rs/docs/guide/usage/linter/rules/import/no-cycle.html) and Biome's [`noImportCycles`](https://biomejs.dev/linter/rules/no-import-cycles/) catch the cheap cases. They are not a substitute for a boundary tool: they have no layers contract and no graph report. Both ignore type-only imports by default.

### Dependencies point inward

ArchUnit:

```java
@ArchTest
static final ArchRule domain_is_independent =
    noClasses().that().resideInAPackage("..domain..")
        .should().dependOnClassesThat()
        .resideInAnyPackage("..infrastructure..", "..web..", "org.springframework..")
        .because("The domain must stay portable and testable (ADR-007)");
```

import-linter:

```toml
[[tool.importlinter.contracts]]
name = "Layers"
type = "layers"
layers = ["acme.web", "acme.application", "acme.domain"]
broken_contract_guidance = "Dependencies point inward. The domain must not import application or web (ADR-007)."
```

Keep the `because` clause or `broken_contract_guidance`. The failure message is the documentation.

### Modules are reached only through their public API

dependency-cruiser:

```js
{ name: "modules-via-public-api", severity: "error",
  from: { path: "^src/modules/([^/]+)/" },
  to:   { path: "^src/modules/([^/]+)/internal/",
          pathNot: "^src/modules/$1/" } }
```

In Python, import-linter's `protected` contract does a similar job, with an allow-list of importers.

### Third-party SDKs and persistence stay behind adapters

```toml
[tool.importlinter]
root_package = "acme"
include_external_packages = true

[[tool.importlinter.contracts]]
name = "Only the db adapter touches the ORM"
type = "forbidden"
source_modules = ["acme.services", "acme.domain"]
forbidden_modules = ["sqlalchemy"]
```

### Hygiene

Add these early: production code must not import from test code or dev dependencies, imports must resolve and deprecated APIs must not be called. dependency-cruiser ships defaults for most of them.

Knip reports unused files, dependencies and exports. Baseline it, block new findings and chip away in small pull requests. Never let it delete in bulk.

A duplicate-code detector is optional, and worth adding once the boundary rules are on. Agents copy a function across a module line rather than importing it, so the graph looks clean and the coupling is worse. [jscpd](https://github.com/kucherenko/jscpd) reports clones by file. Export the JSON report, then keep only pairs whose files sit in different module directories. A repo-wide duplication threshold is noisy. A clone that spans two modules is a finding, even when no import exists.

## 2. Prove the rule can fail

Add a deliberately violating fixture. Run the rule. Confirm it fails, and that the message names the decision. Then delete the fixture or keep it as a negative test.

A typo in a package pattern can match nothing, so the rule passes forever. ArchUnit fails on an empty match by default (`archRule.failOnEmptyShould`). Check yours.

## 3. Measure, then ratchet

### Report-only

- **dependency-cruiser:** set the rule's severity to `warn` or `info` and publish the report.
- **ArchUnit:** freeze the rule so existing violations are recorded, or run it in a non-blocking job.
- **import-linter:** run it as an informational CI step first.

Publish violations by rule, by module and over time.

### Freeze existing debt

ArchUnit:

```java
@ArchTest
static final ArchRule no_cycles =
    FreezingArchRule.freeze(
        slices().matching("com.acme.(*)..").should().beFreeOfCycles());
```

On the first run ArchUnit records the current violations. Later runs fail only on new violations. The default store directory is `archunit_store`. Creating that store is off unless you allow it. The user guide is explicit: a CI build should never create a new violation store. Allow creation for the first local run only, commit the store with the code, then lock CI down:

```properties
freeze.store.default.path=archunit_store
freeze.store.default.allowStoreCreation=false
```

For that first run, pass `-Darchunit.freeze.store.default.allowStoreCreation=true`. Maven Surefire forwards that `-D` to the test JVM. Gradle does not: set `systemProperty 'archunit.freeze.store.default.allowStoreCreation', 'true'` on the `test` task for the first run only. Leave `freeze.refreeze` at its default of `false`. If the store is missing in CI and creation is still allowed, ArchUnit writes a fresh store and the build goes green. Put `archunit_store` under CODEOWNERS, and fail the build if the directory is absent. Store updates that shrink the register belong in a reviewed pull request.

dependency-cruiser, from 18.3.0 (September 2026):

```bash
dependency-cruiser src --baseline
dependency-cruiser src --ignore-known
```

`--baseline` writes `.dependency-cruiser-known-violations.json`. `--ignore-known` then fails only on new violations. `depcruise-baseline` still works as an alias.

The default `--baseline` mode is `full`, which rewrites the known-violations file from the current run. That can absorb new violations. After the first baseline, update it in shrink-only mode so the register can shrink and cannot grow:

```bash
dependency-cruiser src --baseline --baseline-mode shrink-only
```

import-linter, from 2.18 (December 2026):

- Use `ignored_imports` for known debt you intend to fix. `ignore_imports` still works, with a deprecation warning.
- On `forbidden` contracts, use `allowed_imports` for imports that are part of the intended design. Unmatched `allowed_imports` entries are ignored.
- Unmatched `ignored_imports` entries fail by default, so a fixed violation prompts you to delete its line.

Do not put a lasting design choice in `ignored_imports`. That is a deviation, and it belongs in `allowed_imports` or a scoped rule, with an ADR.

The same protection applies to every register. After the first freeze, `.dependency-cruiser-known-violations.json`, the import-linter ignore list and `archunit_store` may shrink. They may not grow in an ordinary pull request. Put those files under CODEOWNERS, and run the traceability check in section 6 so an unexplained exclusion fails the build.

## 4. Handle the usual false positives

| Tool | What you will hit | What to do |
| --- | --- | --- |
| ArchUnit | Generated code (Lombok, MapStruct, jOOQ) creates violations nobody wrote | Exclude it with an `ImportOption` |
| ArchUnit | Annotations count as dependencies, so an `@Entity` or `@JsonProperty` in the domain trips the rule | Decide deliberately whether that is acceptable, and write the decision down |
| ArchUnit | Spring configuration classes legitimately wire across layers | Exempt them by annotation or package, not by loosening the rule |
| import-linter | Indirect imports: a `forbidden` contract also checks chains, so A to shared to B is flagged | Fix the shared module, or use `allow_indirect_imports` or `ignored_imports` with a comment |
| import-linter | Imports under `TYPE_CHECKING` count as real | Set `exclude_type_checking_imports` where type-only is acceptable |
| dependency-cruiser | Type-only imports create phantom cycles | Configure how pre-compilation dependencies are treated |
| dependency-cruiser | Barrel files (`index.ts`) manufacture cycles that do not exist at runtime | Often a real refactor signal, but expect noise on day one |
| dependency-cruiser | `no-orphans` flags entry points and config files | Whitelist them |
| Pact | Over-specified matchers fail on irrelevant changes | Match on type or format, and only on fields the consumer reads |

## 5. Put contracts on the seam

The consumer records what it actually uses. The provider verifies that contract on every build. The broker then answers whether this version can deploy beside what is already in the environment:

```bash
pact-broker can-i-deploy \
  --pacticipant orders-service --version "$GIT_SHA" \
  --to-environment production
```

Make these pipeline steps:

- Consumers publish pacts on every build.
- Providers verify the pacts named by [consumer version selectors](https://docs.pact.io/pact_broker/advanced_topics/consumer_version_selectors): the latest from each consumer's main branch, the matching feature branch, and every version currently deployed or released. [Pact's recommended configuration](https://docs.pact.io/provider/recommended_configuration) is `{ "mainBranch": true }`, `{ "matchingBranch": true }` and `{ "deployedOrReleased": true }`.
- [`record-deployment`](https://docs.pact.io/pact_broker/recording_deployments_and_releases) runs at the very end of a deployment, when nothing can fail any more.
- [Pending pacts](https://docs.pact.io/pact_broker/advanced_topics/pending_pacts/) stop a new consumer expectation from breaking the provider's build before the provider has had a chance to implement it.
- [WIP pacts](https://docs.pact.io/wip) make sure new contracts from consumer branches still get verified.
- A webhook runs provider verification when a consumer publishes a changed contract.

Do not turn `can-i-deploy` into a gate until deployments are recorded.

A self-hosted Pact Broker covers classic consumer-driven contracts: publishing, verification, `can-i-deploy`, environments and webhooks. Bidirectional contract testing is a PactFlow feature. [PactFlow's own FAQ](https://pactflow.io/bi-directional-contract-testing/) is explicit: the open-source broker does not support it. SmartBear documents the product under [Swagger Contract Testing](https://support.smartbear.com/swagger/docs/contract-testing/). AsyncAPI support landed in PactFlow bi-directional contract testing on 16 July 2026.

Without the commercial tier, you can compare consumer expectations with the provider's OpenAPI or AsyncAPI spec in CI. Tools such as oasdiff, or the AsyncAPI CLI's diff, catch removed fields, changed types and new required properties. That check is only as truthful as the spec, and it sees structure rather than behaviour.

## 6. Encode a deviation

When a function genuinely needs a different approach, scope the default rule and add a rule for the deviation. ArchUnit example:

```java
@ArchTest
static final ArchRule domain_is_independent =
    noClasses().that().resideInAPackage("..domain..")
        .and().resideOutsideOfPackage("..domain.pricing.hotpath..")
        .should().dependOnClassesThat()
        .resideInAnyPackage("..infrastructure..", "..web..", "org.springframework..")
        .because("Domain stays portable (ADR-007). Hot path deviates: see ADR-019");

@ArchTest
static final ArchRule hot_path_stays_lean =
    noClasses().that().resideInAPackage("..domain.pricing.hotpath..")
        .should().dependOnClassesThat()
        .resideInAnyPackage("..web..", "..persistence..")
        .because("ADR-019: hot path may use framework primitives but must stay free of I/O layers");
```

Then add a CI check that every exclusion, ignore entry or baseline line references an ADR number or carries an owner and an expiry. An exclusion that cannot say why it exists fails the build.

## Check

You are done with the first slice when:

- The cycle rule runs in CI.
- A negative test proves it can fail.
- Existing violations are frozen, and a new violation fails the build.
- The baseline cannot grow, and CI cannot recreate a missing ArchUnit store.
- The failure message names the decision.

Then go back to the leadership series for the seams, the rollout and the deviations. Those pieces follow this companion.

## Sources and further reading

- [ArchUnit user guide](https://www.archunit.org/userguide/html/000_Index.html), including [freezing rules](https://www.archunit.org/userguide/html/000_Index.html#_freezing_arch_rules)
- [import-linter contract types](https://import-linter.readthedocs.io/en/stable/contract_types/)
- [dependency-cruiser CLI](https://github.com/sverweij/dependency-cruiser/blob/main/doc/cli.md), including `--baseline`, `--baseline-mode` and `--ignore-known`
- [Spring Modulith: verifying application module structure](https://docs.spring.io/spring-modulith/reference/verification.html)
- Pact: [recommended provider configuration](https://docs.pact.io/provider/recommended_configuration), [consumer version selectors](https://docs.pact.io/pact_broker/advanced_topics/consumer_version_selectors), [pending pacts](https://docs.pact.io/pact_broker/advanced_topics/pending_pacts/), [WIP pacts](https://docs.pact.io/wip) and [recording deployments and releases](https://docs.pact.io/pact_broker/recording_deployments_and_releases)
- [jscpd](https://github.com/kucherenko/jscpd)
- PactFlow: [bi-directional contract testing](https://pactflow.io/bi-directional-contract-testing/) and [SmartBear's contract testing documentation](https://support.smartbear.com/swagger/docs/contract-testing/)
- [Knip](https://knip.dev/)
- Leadership series: [Architecture Worth Failing a Build For](/blog/leadership/architecture-you-can-fail-a-build-on)
