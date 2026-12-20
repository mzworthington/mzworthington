---
layout: post
title: "The Map Beside the Code"
description: "The first IDE extension I've built. ArchLens shows the map beside the file in VS Code and in editors that install from Open VSX, and generate stores the blueprint outside the repository."
date: 2026-12-27 09:00:00 +0000
category: open-source
tags:
  - Software Architecture
  - Developer Tools
  - VS Code
  - Architecture as Code
image: /assets/2026-12-27-the-map-beside-the-code/cover.png
image_alt: "Extension development host with the Systems tree, a container map showing Cycle Detected, and TraceLens hotspot, churn and author cards"
code: https://github.com/mzworthington/archlens
install: https://marketplace.visualstudio.com/items?itemName=mzworthington.archlens-ide-companion
install_openvsx: https://open-vsx.org/extension/mzworthington/archlens-ide-companion
demo: https://archlens.dev
tech:
  - TypeScript
  - VS Code
  - React
  - Tree-sitter
mermaid: true
section_nav: true
---

An accurate architecture diagram that nobody opens is nearly as useless as a wrong one.

I've watched it happen with service catalogues, runbooks and dashboards. The page exists. It sits one step away from the file someone is already in. Under pressure, nobody takes the step. I wrote about the same failure in [Why Most Internal Developer Platforms Stall](/blog/guides/why-most-internal-developer-platforms-stall): on-call engineers skip the portal and ask in chat who owns the failing service.

[ArchLens](/blog/open-source/making-software-architecture-a-living-picture) generates that picture from the repository. I still had to leave the editor to look at it.

**This is the first IDE extension I've built.** I had never shipped into the VS Code ecosystem. Some of what follows I got wrong.

<!--more-->

## What it is today

**ArchLens IDE companion** runs in VS Code and in editors that install from Open VSX. It shows the BlueprintSpec map next to the source, follows the file you have open, jumps from a system to its code, and reports a dependency cycle in Problems. TraceLens and Workspace display sit in the Activity Bar. Git forensics (hotspot score, churn, authors) stays off until you opt in. Usage tracking stays off until you opt in as well. You can copy the systems on screen as Mermaid, export a PNG or SVG and leave for the canvas with **Open ArchLens App**.

The same package is on [Open VSX](https://open-vsx.org/extension/mzworthington/archlens-ide-companion). That listing's **Install** menu names Antigravity, Cursor, Kiro, Positron, VS Code Insiders, VSCodium and Windsurf. Those editors search Open VSX. VS Code still installs from the [Marketplace](https://marketplace.visualstudio.com/items?itemName=mzworthington.archlens-ide-companion).

[![Open VSX listing for ArchLens IDE companion, version 0.3.2406](/assets/2026-12-27-the-map-beside-the-code/open-vsx-listing.png)](/assets/2026-12-27-the-map-beside-the-code/open-vsx-listing.png)

[![Open VSX Install menu listing Antigravity, Cursor, Kiro, Positron, VS Code Insiders, VSCodium and Windsurf](/assets/2026-12-27-the-map-beside-the-code/open-vsx-install.png)](/assets/2026-12-27-the-map-beside-the-code/open-vsx-install.png)

It is a **read-only preview**. You can drag a node. You cannot edit, simulate or share from the editor yet. The canvas at [archlens.dev](https://archlens.dev) still does those.

[![Systems tree beside a container map showing Cycle Detected, with TraceLens hotspot, churn and author cards](/assets/2026-12-27-the-map-beside-the-code/editor-map.png)](/assets/2026-12-27-the-map-beside-the-code/editor-map.png)

## Four constraints

Four rules held. I learned the second by breaking it.

1. **One canvas.** A diagram widget written for the extension would match the web canvas on day one and drift after that. Layout, drill-down and TraceLens would diverge, and two people reviewing the same system would be looking at different tools.
2. **Nothing reaches the repository without an explicit, reviewed action.** A scan reads a folder. If it writes YAML into `blueprints/`, the next commit contains an architecture change nobody chose.
3. **An untrusted folder stays unread.** Restricted Mode exists because a workspace can be hostile. An extension that walks the tree on activation ignores that.
4. **The listing is the build I compiled.** The Marketplace and the repository have to agree about what shipped.

## The decision I got wrong first

The first version of generate scanned the code and offered to write a blueprint into the repo. There was a review step. I thought that was enough.

It wasn't. A generated map is a reading. Commit it into `blueprints/` and the next person treats it as the architecture.

I moved the generated YAML into the extension's own storage. **Clear generated diagrams** deletes that copy. Anything you committed stays. I wrote the second constraint after I had already broken it.

Storage is the right place for that MVP. Generate can read the folder and draw a map, and the next commit still contains only what someone chose.

I still want BlueprintSpec in the editor. You should be able to create one, share it and work on it with someone else. Generate writing the file was too early. The later slices make the YAML already in the folder the default map, let you edit it beside the code and share a room. The repository changes when you commit.

Git history got a smaller version of the same cut. Reading a year of commits made generate slow, so forensics is off unless `archlens.forensics.enabled` is on. `archlens.forensics.sinceDays` defaults to `365`. Turn the setting on, then generate again.

Tracking uses the same cut. `archlens.telemetry.enabled` ships off. Host telemetry must also be on. Restricted Mode never starts tracking. A consented event goes to PostHog Cloud EU and carries no path, repository name, source, YAML or git author. The [privacy notice](https://archlens.dev/privacy) names what is sent and how to turn it off.

[![ArchLens settings with forensics enabled, a 365-day lookback, the blueprints folder and the light theme](/assets/2026-12-27-the-map-beside-the-code/editor-settings.png)](/assets/2026-12-27-the-map-beside-the-code/editor-settings.png)

With forensics on and a fresh generate, TraceLens shows hotspot score, churn, authors and complexity for the system you selected.

<div class="figure-pair">
<a href="/assets/2026-12-27-the-map-beside-the-code/editor-tracelens.png"><img src="/assets/2026-12-27-the-map-beside-the-code/editor-tracelens.png" alt="TraceLens trend cards for hotspot score, churn, authors and complexity"></a>
<a href="/assets/2026-12-27-the-map-beside-the-code/editor-heuristics.png"><img src="/assets/2026-12-27-the-map-beside-the-code/editor-heuristics.png" alt="TraceLens metrics for complexity, source lines, churn, authors and ownership"></a>
</div>

## One canvas, hosted beside the file

The first build put the whole of ArchLens in one webview. It was hard to move around, it barely connected to the file you had open, and it was very slow.

I pulled pieces out one at a time. The Systems tree came out first, as a normal VS Code view. Then Workspace display. Then TraceLens. Then **Reveal node in ArchLens** and **Code**, so the open file and the selected system could find each other. Workspace display and TraceLens are still webviews, only in their own panels. I want to look again at native views for those. A webview was the way to get them out of the map. It is not the last word on how they should be built.

The map stays the Canvas preview, compiled into the package and loaded in a webview. The extension host turns off editing, properties, ChaosLens, AdviceLens and live share, and the map carries a **Read-only preview** banner.

[![BlueprintSpec YAML open beside the architecture map](/assets/2026-12-27-the-map-beside-the-code/editor-beside-yaml.png)](/assets/2026-12-27-the-map-beside-the-code/editor-beside-yaml.png)

```mermaid
flowchart TB
  subgraph IDE [VS Code]
    Commands[Commands, Systems, Problems]
    Storage[Extension storage]
  end
  subgraph Package [app/packages/vscode]
    Port[EditorHost adapter]
    Shell[Webview shell]
  end
  subgraph Shared [Shared packages]
    Preview[Canvas preview]
    Analysis["@archlens/analysis"]
    Core["@archlens/core BlueprintSpec"]
  end
  Commands --> Port
  Port --> Analysis
  Analysis --> Core
  Port --> Storage
  Shell --> Preview
  Preview --> Core
```

Open, generate and reveal call an `EditorHost` port: is the workspace trusted, which folder is in scope, where a generated file is written, how the diagram is shown. The VS Code API sits in the adapter. Tests pass a fake host. A manifest test locks the command names, the Restricted Mode sentence, and the absence of a setting that would let generate scan in silence.

In Restricted Mode the extension says `ArchLens does not read this folder until the workspace is trusted.` and stops.

The scan reads TypeScript, JavaScript, C#, Python, Go, Java, Terraform and Pulumi. `@archlens/core` already maps Rust, and the grammar ships in the package. The editor's language list drops `.rs` files. That is on the roadmap.

The Marketplace listing is public. There is no hidden sandbox. Default **Install** gets the stable build. VS Code also shows **Install Pre-Release Version** for the newer pre-release. Open VSX publishes that same stable build after the Marketplace approval. Open VSX `latest` is the highest version, so that listing does not carry the odd Marketplace pre-release patch.

## A known problem

This breaks the second constraint.

**Open architecture map** reads `blueprints/` in the workspace and the copy in extension storage. When the same relative path exists in both, the map shows the stored copy. A blueprint you already committed can lose to a generated one.

The committed file has to win. That is the first slice that touches the file.

## Parity with the canvas

The editor should cover the canvas jobs that start from an open folder. Three rules hold while it gets there.

- **YAML BlueprintSpec stays the file you edit.** Mermaid stays a copy of the systems on screen.
- **A write to disk waits for an explicit choice.**
- **Catalog publish, estate compose, `validate` and `diff` stay on the CLI.**

| Capability | Web canvas | Editor today | Slice |
| --- | --- | --- | --- |
| View the map, drill into child diagrams | Yes | Yes | Shipped |
| Open the source file for a system | n/a | Yes | Shipped |
| TraceLens (hotspots, churn, authors) | Yes | Yes, forensics opt-in | Shipped |
| Cycle detection in Problems | n/a | Yes | Shipped |
| Opt-in usage tracking | Yes (PostHog Cloud EU) | Yes, `archlens.telemetry.enabled` opt-in | Shipped |
| Open VSX listing | n/a | Published | Shipped |
| Committed blueprint always wins | n/a | No (known problem) | 2 |
| Open the blueprint YAML beside the map | n/a | Partial | 2 |
| Scan on request, including Rust | Yes (CLI) | Partial | 3 |
| Stale-map marker when source changes | n/a | No | 3 |
| Edit the diagram | Yes | No | 4 |
| Import Mermaid with conflict preview | Yes | No | 4 |
| Commit with the user-gated flow | Yes | No | 4 |
| ChaosLens and AdviceLens | Yes | No | 5 |
| Live share | Yes | No | 6 |

Tracking is in the editor. Consent is separate from Canvas. Nothing is sent while `archlens.telemetry.enabled` is off, or while host telemetry is off. The Open VSX listing is published. The payload rules, the privacy notice and the listing plan are in the [editor parity roadmap](https://github.com/mzworthington/archlens/blob/main/docs/plans/editor-parity-roadmap.md).

From there the table is the plan. You can already open BlueprintSpec YAML as a file beside the map. Slice 2 adds **Open blueprint** and makes the workspace file win over extension storage. **Write blueprint** is how generated YAML enters the repository. A trusted folder can then edit the diagram and commit it. ChaosLens and AdviceLens run on the open map. **Share live diagram** starts a room whose working copy is the `SystemSchema`: nodes, dependencies, `entityRef` and layout. TraceLens and ChaosLens stay on the window that computed them. The repository changes when someone commits.

The Marketplace listing and the Open VSX listing now ship the same stable build. JetBrains, Visual Studio and Neovim still wait.

## Open it next to the file

Trust the workspace and run **ArchLens: Open architecture map**. **Generate diagram from workspace** asks for **Whole workspace**, **This folder** or **Custom files**, then stores the result for this workspace. Dismiss the picker and nothing is written.

[![Command Palette filtered to ArchLens, with Open architecture map selected](/assets/2026-12-27-the-map-beside-the-code/editor-commands-palette.png)](/assets/2026-12-27-the-map-beside-the-code/editor-commands-palette.png)

[![Generate diagram from workspace, asking for Whole workspace, This folder or Custom files](/assets/2026-12-27-the-map-beside-the-code/editor-generate.png)](/assets/2026-12-27-the-map-beside-the-code/editor-generate.png)

If you build with VS Code, or with an editor that searches Open VSX, I want to know whether it holds up on a real codebase. If you've shipped extensions, tell me what I missed. The [editor guide](https://github.com/mzworthington/archlens/blob/main/docs/guide/vscode.md) covers what ships today. The source is [github.com/mzworthington/archlens](https://github.com/mzworthington/archlens).
