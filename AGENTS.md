# Agent Handshake

Standards and lifecycle agents live in `~/.agents` ([Waykit](https://github.com/mzworthington/waykit)).

Start from `~/.agents/AGENTS.md`. Do not bulk-read philosophy, SOPs, or skills. Do not copy the kit routing table into this file.

## Project notes

- Public site is Jekyll (GitHub Pages) at the repo root (`mise.toml`: Ruby + Node).
- Cloudflare Pages/Pulumi lives under `infra/cloudflare`.
- Conventional commit-msg: `.githooks/commit-msg` (`git config core.hooksPath .githooks` once per clone).

## Toolchain

Declared in `mise.toml`. Serve locally with `bin/serve.sh` after `bin/bootstrap.sh`.

MCP: kit `default` in `.cursor/mcp.json`, including the public build monitor at `https://monitor.mzworthington.co.uk/mcp`. Do not stack Cloudflare or PostHog onto that file. For live CF work, `wk mcp cloudflare-ops --project`. For PostHog, `wk mcp posthog --project`. Then restore `wk mcp default --project`.

Before handover of infra changes: `cd infra/cloudflare && pnpm install && pnpm typecheck` (and `pulumi preview` with stack selected when credentials are available).
