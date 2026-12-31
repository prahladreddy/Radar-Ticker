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