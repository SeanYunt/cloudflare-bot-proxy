# cloudflare-bot-proxy

A Cloudflare Worker that proxies chat requests to Anthropic's Claude API on behalf of registered client websites. Business owners supply their own Anthropic API key — you operate the infrastructure.

## Architecture

```
Client website  →  Cloudflare Worker (api.blackdiamondconsulting.ai)  →  Anthropic API
                        ↑
                maps site_id → client's API key
                enforces domain allowlist
                rate limits per site
```

### Your role vs. the business owner's role

|  | You (operator) | Business owner (client) |
|---|---|---|
| Runs | The Cloudflare Worker | Their website |
| Pays | Cloudflare (near zero) | Anthropic (their own account) |
| Knows | `ADMIN_SECRET`, `ENCRYPTION_KEY` | Nothing about the infrastructure |

---

## First-time deployment

```bash
npm install
wrangler login                        # one-time browser OAuth to your CF account
wrangler kv:namespace create SITES   # paste the returned IDs into wrangler.toml
wrangler secret put ADMIN_SECRET     # strong password — gates client registration
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))" | wrangler secret put ENCRYPTION_KEY
npm run deploy
```

`ENCRYPTION_KEY` is a 32-byte random master key used to encrypt each client's Anthropic API key at rest with AES-256-GCM (unique key per site via HKDF-SHA256).

### DNS (Cloudflare dashboard → blackdiamondconsulting.ai → DNS)

| Type | Name | Content | Proxy status |
|------|------|---------|--------------|
| AAAA | api  | 100::   | Proxied (orange cloud) |

---

## Onboarding a new client

Run once per client. Use their Anthropic API key and their website's domain:

```powershell
Invoke-RestMethod -Method POST -Uri "https://api.blackdiamondconsulting.ai/admin/register" `
  -Headers @{ "Authorization" = "Bearer YOUR_ADMIN_SECRET"; "Content-Type" = "application/json" } `
  -Body '{
    "domain": "acme-electric.com",
    "api_key": "sk-ant-THEIR_KEY",
    "system_prompt": "You are a helpful assistant for Acme Electric..."
  }'
```

Returns:

```json
{
  "site_id": "a1b2c3d4",
  "embed": "<script src=\"https://api.blackdiamondconsulting.ai/widget.js?site=a1b2c3d4\" async></script>"
}
```

Hand the embed snippet to the client. They paste it into their website's `<body>` once. Done.

---

## How it scales

Each registered site is an entry in Cloudflare KV:

```
SITES (KV namespace)
├── f2f67fa6  →  { domain: "localhost",        api_key_enc: "<encrypted>", system_prompt: "BluePipe Plumbing..." }
├── a1b2c3d4  →  { domain: "acme-electric.com", api_key_enc: "<encrypted>", system_prompt: "Acme Electric..." }
└── e5f6g7h8  →  { domain: "bestplumber.com",   api_key_enc: "<encrypted>", system_prompt: "Best Plumber..." }
```

- Each client's Anthropic charges go to **their own account**
- One `ADMIN_SECRET` gates registration — clients never see it
- The Worker enforces that requests only come from the registered domain

---

## API endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/chat` | none | Proxy a chat message to Anthropic |
| POST | `/admin/register` | Bearer ADMIN_SECRET | Register a new client site |
| GET  | `/widget.js?site=ID` | none | Serve the embeddable chat widget |

### POST /chat

```json
{
  "site_id": "a1b2c3d4",
  "messages": [
    { "role": "user", "content": "How much for a toilet install?" }
  ]
}
```

### POST /admin/register

```json
{
  "domain": "acme-electric.com",
  "api_key": "sk-ant-...",
  "system_prompt": "You are a helpful assistant for Acme Electric...",
  "model": "claude-haiku-4-5-20251001"
}
```

`model` is optional — defaults to `claude-haiku-4-5-20251001`.

---

## Re-deploying changes

```bash
npm run deploy
```

## Local development

```bash
npm run dev   # runs at http://localhost:8787
```

Note: KV reads/writes work locally. Register a test site with `domain: "localhost"` for local testing.
