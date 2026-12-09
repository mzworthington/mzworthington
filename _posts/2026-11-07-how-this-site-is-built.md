---
layout: post
title: "How This Site Is Built"
description: "Why I replaced a multi-tenant .NET Core CMS with Jekyll, GitHub Actions, Cloudflare Pages and Pulumi for low-maintenance publishing."
date: 2026-11-07 09:00:00 +0000
category: guides
tags:
  - Static Sites
  - Cloudflare Pages
tech:
  - Jekyll
  - Ruby
  - Cloudflare Pages
  - GitHub Actions
  - Pulumi
code: https://github.com/mzworthington/mzworthington
image: /assets/2026-11-07-how-this-site-is-built/cover.jpg
mermaid: true
---

Years ago I ran an agency called siliconpanda. At the centre of the business was a custom multi-tenant CMS we built in `.NET Core` on Azure—a full web app backed by media services, a search service, SQL databases, caching, and background workers. Using it for my own blog was deliberate dogfooding: if we were going to ask clients to bet their publishing on our platform, I wanted to feel every rough edge myself.

That architecture made complete sense for an agency product. It made far less sense once I moved on from siliconpanda, life got busy, and the writing slowed down. What remained was an aging multi-tenant platform, a stack of database bills, and a steady stream of Dependabot emails for a site with only stale posts.

When I started writing again - after years leading engineering, QA and platform teams where I saw first-hand how unbudgeted complexity turns into a "keep the lights on" tax - I tore the old setup down and rebuilt the site for its actual operating context. Four constraints governed the redesign: zero runtime databases, minimal dependencies, semantic HTML first, and no intrusive tracking. That led me to Jekyll, and over time the delivery and edge layer evolved into GitHub Actions, Cloudflare Pages and Pulumi.

<!--more-->

## Designing for Low Cost of Ownership

Most personal sites get rebuilt every two years because the stack underneath them moves on. Across large teams, the equivalent failure mode is letting maintenance drag quietly consume the capacity meant for product work. My bar here was the same one I use for any platform: I wanted a system I could leave untouched for six months, open on a Sunday evening, and publish to in five minutes without upgrading forty npm packages first.

Those original constraints still hold:

- **No runtime server or database.** Content and configuration live in Git as Markdown and YAML. There is no database to patch, back up, or pay for when nobody is reading.
- **Minimal JavaScript and no frontend build chain.** Pages compile from Liquid templates, semantic HTML, and Sass. Even the CV view on the homepage is just print CSS and a lightweight button rather than a separate PDF service.
- **Reproducible local tooling.** `mise.toml` pins the Ruby, Node, and `pnpm` versions so local previews behave identically across machines.
- **Privacy by default.** No third-party ad scripts, no tracking pixels, and no cookie banners.

## Owning the Edge Without Click-Ops

The site still compiles to static HTML and CSS, but hosting moved from GitHub Pages to Cloudflare Pages. GitHub Pages is great for getting started, yet it hides HTTP behaviour behind fixed defaults. Once URLs evolved and caching mattered, owning the edge contract became worth the modest extra surface area.

```mermaid
flowchart LR
    A["Markdown & Sass"] --> B["GitHub Actions (Jekyll Build)"]
    B --> C["_site Artefact"]
    C --> D["Cloudflare Pages"]
    E["infra/cloudflare (Pulumi)"] --> D
```

The goal was to get the reliability of a production platform - a paved road with clear ownership and automated quality gates - without reintroducing operational toil:

- **Edge routing and redirects.** Moving posts under `/blog/<category>/` and canonicalising `www` to the apex domain required real HTTP 301s at the edge via `_redirects`, rather than HTML meta-refresh workarounds.
- **Intentional caching without a JS bundler.** Static sites often hit stale-asset bugs when CSS or JavaScript changes in place. Rather than pulling in a frontend bundler or disabling caching, a small Jekyll build hook hashes compiled stylesheets and scripts with SHA-256 (`style.<hash>.css`). Because unchanged files keep the same hash across deploys, `_headers` can safely serve them as `immutable` for a year while keeping media on a 7-day revalidation window.
- **Infrastructure as code, not dashboard clicks.** Pulumi provisions the Cloudflare Pages project, proxied DNS records, custom domains, Cloudflare Web Analytics and scheduled Observatory checks. Changes go through pull requests and previews in GitHub Actions rather than manual edits in a control panel - the non-negotiable baseline for any platform team.
- **Local parity before deploy.** `wrangler.toml` lets me run the compiled `_site` directory locally against the same `_headers` and `_redirects` rules before pushing, eliminating "works on my machine" surprises at the edge.
- **Layered quality gates without manual ceremony.** Template, CSS and link assertions run in `node --test` via a pre-commit hook to shift defects left, backed by the GitHub Actions build and scheduled Observatory checks in production - the same [Waykit release-bar discipline](/blog/open-source/giving-coding-agents-a-release-bar) I expect across larger engineering and QA orgs.

## Pay-for-What-You-Use Runtime

The same restraint applies in the browser. Rather than shipping a client-side runtime to every visitor, pages ship semantic HTML and opt into extra capability only when a post explicitly asks for it in frontmatter:

- Posts without diagrams ship zero diagramming JavaScript; Mermaid loads only when `mermaid: true` is set.
- Long-form posts can opt into sticky section navigation and multi-part series links without adding layout chrome to shorter essays.
- Build-time calculations handle metadata like reading time, keeping the client completely out of the loop.

## Managing Trade-Offs With Data

Shipping static HTML with minimal JavaScript shows up directly in [Lighthouse](https://developer.chrome.com/docs/lighthouse/overview) and the scheduled Cloudflare Observatory checks. Running mobile Lighthouse audits against a local production build (`JEKYLL_ENV=production`) after moving Google Fonts off the critical rendering path and tightening syntax-highlighting contrast in the `folio` theme gives:

| Page                                                              | Perf | A11y | Best Practices | SEO | LCP   | TBT    | CLS   |
| ----------------------------------------------------------------- | ---- | ---- | -------------- | --- | ----- | ------ | ----- |
| `/` (Homepage)                                                    | 100  | 100  | 100            | 100 | 1.1 s | 20 ms  | 0.029 |
| `/blog/` (Blog index)                                             | 100  | 100  | 100            | 100 | 0.8 s | 0 ms   | 0     |
| `/blog/open-source/making-software-architecture-a-living-picture` | 99   | 100  | 100            | 100 | 0.8 s | 150 ms | 0.015 |
| `/blog/open-source/giving-coding-agents-a-release-bar`            | 95   | 100  | 100            | 100 | 0.8 s | 260 ms | 0     |

Two decisions show up clearly in those numbers:

- **Eliminate render-blocking dependencies first.** Moving Google Fonts to an async `preload` dropped Largest Contentful Paint from `2.3–6.1 s` down to `0.8–1.1 s` across all four pages, while keeping accessibility, best practices and SEO at a clean `100` across the board.
- **Accept complexity only where it buys value.** Pages without client-side diagram rendering sit at `0–20 ms` Total Blocking Time, while diagram-heavy posts intentionally spend `150–260 ms` TBT to render Mermaid diagrams on initial load. On `giving-coding-agents-a-release-bar`, every other weighted metric - FCP (`0.8 s`), LCP (`0.8 s`), Speed Index (`0.8 s`) and CLS (`0`) - already hits `1.00`; the `95` is purely the cost of rendering four diagrams up front. I could push that to `100` by adding `IntersectionObserver` lazy rendering or pre-compiling SVGs in the build, but trading extra client or pipeline complexity for five synthetic points on a page that already paints in under a second is the wrong trade. Treating performance as an explicit budget - knowing _where_ you are spending it and why - beats chasing 100s blindly.

## Right-Sizing Is the Job

The shift from siliconpanda's `.NET Core` CMS to a static site was not a rejection of rich platforms; it was a recognition that architecture only makes sense in context. Dogfooding a multi-tenant CMS was the right call when running an agency. Running that same machinery for a personal site was pure drag.

The mechanics scale down, but the operating bar does not: clear ownership, reproducible tooling, zero click-ops, automated quality gates and explicit performance budgets. A static site generator, a few Sass partials, edge rules in Git and a GitHub Actions pipeline give me a platform that costs nothing to idle, enforces its own release bar on every change and lets me spend my evenings writing code or articles instead of feeding infrastructure.

If you want to inspect the setup or borrow any of the patterns, the full source is in [mzworthington on GitHub](https://github.com/mzworthington/mzworthington).
