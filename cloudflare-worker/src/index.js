/**
 * Radar Ticker — Cloudflare Worker (personal-use Upstox quote proxy)
 *
 * Required Worker secrets/vars:
 *   UPSTOX_ANALYTICS_TOKEN (secret)
 *   UPSTOX_INSTRUMENT_KEYS (secret or variable; JSON object mapping app symbols to
 *     Upstox instrument_key values, e.g. {"NIFTY":"NSE_INDEX|Nifty 50",...})
 *   ALLOWED_ORIGIN (variable; exact GitHub Pages origin)
 *
 * GET /api/health
 * GET /api/quotes
 */
const json = (data, status = 200, origin = "*") => new Response(JSON.stringify(data), {
  status, headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, OPTIONS",
    "access-control-allow-headers": "Content-Type"
  }
});

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "";
    const corsOrigin = allowed && origin === allowed ? allowed : (allowed ? "null" : "*");
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      "access-control-allow-origin": corsOrigin,
      "access-control-allow-methods": "GET, OPTIONS",
      "access-control-allow-headers": "Content-Type",
      "access-control-max-age": "86400"
    }});
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return json({ ok: true, provider: "Upstox", mode: "personal-use" }, 200, corsOrigin);
    if (url.pathname !== "/api/quotes") return json({ error: "Not found" }, 404, corsOrigin);
    if (allowed && origin && origin !== allowed) return json({ error: "Origin not allowed" }, 403, corsOrigin);
    if (!env.UPSTOX_ANALYTICS_TOKEN || !env.UPSTOX_INSTRUMENT_KEYS) {
      return json({ error: "Worker is missing UPSTOX_ANALYTICS_TOKEN or UPSTOX_INSTRUMENT_KEYS." }, 503, corsOrigin);
    }
    let instruments;
    try { instruments = JSON.parse(env.UPSTOX_INSTRUMENT_KEYS); }
    catch { return json({ error: "UPSTOX_INSTRUMENT_KEYS must be valid JSON." }, 500, corsOrigin); }
    const keys = Object.entries(instruments).filter(([, key]) => typeof key === "string" && key.trim());
    if (!keys.length) return json({ error: "No instrument keys configured." }, 503, corsOrigin);
    const instrumentKeys = keys.map(([, key]) => key);
    const endpoint = "https://api.upstox.com/v2/market-quote/quotes?instrument_key=" +
      instrumentKeys.map(encodeURIComponent).join("%2C");
    const upstream = await fetch(endpoint, { headers: {
      "Accept": "application/json",
      "Authorization": `Bearer ${env.UPSTOX_ANALYTICS_TOKEN}`
    }});
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return json({ error: payload?.errors?.[0]?.message || payload?.message || "Upstox quote request failed", upstreamStatus: upstream.status }, upstream.status, corsOrigin);
    const byInstrument = payload.data || {};
    const quotes = {};
    for (const [symbol, key] of keys) {
      const q = byInstrument[key] || Object.values(byInstrument).find(x => x.instrument_token === key);
      if (!q) continue;
      quotes[symbol] = {
        price: Number(q.last_price),
        change: Number(q.net_change),
        close: Number(q.last_price) - Number(q.net_change || 0),
        volume: q.volume ?? null,
        lastTradeTime: q.last_trade_time ?? null,
        exchangeTimestamp: new Date().toISOString()
      };
    }
    return json({ provider: "Upstox", fetchedAt: new Date().toISOString(), quotes }, 200, corsOrigin);
  }
};
