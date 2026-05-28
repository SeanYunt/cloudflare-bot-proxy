# AI Chat for Local Businesses
## A Done-For-You Claude Integration Service

---

## The Opportunity

There are **33 million small businesses in the United States**. Most have a website. Almost none have an AI-powered chat assistant on it — not because they don't want one, but because they don't know how to set one up, don't have a developer on staff, and don't want to manage infrastructure.

Meanwhile, the market has shifted decisively:

- **Claude (Anthropic) has overtaken ChatGPT in enterprise adoption** — 34.4% of businesses now pay for Claude vs. 32.3% for ChatGPT (Ramp AI Index, May 2026)
- Anthropic crossed **$30 billion annual run rate** in April 2026, with 300,000+ business customers
- The number of customers spending over $1M/year on Claude **doubled in two months** following Anthropic's Series G in February 2026
- Enterprise growth is running at **approximately 7× year-over-year**

Local service businesses — plumbers, electricians, roofers, lawyers, dentists — are the last mile of this adoption curve. They need AI on their website. They just need someone to do it for them.

That's the business.

---

## What We've Built

A **hosted AI chat proxy** that puts a Claude-powered assistant on any website in under 10 minutes. The business owner gets a branded chat widget. Their customers get instant, accurate answers about services and pricing. The owner pays only for what they use — billed directly to their own Anthropic account.

**The client's entire integration is one line of HTML:**

```html
<script src="https://api.blackdiamondconsulting.ai/widget.js?site=abc123" async></script>
```

This infrastructure is **already built and live** at `api.blackdiamondconsulting.ai`, running on Cloudflare's global edge network.

---

## How It Works

```
Customer browser → Our proxy (Cloudflare edge) → Anthropic API (Claude)
                        ↑
               maps site_id → client's API key
               enforces domain security
               rate limits per client
```

### Ownership Model

|  | Us (operator) | Business owner (client) |
|---|---|---|
| **Runs** | The Cloudflare Worker | Their website |
| **Pays** | Cloudflare (near zero) | Anthropic (their own account) |
| **Controls** | Infrastructure & security | Their API key, system prompt, domain |
| **Sees** | Site registrations | Nothing about the infrastructure |

This separation is intentional and is the core of the business model:

- **We carry zero billing risk.** Each client's Anthropic charges go to their own credit card.
- **We carry zero data liability.** Conversations flow from the client's domain to their API key. We are a pass-through.
- **We carry near-zero infrastructure cost.** Cloudflare Workers pricing is fractions of a cent per request. A client with 1,000 chat sessions/month costs us pennies to serve.

---

## Why Claude

### Quality and Market Position
Claude is the leading choice for business applications. Its conversational quality, instruction-following, and safety properties are consistently rated best-in-class for customer-facing deployments. Enterprise adoption has accelerated past OpenAI's ChatGPT for business use (Ramp AI Index, May 2026).

### Cost That Makes the Math Work

| Model | Input | Output | Typical use case |
|---|---|---|---|
| **Haiku 4.5** | $1.00 / 1M tokens | $5.00 / 1M tokens | Customer service, Q&A |
| Sonnet 4.6 | $3.00 / 1M tokens | $15.00 / 1M tokens | Complex reasoning |

A typical local business chat interaction (50 tokens in, 150 tokens out) costs approximately **$0.001 — one-tenth of a cent.** At 1,000 conversations per month, the client's Anthropic bill is roughly **$1.00**. The value delivered — instant customer responses, 24/7 availability, qualified leads — is worth orders of magnitude more.

### The Claude Partner Network

Anthropic launched the **Claude Partner Network** in March 2026, backed by a committed **$100 million** investment in partner enablement. Benefits available to certified partners include:

- **Co-marketing funding** — joint campaigns and events, available immediately (not gated by revenue thresholds)
- **Claude Certified Architect** credential — first 5,000 partner employees receive free early access to the foundational technical certification
- **Co-selling** — ability to co-sell alongside Anthropic on enterprise opportunities
- **Training and sales enablement** funding

Joining the Claude Partner Network positions this service as an **official Anthropic channel partner** — adding credibility, co-marketing leverage, and a pathway to enterprise co-selling as the client roster grows.

Apply at: **claude.com/partners**

---

## The Business Model

### Revenue
Charge clients a **setup fee** and a **monthly retainer**. The setup covers:

- Anthropic account guidance and API key setup
- Custom system prompt written for their business
- Widget installation on their website
- One month of included support

Monthly retainer covers hosting, security updates, and support. Suggested pricing:

| Tier | Setup | Monthly | Notes |
|---|---|---|---|
| Starter | $299 | $49/mo | 1 domain, standard prompt |
| Pro | $499 | $99/mo | 1 domain, custom prompt + persona |
| Multi-location | $799 | $149/mo | Up to 3 domains, priority support |

### Margins
Our infrastructure cost per client is effectively **$0/month** at current usage levels. Cloudflare Workers runs ~10 million requests/month on the free tier; paid plans start at $5/month and handle hundreds of millions of requests. A roster of 50 clients generates **$2,450–$7,450/month** in recurring revenue against infrastructure costs under **$10/month**.

### Scalability
Each new client is a single command to register. There is no additional infrastructure to provision, no servers to spin up, no database to scale. The system is architecturally unbounded — 5 clients or 5,000 clients run on identical infrastructure.

---

## Competitive Position

| Approach | Setup complexity | Monthly cost to client | API key exposure | Customization |
|---|---|---|---|---|
| **This service** | One script tag | Their own Anthropic bill + our fee | None (server-side) | Full (per-client prompt) |
| DIY browser integration | High (developer needed) | Anthropic API only | Key visible in browser | Full |
| Generic chatbot SaaS (Intercom, Drift) | Medium | $75–$500+/mo | N/A | Limited |
| No chatbot | None | $0 | N/A | None |

The target client is the local business owner who will never DIY a developer integration and is underserved by expensive enterprise SaaS tools. We sit in the gap: **professional quality, local business price point, zero technical burden on the client.**

---

## Why Now

1. **Claude Partner Network is new** (March 2026) — early partners get first access to certifications, co-marketing, and co-selling before the channel becomes crowded.
2. **Local business AI adoption is at the beginning of the curve** — the same businesses that adopted websites in 2005 and Google Ads in 2012 are about to adopt AI chat in 2026.
3. **The infrastructure is built.** This is not a proposal — the proxy is live, the widget works, and the first clients can be onboarded today.

---

## Get Started

To onboard a new client takes one conversation and one command. The demo is live and can be shown to any prospective client at any time from any internet connection.

**Infrastructure:** `api.blackdiamondconsulting.ai`  
**Partner program:** `claude.com/partners`  
**Demo:** Available on request

---

*Built on Cloudflare Workers + Anthropic Claude. Powered by the Claude Partner Network.*
