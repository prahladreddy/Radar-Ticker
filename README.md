# Radar Ticker

A responsive, installable-web-app-ready LED-style information ticker built with React and Vite.

## Features
- Dot-matrix inspired display with LED glow
- Markets, clock/weather, cricket and custom ticker modes
- Responsive mobile and desktop layout
- Fullscreen display mode
- Brightness, night dimming and ticker speed controls
- Demo data is explicitly labelled; no false live-data claims

## Run locally
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
The GitHub Actions workflow builds the Vite app and publishes the `dist` directory to GitHub Pages on pushes to `main`.

Enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository if Pages is not already enabled.

## Live data
Market, weather and cricket values are demo placeholders. Connect authorised data providers before using this as a live financial or sports information service.

## Personal Upstox live quotes (optional)

Radar Ticker can read **your own** Upstox market data through a Cloudflare Worker. The GitHub Pages frontend never receives your Upstox token.

### 1. Create an Upstox Analytics Token
1. Sign in to Upstox Developer Apps.
2. Open the **Analytics** tab and generate an Analytics Token.
3. Treat it like a password. Do not put it in this repository, GitHub Pages, browser code, or a public issue.

The Analytics Token is read-only, intended for market-data access, and documented as valid for one year. Upstox permits personal/private use; it prohibits showing or redistributing this data to other users. This deployment is therefore for your own private display only.

### 2. Deploy the Worker
1. Create a Cloudflare account and a Worker named `radar-ticker-quotes`.
2. Deploy the contents of `cloudflare-worker/src/index.js` as the Worker entry point.
3. In Worker **Settings → Variables and Secrets**, add:
   - Secret `UPSTOX_ANALYTICS_TOKEN`: your Analytics Token.
   - Variable `UPSTOX_INSTRUMENT_KEYS`: JSON mapping Radar Ticker symbols to exact Upstox instrument keys.
   - Variable `ALLOWED_ORIGIN`: `https://prahladreddy.github.io`.
4. Example mapping format (replace every value with the exact key from Upstox's instrument master; do not guess):
   ```json
   {
     "NIFTY": "NSE_INDEX|<exact Nifty 50 instrument key>",
     "SENSEX": "BSE_INDEX|<exact Sensex instrument key>",
     "SILVER": "NSE_EQ|<exact Silver ETF instrument key>",
     "PRISMOYO": "NSE_EQ|<exact PRISM OYO instrument key>",
     "RELIANCE": "NSE_EQ|<exact Reliance instrument key>"
   }
   ```
5. Save and deploy. The Worker exposes `/api/health` and `/api/quotes`.

### 3. Connect the website
Open Radar Ticker → Settings → paste your Worker URL (for example `https://radar-ticker-quotes.<your-subdomain>.workers.dev`) → **Save quote connection**.

The UI polls the private quote proxy every five seconds. If the Worker is not configured, the site stays in demo mode. The API's quote timestamps are exchange/provider timestamps where available; a successful HTTP response alone does not guarantee a trade occurred at that exact moment.

### Security and usage
- Never commit API tokens or instrument secrets.
- Do not share the Worker URL or the live display with other people as a market-data service.
- If you later make Radar Ticker public or commercial, do not reuse this Upstox personal feed; obtain a data licence/provider arrangement that explicitly permits redistribution.
- This setup provides quote snapshots by polling. It is not a tick-by-tick WebSocket display.
