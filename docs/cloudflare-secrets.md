# Cloudflare hosting: secrets checklist

Companion to [infra/cloudflare/README.md](../infra/cloudflare/README.md). API tokens belong in **Bitwarden** or **GitHub Actions secrets**. Account id, zone id, and the Pages project name are committed in `infra/cloudflare/hosting.yaml`.

Shared CI and hosting bootstrap live in [edge-dns](https://github.com/mzworthington/edge-dns) ([reusable Cloudflare CI](https://github.com/mzworthington/edge-dns/blob/main/docs/reusable-cloudflare-ci.md)). This repo does not keep a copy.

## Architecture

| Layer | Role |
|-------|------|
| **edge-dns** | Zone ownership, nameservers, DNSSEC baselines; shared Actions + bootstrap script |
| **Pulumi** (`infra/cloudflare`) | Pages project, apex + www DNS CNAMEs, `PagesDomain` SSL bindings, Web Analytics, Observatory |
| **CI + Wrangler** | `jekyll build` → `wrangler pages deploy _site` |
| **`_redirects`** | www → apex 301 |

## Bootstrap

Preferred path: secrets in **Bitwarden Secrets Manager** (no `.env`).

```bash
export BWS_ACCESS_TOKEN="..."
export BWS_PROJECT_ID="..."
export PULUMI_STACK=prod
export DOMAIN=mzworthington.co.uk

gh auth login
pulumi login

# edge-dns/cmd on PATH
setup-cloudflare-hosting
```

[`setup-cloudflare-hosting`](https://github.com/mzworthington/edge-dns/blob/main/cmd/setup-cloudflare-hosting) copies the Bitwarden Cloudflare and Pulumi tokens into GitHub Actions and the Pulumi stack.

### BWS project keys

| Key | Required | Notes |
|-----|----------|-------|
| `CLOUDFLARE_API_TOKEN` | yes | See scopes below |
| `PULUMI_ACCESS_TOKEN` | yes | Pulumi Cloud |

`BWS_ACCESS_TOKEN` and `BWS_PROJECT_ID` stay in your shell — they cannot bootstrap themselves.

Then `cd infra/cloudflare && pulumi up`, or merge to `main` for CI.

### Existing zone required

The zone (`DOMAIN=mzworthington.co.uk`) must already be **active** on Cloudflare via [edge-dns](https://github.com/mzworthington/edge-dns). This repo does not create zones or change registrar nameservers.

## Secrets / vars

| Key | Kind | Used by |
|-----|------|---------|
| `CLOUDFLARE_API_TOKEN` | secret | Wrangler + Pulumi |
| `PULUMI_ACCESS_TOKEN` | secret | Pulumi workflow |
| `POSTHOG_TOKEN` | secret | Jekyll production bake (`phc_` project key) |
| `POSTHOG_HOST` | variable | Optional ingest host; defaults to `https://a.mzworthington.co.uk` |

Prefer a **dedicated BWS project** per site. Bootstrap checks `zoneId` in `hosting.yaml` against the zone named by `DOMAIN`.

## API token scopes

- Account → **Cloudflare Pages: Edit**
- Account → **Account Settings: Edit** (Web Analytics)
- Zone → **Zone: Read**
- Zone → **DNS: Edit** (custom domains)
- Zone → **Zone Settings: Edit** (Observatory scheduled tests)

## Cutover from GitHub Pages

1. Bootstrap secrets + `pulumi up` (creates Pages project + apex/www records).
2. Merge CI so Wrangler deploys `_site` on `main`.
3. Verify `https://mzworthington.pages.dev`, then apex and www after DNS/SSL.
4. Disable **GitHub Pages** in repo settings (Settings → Pages → None).

## Health checks

```bash
curl -sI https://mzworthington.pages.dev | head -5
curl -sI https://mzworthington.co.uk | head -5
curl -sI https://www.mzworthington.co.uk | head -5   # expect 301 → apex
curl -sI https://mzworthington.co.uk | grep -i x-github || echo "not GitHub Pages"
```
