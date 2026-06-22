# White-Labeled AI Chat for Agencies
## A Done-For-You Reseller Program from Black Diamond Consulting

---

## The Opportunity

Your clients are asking for AI chat. They've seen it on competitor sites. They don't know how to set it up, they don't want to manage it, and they definitely don't want to debug it at 11pm on a Friday. That's the part where you come in — and where BDC makes it effortless.

BDC deploys a secure, white-labeled Claude-powered chat assistant for your clients and manages it on your behalf. You brand it with their name and voice, resell it at your own margin, and BDC handles everything under the hood: the AI engineering, the safety layer, and uptime monitoring.

The integration is one script tag. The margin is real. The risk is minimal.

---

## The Problem You're Currently Being Handed

When a client's AI chatbot goes wrong, they call whoever set it up.

Generic chatbot setups fail in predictable ways:

- **Off-script**: McDonald's support bot went viral for answering coding questions. Generic setup, public embarrassment for the person who deployed it. ([Fast Company](https://www.fastcompany.com/91532091/mcdonalds-ai-bot-didnt-go-rogue))
- **Unauthorized promises**: United's chatbot committed to a refund the company never authorized. The customer pushed the bot into making a binding statement. ([View from the Wing](https://viewfromthewing.com/scott-kirby-promised-me-a-refund-and-uniteds-ai-chatbot-fell-for-it/))
- **Data leakage**: Bots deployed without isolation can reveal their instructions, other customers' conversations, or internal business context they were never meant to share.

BDC prevents all three categories before the bot goes live. If you're putting your name on it, it should be hardened before it ships.

---

## What BDC Deploys

A hosted AI chat proxy running on Cloudflare's global edge network. Your client gets a chat widget that:

- Introduces itself with the client's business name and voice
- Knows the client's services, pricing, hours, and edge cases — written specifically for them
- Is hardened against prompt injection, jailbreaks, and instruction extraction
- Is domain-locked so it only runs on the client's site
- Logs usage metrics (request volume, token counts) for monthly reporting; detailed user intent and goal conversion tracking available as an additional analytics integration

**The client's entire integration is one line of HTML:**

```html
<script src="https://api.blackdiamondconsulting.ai/widget.js?site=CLIENT_SITE_ID" async></script>
```

---

## How It Works for You

```
You bring the client → BDC deploys → One script tag goes live → You forward monthly analytics
```

**Step 1 — You bring the client**
Tell BDC the client's business, services, tone, and what the bot should and shouldn't do. A short intake form. No technical knowledge required from you.

**Step 2 — BDC deploys in 48 hours**
BDC engineers the system prompt, configures the safety layer, sets up analytics, and tests it. You review and approve before anything goes live.

**Step 3 — The script tag goes live**
You or the client drops one line into their site. The bot is live. BDC monitors uptime and responds to incidents. You forward the monthly analytics report.

---

## The Margin Math

You pay BDC a flat fee. You charge your client whatever makes sense for your market. You keep the difference every month, with no ongoing AI work after the initial deployment.

| | You pay BDC | You charge your client | You keep |
|---|---|---|---|
| **Setup** | $500 | $750 – $1,500 | $250 – $1,000 |
| **Monthly** | $50 / mo | $100 – $200 / mo | $50 – $150 / mo |

Ten clients = **$500 – $1,500 / month in recurring revenue**. No ongoing AI work. No infrastructure to manage. No 3am pages.

---

## What BDC Handles

**System prompt engineering**
Written specifically for the client's business, role, and risk profile — not a template. This is where most generic setups fail and where BDC's security background makes the difference.

**Jailbreak and injection protection**
Hardened against the attacks that make bots go off-script, reveal their instructions, or make unauthorized promises. Tested before deployment.

**API key isolation**
Each client has their own Anthropic account and API key (see Ownership Model below). Encrypted at rest with a per-client derived key. One client's credentials cannot affect another's — even if a key were compromised.

**Domain locking**
The widget only responds to requests from the client's domain. It cannot be embedded or misused on another site.

**Analytics and reporting**
Usage metrics delivered monthly — request volume and token counts per client. Detailed user intent and goal conversion tracking is available as an additional analytics integration, giving you something concrete to show the client at every check-in.

**Uptime monitoring and incident response**
BDC gets paged for outages. You don't get woken up for infrastructure you didn't build.

---

## The Ownership Model

| | BDC (operator) | You (agency partner) | Your client (business owner) |
|---|---|---|---|
| **Runs** | The Cloudflare Worker | Client relationship, billing | Their website |
| **Pays** | Cloudflare (near zero) | BDC setup + monthly fee | Anthropic (their own account) |
| **Controls** | Infrastructure & security | Pricing, client comms, branding | Their API key, their Anthropic account |
| **Sees** | Site registrations and metadata | Monthly analytics reports | Nothing about the infrastructure |

### Each client has their own Anthropic account

This is intentional and is the core of what makes this model clean:

- **Your billing risk is zero.** Each client's Claude usage charges go to their own Anthropic account and credit card — not yours, not BDC's.
- **Your data liability is minimal.** Conversations flow from the client's domain to their API key. BDC is a pass-through proxy; no conversation content is stored.
- **The client is fully portable.** If they ever want to self-host or switch vendors, their Anthropic account and API key belong to them.

**Client onboarding for API key setup is straightforward:**
1. Client creates a free Anthropic account at [console.anthropic.com](https://console.anthropic.com)
2. Client creates an API key and adds a payment method
3. Client (or you, on their behalf) provides the API key to BDC during intake
4. BDC encrypts and stores it; the client never has to touch it again

Most clients can complete steps 1–3 in under 10 minutes. BDC handles the rest.

---

## Why Claude

Claude (Anthropic) is the leading AI for business applications. Conversational quality, instruction-following, and safety properties are consistently rated best-in-class for customer-facing deployments.

**Cost that makes the math work for your clients:**

| Model | Input | Output | Typical use |
|---|---|---|---|
| **Haiku 4.5** | $1.00 / 1M tokens | $5.00 / 1M tokens | Customer service, Q&A |
| Sonnet 4.6 | $3.00 / 1M tokens | $15.00 / 1M tokens | Complex reasoning |

A typical local business chat interaction costs approximately **$0.001 — one-tenth of a cent.** At 1,000 conversations per month, the client's Anthropic bill is roughly **$1.00**. The value delivered — instant customer responses, 24/7 availability, qualified leads — is worth orders of magnitude more.

> **[VERIFY: confirm current Anthropic pricing at console.anthropic.com/pricing before publishing]**

---

## Market Context

> **[VERIFY: all figures in this section before publishing — source dates and methodology may have changed]**

- Claude has overtaken ChatGPT in enterprise adoption — [VERIFY: 34.4% of businesses now pay for Claude vs. 32.3% for ChatGPT (Ramp AI Index, May 2026)]
- Anthropic crossed [VERIFY: $30 billion annual run rate in April 2026, with 300,000+ business customers]
- Enterprise growth running at [VERIFY: approximately 7× year-over-year]
- [VERIFY: 33 million small businesses in the United States, most with a website, almost none with AI chat]

Local service businesses are the last mile of AI adoption. They need it. They can't set it up themselves. That's the gap this service fills — at your margin.

---

## The Claude Partner Network

> **[FLAG: Verify all claims in this section before publishing or sharing with clients. Partnership status, benefits, investment amounts, and program details should be confirmed directly with Anthropic at claude.com/partners. Do not represent BDC as a certified partner until certification is confirmed.]**

Anthropic launched the Claude Partner Network in [FLAG: verify date and details], backed by a committed investment in partner enablement. Benefits available to certified partners may include co-marketing, technical certification, and co-selling alongside Anthropic on enterprise opportunities.

Joining the Claude Partner Network may position this service as an official Anthropic channel partner — adding credibility and co-marketing leverage as the client roster grows.

Apply at: **claude.com/partners** [FLAG: verify this URL is current and active]

---

## What It Takes to Get Started

To onboard your first client:

1. **Reach out to BDC** — a short conversation about your client base and what you're looking to offer
2. **Submit the intake** — client's business description, services, tone, and API key
3. **Review and approve** — BDC delivers the configured bot for your review before anything goes live
4. **Drop the script tag** — one line on the client's site and the bot is live

**Infrastructure:** `api.blackdiamondconsulting.ai`
**Contact:** sean@blackdiamondconsulting.ai

---

*Built on Cloudflare Workers + Anthropic Claude.*
