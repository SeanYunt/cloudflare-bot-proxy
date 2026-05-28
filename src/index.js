/**
 * Cloudflare Worker — Bot Proxy
 *
 * Routes:
 *   POST /chat            — proxies to Anthropic on behalf of a registered site
 *   POST /admin/register  — registers a new site (returns a site_id + embed snippet)
 *   GET  /widget.js       — serves the embeddable chat widget script
 *   OPTIONS *             — CORS preflight
 *
 * KV namespace binding: SITES
 *   key: site_id  →  JSON { domain, api_key, system_prompt, model, created }
 *
 * Secrets (set via `wrangler secret put`):
 *   ADMIN_SECRET  — bearer token that protects /admin/register
 */

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return preflight();
    }

    if (pathname === '/chat' && request.method === 'POST') {
      return handleChat(request, env);
    }

    if (pathname === '/admin/register' && request.method === 'POST') {
      return handleRegister(request, env);
    }

    if (pathname === '/widget.js' && request.method === 'GET') {
      return serveWidget(request);
    }

    return new Response('Not found', { status: 404 });
  },
};

// ---------------------------------------------------------------------------
// /chat
// ---------------------------------------------------------------------------
async function handleChat(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const { site_id, messages } = body;
  if (!site_id || !Array.isArray(messages)) {
    return json({ error: 'site_id and messages are required' }, 400);
  }

  // Load site config from KV
  const raw = await env.SITES.get(site_id);
  if (!raw) {
    return json({ error: 'Unknown site_id' }, 403);
  }
  const site = JSON.parse(raw);

  // Domain guard — reject if Origin header doesn't match registered domain
  const origin = request.headers.get('Origin') || '';
  if (!originMatchesDomain(origin, site.domain)) {
    return json({ error: 'Origin not allowed' }, 403, origin);
  }

  // Forward to Anthropic
  let anthropicRes;
  try {
    anthropicRes = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'x-api-key': site.api_key,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: site.model || DEFAULT_MODEL,
        max_tokens: 1024,
        system: site.system_prompt,
        messages,
      }),
    });
  } catch (e) {
    return json({ error: 'Failed to reach Anthropic: ' + e.message }, 502, origin);
  }

  if (!anthropicRes.ok) {
    const err = await anthropicRes.json().catch(() => ({}));
    return json({ error: err.error?.message || 'Anthropic error' }, 502, origin);
  }

  const data = await anthropicRes.json();
  return json(
    { reply: data.content[0].text, usage: data.usage },
    200,
    origin
  );
}

// ---------------------------------------------------------------------------
// /admin/register
// ---------------------------------------------------------------------------
async function handleRegister(request, env) {
  const auth = request.headers.get('Authorization') || '';
  if (auth !== `Bearer ${env.ADMIN_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const { domain, api_key, system_prompt, model } = body;
  if (!domain || !api_key) {
    return json({ error: 'domain and api_key are required' }, 400);
  }

  const site_id = crypto.randomUUID().slice(0, 8);
  const workerHost = new URL(request.url).host;

  await env.SITES.put(
    site_id,
    JSON.stringify({
      domain,
      api_key,
      system_prompt: system_prompt || 'You are a helpful assistant.',
      model: model || DEFAULT_MODEL,
      created: Date.now(),
    })
  );

  return json({
    site_id,
    embed: `<script src="https://${workerHost}/widget.js?site=${site_id}" async></script>`,
  });
}

// ---------------------------------------------------------------------------
// /widget.js  — serve the embed script
// ---------------------------------------------------------------------------
function serveWidget(request) {
  const workerOrigin = new URL(request.url).origin;
  const script = buildWidgetScript(workerOrigin);
  return new Response(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=300',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function originMatchesDomain(origin, domain) {
  try {
    const host = new URL(origin).hostname;
    // allow exact match or subdomain  e.g. www.acme.com matches acme.com
    return host === domain || host.endsWith('.' + domain);
  } catch {
    return false;
  }
}

function preflight() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

function json(body, status = 200, origin = '') {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': origin || '*',
    },
  });
}

// ---------------------------------------------------------------------------
// Widget script (inlined so the worker serves it — no separate hosting needed)
// ---------------------------------------------------------------------------
function buildWidgetScript(apiBase) {
  return `
(function () {
  var script = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();
  var siteId = new URLSearchParams(script.src.split('?')[1] || '').get('site');
  if (!siteId) return;

  var API = '${apiBase}/chat';
  var history = [];

  function injectStyles() {
    if (document.getElementById('bp-widget-styles')) return;
    var s = document.createElement('style');
    s.id = 'bp-widget-styles';
    s.textContent = [
      '#bp-launcher{position:fixed;bottom:20px;right:20px;z-index:9999;width:52px;height:52px;border-radius:50%;background:#0b6efd;border:none;cursor:pointer;box-shadow:0 4px 16px rgba(11,110,253,.4);font-size:22px;color:#fff}',
      '#bp-widget{position:fixed;bottom:82px;right:20px;z-index:9999;width:320px;height:420px;background:#fff;border-radius:10px;box-shadow:0 8px 30px rgba(16,24,40,.14);display:flex;flex-direction:column;overflow:hidden}',
      '#bp-widget.hidden{display:none}',
      '#bp-header{background:#0b6efd;color:#fff;padding:12px;font-family:sans-serif;font-weight:600;font-size:14px}',
      '#bp-body{flex:1;padding:12px;overflow-y:auto;background:#f6f8fb;font-family:sans-serif;font-size:13px}',
      '#bp-footer{display:flex;padding:10px;border-top:1px solid #eee;gap:6px}',
      '#bp-input{flex:1;padding:8px;border:1px solid #ddd;border-radius:6px;font-size:13px}',
      '#bp-send{background:#0b6efd;color:#fff;border:none;padding:8px 12px;border-radius:6px;cursor:pointer;font-size:13px}',
      '.bp-msg{margin:6px 0;padding:8px 10px;border-radius:10px;max-width:82%;word-wrap:break-word}',
      '.bp-user{background:#0b6efd;color:#fff;margin-left:auto}',
      '.bp-bot{background:#fff;border:1px solid #e6eef8}',
      '.bp-dots{display:flex;gap:4px;align-items:center;height:16px}',
      '.bp-dots span{width:6px;height:6px;border-radius:50%;background:#6b7280;animation:bp-bounce 1.2s infinite ease-in-out}',
      '.bp-dots span:nth-child(2){animation-delay:.2s}.bp-dots span:nth-child(3){animation-delay:.4s}',
      '@keyframes bp-bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}',
    ].join('');
    document.head.appendChild(s);
  }

  function buildWidget() {
    injectStyles();

    var launcher = document.createElement('button');
    launcher.id = 'bp-launcher';
    launcher.textContent = '💬';
    launcher.title = 'Chat with us';
    document.body.appendChild(launcher);

    var widget = document.createElement('div');
    widget.id = 'bp-widget';
    widget.className = 'hidden';
    widget.innerHTML =
      '<div id="bp-header">Chat with us</div>' +
      '<div id="bp-body"></div>' +
      '<div id="bp-footer"><input id="bp-input" placeholder="Type a message..." /><button id="bp-send">Send</button></div>';
    document.body.appendChild(widget);

    launcher.addEventListener('click', function () {
      widget.classList.toggle('hidden');
      if (!widget.classList.contains('hidden')) {
        document.getElementById('bp-input').focus();
        if (!document.getElementById('bp-body').children.length) {
          addMsg('bot', 'Hi! How can I help you today?');
        }
      }
    });

    document.getElementById('bp-send').addEventListener('click', sendMsg);
    document.getElementById('bp-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') sendMsg();
    });
  }

  function addMsg(role, text) {
    var body = document.getElementById('bp-body');
    var el = document.createElement('div');
    el.className = 'bp-msg bp-' + role;
    el.textContent = text;
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
    return el;
  }

  function addTyping() {
    var body = document.getElementById('bp-body');
    var el = document.createElement('div');
    el.className = 'bp-msg bp-bot';
    el.innerHTML = '<div class="bp-dots"><span></span><span></span><span></span></div>';
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
    return el;
  }

  function sendMsg() {
    var input = document.getElementById('bp-input');
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    addMsg('user', text);
    history.push({ role: 'user', content: text });

    var thinking = addTyping();
    document.getElementById('bp-send').disabled = true;

    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ site_id: siteId, messages: history }),
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        thinking.remove();
        if (data.error) throw new Error(data.error);
        history.push({ role: 'assistant', content: data.reply });
        addMsg('bot', data.reply);
      })
      .catch(function (e) {
        thinking.remove();
        addMsg('bot', 'Sorry, something went wrong. Please try again.');
        console.error('[bot-proxy]', e);
      })
      .finally(function () {
        document.getElementById('bp-send').disabled = false;
        document.getElementById('bp-input').focus();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildWidget);
  } else {
    buildWidget();
  }
})();
`.trim();
}
