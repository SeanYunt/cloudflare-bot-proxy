# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # local dev server via wrangler dev
npm run deploy   # deploy to Cloudflare Workers via wrangler deploy
```

Secrets are managed outside the codebase:
```bash
wrangler secret put ADMIN_SECRET
wrangler secret put ENCRYPTION_KEY
# Generate ENCRYPTION_KEY: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

There is no test suite.

## Architecture

Single Cloudflare Worker (`src/index.js`) that acts as a multi-tenant proxy between embeddable chat widgets and the Anthropic Claude API.

**Routes:**
- `POST /chat` — receives `{ site_id, messages }`, validates origin, rate-limits by IP, decrypts the site's API key, and proxies to Anthropic. Caps responses at `max_tokens: 1024`.
- `POST /admin/register` — bearer-token protected; stores a new site config in KV, returns a `site_id` and embed `<script>` tag.
- `GET /widget.js` — serves a self-contained inline chat widget script (JS string, no bundler). Cached 5 minutes (`Cache-Control: public, max-age=300`).
- `OPTIONS *` — CORS preflight; allows `Content-Type` and `Authorization` headers.

**KV namespace `SITES`:**  
Keys are short 8-char `site_id` UUIDs (`crypto.randomUUID().slice(0,8)`). Values are JSON objects: `{ domain, api_key_enc, system_prompt, model, created }`.  
Rate-limit counters share the same namespace with keys `rate:{ip}:{site_id}`, TTL 1 hour, limit 20 req/hr. Default model is `claude-haiku-4-5-20251001` (constant `DEFAULT_MODEL`).

**Encryption (HKDF + AES-256-GCM):**  
`ENCRYPTION_KEY` is a 32-byte base64 master secret. Each site's Anthropic API key is encrypted with a unique AES-256-GCM key derived via `HKDF-SHA256(master, salt=site_id, info="bot-proxy-site-key")`. The stored ciphertext format is `base64(12-byte-IV || GCM-ciphertext+tag)`. Compromising one site's ciphertext cannot decrypt any other site's key.

**Origin validation:** `originMatchesDomain()` checks that the request `Origin` header matches the site's registered `domain` exactly or as a subdomain. Requests with a non-matching origin get a 403 before rate-limit or decryption runs.

**Widget:** `buildWidgetScript(apiBase)` returns a self-contained IIFE that injects a floating chat button and panel into the embedding page. It reads `site_id` from its own `src` URL query string (`?site=<id>`) and maintains conversation history in memory (lost on page reload). The widget is embedded as `<script src="https://<worker>/widget.js?site=<site_id>" async></script>`.

**Deployment target:** `api.blackdiamondconsulting.ai/*` (see `wrangler.toml`).
