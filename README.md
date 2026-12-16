# VPSRadar — Global VPS Deals & Network Probe Hub

A static-exported global VPS aggregator, 3-network probe monitor, and proxy/client directory built with **Next.js 16** (App Router, `output: 'export'`) and deployed to GitHub Pages.

## Features

- **373 VPS Deals** across **157 Providers** with multi-facet sidebar filtering (region, route/line type, price tier, billing cycle, payment methods, unlock/service support, sorting, Bento card view & compact list view, and side-by-side comparison up to 4 deals).
- **Full Sub-Tabs & Standalone Routes**:
  - `/` — VPS Catalog, Airports (29), Proxy Clients (42), Novice Guide, Global Rebates (40), Providers Directory (157), Today's Picks, and Holiday Specials
  - `/benchmarks/` — 3-network latency & packet-loss probe board (110+ nodes across CT/CU/CM)
  - `/rankings/` — Provider reputation & deal composite score rankings
  - `/best/` & `/best/[slug]/` — 6 curated buying guides with Top 18 comparison tables, pitfall checklists, and FAQs
  - `/providers/[slug]/` — 157 static provider dossier pages with background, pros/cons, and community quotes
  - `/deals/[slug]/` — 373 static deal detail pages with variant tables, promo codes, test IPs, and probe benchmarks
- **Client-Side Interactive Overlays**: Theme toggle (light/dark), ZH/EN language switch, Full/Lite mode toggle, client-side AI VPS Advisor drawer, Compare bar & modal, Quick-View modal, and one-click copy toasts.

## Local Development

```bash
npm install
npm run dev
```

## Static Build (GitHub Pages)

Production URL: https://vps.genisisiq.com/

```bash
npm run build
```

Static output is emitted to `./out`.
