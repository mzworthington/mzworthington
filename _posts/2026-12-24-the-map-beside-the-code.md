---
layout: post
title: "The Map Beside the Code"
description: "See the health of your codebase beside the file you're working on. ArchLens maps your architecture, surfaces hotspots and cycles, and lets you edit diagrams you can review in source control."
date: 2026-12-24 05:00:00 +0000
category: open-source
tags:
  - Software Architecture
  - Developer Tools
  - VS Code
  - Architecture as Code
image: /assets/2026-12-24-the-map-beside-the-code/cover.png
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
---
 
Before I change a piece of code, I want to know what depends on it, how often it changes and whether it's already a source of trouble.
 
As an engineering leader who still builds, I want that visibility for my teams as much as for myself. If it takes a separate tool and a detour, most of us won't look. I described the same problem with portals in [Why Most Internal Developer Platforms Stall](/blog/guides/why-most-internal-developer-platforms-stall).
 
In [Making Software Architecture a Living Picture](/blog/open-source/making-software-architecture-a-living-picture), I introduced ArchLens, which scans a repository and draws its architecture. But I still had to leave the editor to see it. So I built my first IDE extension.
 
<!--more-->
 
## Your codebase, as a map
 
**ArchLens IDE companion** puts a map of your system beside the source. It follows the file you have open, lets you drill from systems into their parts, and jumps from the map back to the code. You can find your way around without holding the whole structure in your head.
 
It also shows where to look first:
 
- **Dependency cycles** appear on the map and in Problems.
- **Hotspots** are files that are both complex and frequently changed. The score multiplies the two, each scaled against the rest of the scanned code, so it ranks your code against itself. It isn't a universal grade.
- **Churn, authors and ownership** show how a system has been changing and who has been changing it.

That is useful before a risky change, when someone new joins, or when a team is choosing what to refactor next. A score doesn't make the decision. It tells you where to start the conversation.
 
[![TraceLens trend cards for hotspot score, churn, authors and complexity](/assets/2026-12-24-the-map-beside-the-code/editor-tracelens.png)](/assets/2026-12-24-the-map-beside-the-code/editor-tracelens.png)
 
## Try it
 
Install from the [Marketplace](https://marketplace.visualstudio.com/items?itemName=mzworthington.archlens-ide-companion), or from [Open VSX](https://open-vsx.org/extension/mzworthington/archlens-ide-companion) for editors such as Cursor and VSCodium.
 
1. Trust the workspace and run **ArchLens: Open architecture map**.
2. If there's no map yet, choose **Generate from workspace** and pick the whole workspace, a folder or specific files. When hotspot analysis is on, confirm or change the git lookback days.
3. Select a system to see its TraceLens metrics. Hotspot analysis is on by default and starts at the last three months of git history.
 
It scans TypeScript, JavaScript, C#, Python, Go, Java, Terraform and Pulumi.
 
[![Generate diagram from workspace, asking for a scope](/assets/2026-12-24-the-map-beside-the-code/editor-generate.png)](/assets/2026-12-24-the-map-beside-the-code/editor-generate.png)
 
## Draw it, not just generate it
 
A scan gives you a starting point. The team knows things the code can't say, so the map is a full editor. Add a component from **Catalog**, drag systems, connect them, and create child diagrams to take the next level of detail.
 
Every change is written to plain YAML, the BlueprintSpec, in `.archlens/blueprints/`. Edit the canvas and the file changes. Save the file and the canvas redraws.
 
That means architecture changes show up in source control. A new component or dependency is a change in a diff, which your team can review alongside the code that caused it.
 
When you need the diagram somewhere else, copy what's on screen as Mermaid, or export a PNG or SVG.
 
[![BlueprintSpec YAML open beside the architecture map](/assets/2026-12-24-the-map-beside-the-code/editor-beside-yaml.png)](/assets/2026-12-24-the-map-beside-the-code/editor-beside-yaml.png)
 
## What I got wrong first
 
My first version put the whole web app into one webview. It was slow, awkward to move around and barely connected to the open file. I pulled the navigation and panels out around the map, while keeping one shared canvas so the editor and web app don't drift apart.
 
I also got writing to the repository wrong. A generated map is a reading of the code, and committing it can make it look like an agreed design. For a while I kept generated diagrams in the extension's private storage. That was a useful first cut, not the destination.
 
They now live in the repository, where a change can be seen and reviewed before anyone commits it. The rule is that nothing is written unless you ask: opening a map doesn't scan or write, and nothing is committed for you. In an untrusted workspace, ArchLens doesn't read the folder at all.
 
## Not there yet
 
Rust scanning, Mermaid import, ChaosLens, AdviceLens and live sharing aren't in the editor. The map also doesn't flag when source has moved on, so regenerate when you need a fresh reading. The [roadmap](https://github.com/mzworthington/archlens/blob/main/docs/plans/editor-parity-roadmap.md) has the plan.
 
Usage tracking is off unless you opt in. The [privacy notice](https://archlens.dev/privacy) says what is sent.
 
Try it on a real codebase and tell me what it gets right, what it misses and whether the hotspots match the places your team already worries about. The [editor guide](https://github.com/mzworthington/archlens/blob/main/docs/guide/vscode.md) and [source](https://github.com/mzworthington/archlens) are open.
 