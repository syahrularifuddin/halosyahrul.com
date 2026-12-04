# Halo Syahrul

[![Website](https://img.shields.io/badge/website-halosyahrul.com-1456f0?style=flat-square&logo=googlechrome&logoColor=white)](https://halosyahrul.com)
[![Deploy](https://img.shields.io/github/actions/workflow/status/syahrularifuddin/halosyahrul.com/deploy.yml?branch=main&label=deploy&style=flat-square)](https://github.com/syahrularifuddin/halosyahrul.com/actions/workflows/deploy.yml)
[![Version](https://img.shields.io/github/package-json/v/syahrularifuddin/halosyahrul.com?style=flat-square)](https://github.com/syahrularifuddin/halosyahrul.com/releases)
[![License](https://img.shields.io/github/license/syahrularifuddin/halosyahrul.com?style=flat-square)](LICENSE)
[![SvelteKit](https://img.shields.io/badge/SvelteKit-3-FF3E00?style=flat-square&logo=svelte&logoColor=white)](https://svelte.dev/docs/kit)
[![Svelte](https://img.shields.io/badge/Svelte-5-FF3E00?style=flat-square&logo=svelte&logoColor=white)](https://svelte.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

My personal homepage and bilingual (English / Bahasa Indonesia) blog: https://halosyahrul.com

## Stack

- SvelteKit 3 + Svelte 5 (runes) with `adapter-static`: every route is prerendered to plain files.
- Posts are Markdown in `src/contents/`, rendered at build time with unified (GFM, KaTeX math, Prism highlighting).
- Plain CSS with design tokens (`src/lib/styles/`), one self-hosted font (DM Sans), icons inlined as SVG.
- OG and share images are drawn at build time with satori and sharp. RSS, JSON Feed, sitemap, robots and the search index are prerendered too.

## Privacy

Nothing leaves your browser. No analytics, no cookies besides the theme choice, no third-party scripts, fonts, CDNs or embeds. A Content-Security-Policy restricts every page to its own origin. The service worker only caches pages you have already opened, on your device.

## Scripts

Needs Node 22.18 or newer.

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run check` | svelte-check, fails on warnings |
| `npm test` | Vitest |
| `npm run build` | Prerender into `build/` (UTC), then check the output's file count and sizes |
| `npm run preview` | Serve the build locally |
| `npm run og:default` | Redraw `static/media/og/og-default.png` |

## Deploy

A push to `main` builds the Docker image and restarts the stack on the VPS (`.github/workflows/deploy.yml`). The image builds the site with Node, then ships only the static files in `nginx:alpine` (`deploy/nginx.conf`: clean URLs, 404 page, cache and security headers). Caddy in front (`deploy/Caddyfile`, `deploy/compose.yaml`) handles TLS, compression and the `www` redirect. Pull requests run check, tests and build.

## Special thanks

- [Marina Aisa](https://marinaaisa.com), who inspired the i18n content
- [Ankur Parihar](https://github.com/ankurparihar/readme-pagespeed-insights), whose repo generates the PageSpeed reports

* * *

Copyright © 2026 by Syahrul Arifuddin. [MIT License](LICENSE)
