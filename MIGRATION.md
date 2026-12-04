# MIGRATION.md: Next.js to SvelteKit parity checklist

Audit of branch `svelte-rewrite` (HEAD `b8611ab`), done before the rewrite.
Target: SvelteKit + Svelte 5 runes, `adapter-static` (every route prerendered), plain CSS, no third-party runtime requests, no analytics.

Every `- [ ]` item has to behave the same after the rewrite unless section 9 decides to change it. "Bug (current)" marks behaviour that is probably unintended; section 9 asks whether to copy it or fix it.

Verified against the source and against the existing server build in `.next/` (BUILD_ID `tZs_IY16roQVYRbGbkZQ9`, 2026-11-30): prerender manifest, built HTML heads, `robots.txt.body`, `sitemap.xml.body`, and `public/rss/feed.xml`.

---

## 1. Current stack

| Area | What | Version / detail |
|---|---|---|
| Framework | Next.js App Router, webpack builder (`--webpack`) | next 16.2.9 |
| UI | React / React DOM | 19.2.7 |
| Language | TypeScript | 5.9.3 |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`), `@tailwindcss/typography` 0.5.16, daisyUI 5.6.3 (`themes: false`, two custom themes) | tailwindcss 4.3.1 |
| Class merge | `clsx` + `tailwind-merge` (`src/designs/utils/cn.ts`) | |
| Icons | `lucide-react` 0.525.0 + SVGR (`@svgr/webpack`, `webpack.config.js`; `*.svg` becomes a component, `*.svg?url` a URL) | |
| Content | `mdx-bundler` 9.2.1, `gray-matter` 4.0.3, `reading-time` 1.5.0, remark-gfm 3, remark-math 5, rehype-slug 5, rehype-code-titles 1, rehype-prism-plus 1.6, rehype-katex 6 (katex 0.16.22, transitive), rehype-autolink-headings 6 | |
| Client state | `swr-global-state` 2.2.0 (cookie persistor via `next-cookies-universal` 3.1.0 / js-cookie 3.0.5) | |
| Dates | dayjs 1.11.13 + utc plugin | |
| Feeds | `feed` 5.1.0, `marked` 16 | |
| Images at build | `next/og` ImageResponse (satori) + `sharp` 0.34.5 (transitive, not in package.json) | |
| Other transitive deps used directly | `github-slugger` 2 (TOC), `refractor` 4.9 + `hast` (docs highlighting), `katex` CSS | not declared in package.json |
| Unused deps | `rehype-responsive-tables` (installed, **not wired into the pipeline**), `swr` (only via swr-global-state), `disqus-react` (feature off), `xml2js`/`@types/xml2js` (dead revalidate script) | |

**Fonts.** `next/font/google` in `src/modules/Root.layout.tsx`. Next downloads them at build time and serves them from `/_next/static/media/*.woff2` with `<link rel=preload>`, so the browser never calls Google. All subsets are `latin`.
| CSS var | Family | Weights | Role |
|---|---|---|---|
| `--ff-body` | Figtree | 400 500 600 700 | body/UI (`font-sans`) |
| `--ff-display` | Gabarito | 500 600 700 800 | headings (`font-display`, `font-serif`) |
| `--ff-mono` | IBM Plex Mono | 400 500 | labels, dates, code, terminal |
| `--ff-hand` | Shantell Sans | 500 600 | hand-written accents (`font-hand`) |

OG images use local TTFs: `src/assets/og/Gabarito-800.ttf` and `IBMPlexMono-500.ttf`.

**Scripts (package.json)**
- `dev`: `next dev --webpack`
- `build`: `next build --webpack` (server build, used by Docker)
- `build:static`: `IS_STATIC=true next build --webpack && node src/scripts/check-build-limits.mjs out`. `IS_STATIC` switches `next.config.ts` to `output: 'export'` and `images.unoptimized`, drops `headers.config.js`, and makes `layout.headers.server.ts` return `en` without reading request headers.
- `start`, `lint` (`eslint .`)
- `app:revalidate`: dead, see section 6.
- `cloudinary:sync`: manual media upload.
- `og:default`: regenerates `public/media/og/og-default.png` with `next/og`.

**`src/scripts/check-build-limits.mjs`** (runs after `build:static`; a guard for the Cloudflare Pages free plan):
- Walks the output dir (default `out`, or `argv[2]`) recursively.
- Fails (`exit 1`) if the file count is **> 18,000** (Cloudflare allows 20,000) or any single file is **> 20 MiB** (Cloudflare allows 25 MiB).
- Prints the file count, total size in MiB, and the 5 largest files. Prints `[build-limits] OK` on success.
- [x] Port the limit check to run against the SvelteKit `build/` dir with the same thresholds and output.

---

## 2. Routes

"Default" means the unprefixed English route. Every `[lang]` route is generated for **both** `en` and `id`, so `/en/...` duplicates of the default routes really exist (seen in the prerender manifest). All page routes are `dynamic = 'force-static'` and `dynamicParams = false`. Current content has 1 post per language (`hello-world` / `halo-dunia`).

| URL | Source | Data | Renders | Query params |
|---|---|---|---|---|
| `/` | `app/(base)/page.ts` → `modules/Home/Home.page.tsx` | `contents/now/en.md` (`currently`), posts (latest 4), `PROJECTS`, `WORKED_WITH`. Its `generateStaticParams` also **writes `public/rss/*`** | Home (hero, worked with, projects, latest writing) | none |
| `/en`, `/id` | `app/(base)/[lang]/page.ts` | same, per lang | Home | none |
| `/about`, `/en/about`, `/id/about` | `(base)/about`, `(base)/[lang]/about` → `About.page.tsx` | `contents/about/{lang}.md` | About | none |
| `/now`, `/en/now`, `/id/now` | → `Now.page.tsx` | `contents/now/{lang}.md` | Now | none |
| `/portfolio`, `/en/portfolio`, `/id/portfolio` | → `Portfolio.page.tsx` | `Portfolio.data.ts` | Portfolio | none |
| `/blog`, `/en/blog`, `/id/blog` | → `BlogList.page.tsx` → `PageList` → `BlogSearchFilter` | every post of that lang (sorted by date desc) + `featured.json` | blog list with search, tags, featured hero, client pagination | `?q=`, `?tag=` (read client-side on mount) |
| `/blog/page/N`, `/en/blog/page/N`, `/id/blog/page/N` | → `BlogListPagination.page.tsx` | N = 1..ceil(posts/10) per lang (default uses the `en` count) | same list, `initialPage=N` (see bug in 3.4) | `?q=`, `?tag=` |
| `/blog/{enSlug}`, `/en/blog/{enSlug}`, `/id/blog/{idSlug}` | `(base)/blog/[slug]`, `(base)/[lang]/blog/[slug]` → `BlogContent.page.tsx` | `contents/posts/{lang}/{slug}.md(x)`; slug = `slug[lang]` from front-matter, or the filename when that is missing | post | none (`#heading` anchors) |
| `/{en,id}/blog/{slug}/og.png` | `(base)/[lang]/blog/[slug]/og.png/route.tsx` | post meta, cover, OG assets | 1200×630 PNG. **No unprefixed variant.** | none |
| `/{en,id}/blog/{slug}/share/{9x16,4x5,1x1}.jpg` | `.../share/[file]/route.tsx` | same | 1080×1920 / 1080×1350 / 1080×1080 JPEG (q85 mozjpeg) | none |
| `/docs`, `/docs/content-pipeline`, `/docs/colors`, `/docs/typography`, `/docs/components`, each also under `/en/...` and `/id/...` | `(base)/docs/**`, `(base)/[lang]/docs/**` → `modules/Docs/**` | package.json, globals.css, posts | docs pages (3.21) | none (section `#id` anchors) |
| `/resume` | `app/resume/page.ts` → `Resume.page.tsx` | none | placeholder. Outside `(base)`: **no header/footer/palette**. No `/id` variant. | none |
| `/search-index.json` | `app/search-index.json/route.ts` | every post of both langs | JSON `{en:[...], id:[...]}`; items are `{title, description, slug, date}` sorted by date desc | none |
| `/sitemap.xml` | `app/sitemap.ts` → `Content/services/sitemap.ts` | path generators | XML sitemap (3.24) | none |
| `/robots.txt` | `app/robots.ts` → `Content/services/robots.ts` | none | `User-Agent: *`, `Allow: /`, `Host: https://halosyahrul.com`, `Sitemap: https://halosyahrul.com/sitemap.xml` | none |
| `/rss/feed.xml`, `/rss/feed.json` | written to `public/rss/` (gitignored) by `generateRSSFeed()`, which `generateHomePathsDefault()` (root page `generateStaticParams`) calls during build | every post of both langs | RSS 2.0 + JSON Feed 1 | none |
| `/sw.js`, `/offline.html`, `/site.webmanifest`, `/favicon.ico`, `/favicon-16x16.png`, `/favicon-32x32.png`, `/apple-touch-icon.png`, `/android-chrome-{192,512}x{192,512}.png`, `/logo.png` | `public/` | static | static | none |
| `/media/**` | `public/media/` | static (avatar, company logos, docs diagrams, og-default, `docs/source/pipeline.html`) | static | none |
| any other path | `app/not-found.ts` → `modules/404.page.tsx` + `NotFound/NotFoundView.tsx` | latest 3 posts per lang (build time) | 404 page under root layout only (**no header/footer/palette**), HTTP 404 | none |

Redirects:
- No app-level redirects.
- Caddy: `www.{$DOMAIN}` → `https://{$DOMAIN}{uri}`, permanent.
- Next server mode also 308-redirects trailing slashes (`/about/` → `/about`) by default.
- Server mode only: `src/proxy.ts` rewrites any path whose first segment is not `en|id|about|now|portfolio|blog|resume|docs` (and has no `.`) to `/not-found`.

Checklist:
- [x] Every URL in the table above is prerendered, with the same paths and casing.
- [x] `/en/...` duplicates of every default route exist (home, about, now, portfolio, blog, blog/page/N, blog/{slug}, docs/*).
- [x] `/blog/page/N` exists for N = 1..ceil(count/10) per language, and `/blog/page/1` exists even though it duplicates `/blog`.
- [x] Unknown slugs and page numbers outside the range return 404 (no on-demand render).
- [x] og.png and share/*.jpg exist only under `/{en,id}/blog/{slug}/`.
- [x] `/search-index.json` has the same shape, fields, and sort.
- [x] `/rss/feed.xml` and `/rss/feed.json` are produced by the build (see 3.25).
- [x] `/sitemap.xml` and `/robots.txt` have byte-equivalent content, apart from timestamps. (robots.txt identical; sitemap same set, order and layout)
- [x] `/resume` renders without site chrome and has no `/id/resume`.
- [x] 404 renders the 404 view with HTTP status 404 for any unmatched path. (deploy/nginx.conf `error_page 404 /404.html`; preview returns 404)
- [x] Trailing-slash policy: no trailing slash; `/about/` redirects or resolves to `/about` (needs host config, see 8). (deploy/nginx.conf rewrites `/x/` to `/x` with a 301; `trailingSlash = never`)
- [x] www → apex 301 stays in Caddy.
- [x] Every `public/` file is served at the same path.

---

## 3. Features per page and component

### 3.1 Base layout (`modules/Base.layout.tsx`, wraps every `(base)` route)
- [x] Wrapper `flex min-h-screen flex-col pb-24 md:pb-0`. The bottom padding makes room for the mobile tab bar. (changed: no mobile tab bar in the new header (§10.16), so no bottom padding; `.site` is a min-height flex column)
- [x] Order: TopLoader, Header, page, Footer, CommandPalette (portal-like overlay), theme initializer.
- [x] Root `<body class="antialiased relative min-h-screen overflow-x-hidden">`.
- [x] Service worker registration runs only in production builds.

### 3.2 Header (`layouts/Header/Header.tsx`, `Menu.tsx`)
- [x] A sticky top "island" (`floating-glass`, frosted: blur 12px, base-100 at 85%, 1px line border, soft shadow). Height 52px, 58px at md and up. Wrapper `pointer-events-none`, island `pointer-events-auto`. (changed: new design header: sticky bar plus section subnav (§10.16))
- [x] Contents left to right: BackButton (post pages only), logo (`/android-chrome-192x192.png` at 36px, radius 11px) + `SITE_NAME` "Syahrul Arifuddin" linking to the localized home, desktop menu (md and up), vertical divider (md and up), search button, language selector, theme toggle (`APP_THEME_SELECTION_ENABLED = true`). (changed: new design: back button, 24px logo + name, language menu, theme toggle, search button and a Contact mailto; section links live in the subnav)
- [x] Desktop menu items: Home `/`, Portfolio `/portfolio`, Blog `/blog`, Now `/now`, About `/about`. Labels are English in both languages. Every href is localized. (changed: subnav also lists Docs (§10.16); labels English, hrefs localized)
- [x] Active state: Home is active when the pathname is `/`, `/{lang}`, `/en`, or `/id`. Every other item is active when `pathname.includes(route)`. Bug (current): `/blog/nowhere` would also light up "Now". Docs pages light up nothing. Active styling `bg-base-content text-base-100` plus `aria-current="page"`. (changed: false positives fixed per §10.12 (exact or first-segment match, src/lib/nav.ts); Docs now lights up; `aria-current="page"` kept)
- [x] Mobile tab bar (below md): fixed bottom, `inset-x-3`, `bottom: max(0.75rem, env(safe-area-inset-bottom))`, 5-column grid, icon + label (Home, Briefcase, PenTool, Clock, User icons), min height 52px, same active rule. (changed: below 904px a hamburger sheet menu and the scrolling subnav replace the tab bar (§10.16))
- [x] Search button: label/title "Search (Ctrl+K)" in en, "Cari (Ctrl+K)" in id. Opens the command palette.
- [x] BackButton: shown only when the post-slug store holds at least 1 language (post pages). Runs `history.back()`. `aria-label="Back"`.
- [x] Header sets `document.documentElement.lang` to `en-us` / `id-id` whenever the language changes (the SSR `<html lang>` is always `en-us`, see 9). (changed: correct in prerendered HTML via src/hooks.server.ts; kept in sync on client-side navigation by an `$effect` in src/routes/(site)/+layout.svelte)

### 3.3 Language (`libs/I18n/*`, `Header/LanguageSelector.tsx`, `base/Floatings/Dropdown.tsx`)
- [x] Current language = first path segment when it is `en|id`, otherwise `en` (`useLangugage`).
- [x] `getLocalizedPathname(path, lang)` strips any `en|id` prefix, then returns the bare path for `en` and `/{lang}{path}` for anything else. `withCurrentLocale` links use it, so links on `/en/...` pages point to unprefixed URLs.
- [x] Selector trigger shows `EN` / `ID`. aria-label is "Change language", or "`EN` only" when disabled. daisyUI dropdown, `dropdown-end`, `max-w-32`, closes on outside mousedown. (custom dropdown instead of daisyUI)
- [x] Non-post pages list both languages, each as a flag emoji (🇺🇸 / 🇮🇩) + `EN` / `ID`. The URL comes from `pathname.replace(/^\/(en|id)/,'')`: `en` gets the bare path (`/` when empty), `id` gets `/id{path}`. The current language's item is disabled (opacity 60%, pointer-events none) and highlighted `bg-brand-soft text-brand`.
- [x] Post pages use the front-matter `slug` map (set by `ContentSlugInitializer` into global store `app-blog-content-slugs-by-lang`, cleared on unmount). Hrefs are `/{lang}/blog/{slug}` for **both** languages, so English links to `/en/blog/...`. Languages with an empty slug are skipped. With exactly 1 language the dropdown is disabled. (changed: slugs come from the post page load data (src/lib/state.svelte.ts), not a store; English links to the unprefixed `/blog/{slug}`; a language is listed only if that post exists)
- [x] `<html lang>` value mapping: `en` → `en-us`, `id` → `id-id` (from enum `en_US` / `id_ID`).
- [x] Locale strings: `createContentLocales({key:{en,id}})` turns key→locale maps into per-locale objects. Every `*.locales.ts` string must be carried over verbatim. (checked Home, HeroTerminal, CommandPalette, BlogList, BlogContent, Now, Portfolio, ShareImageModal, 404 strings; docs strings rewritten per §10.6; About.locales not ported per §10.13; the `→` in "Full portfolio →" / "All posts →" became icons)

### 3.4 Blog list, search and tag filter (`Blog/components/BlogSearchFilter.tsx`, `Blog/utils/search.ts`)
- [x] Input: every post meta of the language, sorted by `new Date(date)` desc.
- [x] Page head: title "Blog" (not localized), description `desc` from locales (en "Coding, work, life, and whatever i want." / id "Kode, pekerjaan, kehidupan, dan apapun yang ku mau.").
- [x] Search box: placeholder = aria-label = locale `searchPlaceholder`. A clear (X) button appears when the query is non-empty (`aria-label="Clear search"`). (changed: a floating `<label for>` with the locale text replaces placeholder/aria-label; clear button kept)
- [x] **Match rule** (`matchesPostQuery`): `q = query.trim().toLowerCase()`; an empty `q` matches everything; otherwise `title.toLowerCase().includes(q) || description.toLowerCase().includes(q)`. Substring only: no tags, no body, no tokenizing, no accent folding. The same function serves the command palette.
- [x] Tag chips: "All Tags" (locale), "★ Featured" (always English), then `#tag` for every unique tag across posts. Tags equal to `featured` (case-insensitive) are excluded. Sorted with the default JS `sort()`.
- [x] Tag rule: exact, case-sensitive `tags.includes(tag)`. `tag === 'featured'` instead matches `isFeatured` (membership in `featured.json`). Search AND tag.
- [x] The tag row scrolls horizontally with hidden scrollbars. Left and right arrow buttons scroll by ±180px smoothly (`aria-label` "Scroll tags left/right").
- [x] URL sync: on mount, read `?q` and `?tag`. Every change calls `history.replaceState` with only `q` and `tag` (empty ones omitted, other params dropped), and only after mount. (via `goto(..., { replace: true, shallow: true })`)
- [x] Featured hero: the first post (by date) with `isFeatured`. Shown only when unfiltered (no q, no tag) and on page 1. When unfiltered it is removed from the grid. `featured.json` is currently `{"en":[],"id":[]}`, so the hero is hidden.
- [x] Client pagination: 10 per page, `totalPages = ceil(filtered/10) || 1`. Resets to page 1 when q or tag changes. Prev/next arrows (disabled at the ends, `aria-label` "Prev page" / "Next page"). Number window of 5 (centered once `current >= 5`, clamped at the end). "Page X of Y" heading. Shown only when `totalPages > 1`. Changing page smooth-scrolls to `top: 300`. The page is **not** reflected in the URL. (changed: unfiltered pages link to real `/blog/page/N` URLs (§10.2); filtered results page in place and scroll the list into view instead of `top: 300`)
- [x] Bug (current): the reset-to-1 effect also runs on mount, so `/blog/page/N` shows page N in SSR HTML and then jumps to page 1 after hydration. The window math uses `currentPage` rather than the clamped `activePage`. (changed: fixed per §10.2: page N stays after hydration, window uses the clamped page)
- [x] Empty state card: locale `emptyState` and a "Clear Search" / "Reset Pencarian" button that resets both q and tag.
- [x] Grid: 1 / 2 (sm) / 3 (lg) columns of BlogCard.

### 3.5 Blog card / featured hero / home post row
- [x] BlogCard: colour block tone = `TONES[date.date() % 4]` (lilac, teal, brand, rose). Date tile `DD` over `MMM YY` (English month names in both languages). First non-`featured` tag as `#tag`. A ★ when featured. Title as a stretched link to the localized `/blog/{slug}`. Description clamped to 3 lines. `readTime.text` (e.g. "1 min read"). An arrow that nudges on hover. `lift` hover. (changed: ResourceCard of the new design (§10.16): tag chip, `★` + date + read time meta, stretched title link, 3-line description, arrow nudge; no tone block or date tile)
- [x] FeaturedHero: brand-soft block with "★ Featured" and the title (stretched link), description clamped to 5 lines, up to 4 tags, date + read time, locale `readFeatured` ("Read post" / "Baca tulisan"). (gradient head instead of the brand-soft block)
- [x] PostCard (home rows and the docs components page): lilac date tile, title stretched link, 1-line description, tag pill at sm and up, `max(1, ceil(minutes)) min` at md and up, arrow. (changed: home rows are ResourceCards with `N min` meta (§10.16); the docs components page no longer shows a PostCard (§10.6))

### 3.6 Post page (`BlogContent.page.tsx`)
- [x] PageHead `overlap` with eyebrow = date `MMM DD, YYYY` • read time (Calendar/Clock icons), the title, the description, and, when front-matter `image` is set, a cover via lazy Image (`aspect-[4/3]`, radius 28px). (changed: eyebrow `MMM DD, YYYY • read time` without icons; cover is a plain eager 16:9 `<img>` (new design))
- [x] Body inside HeroCard. The grid gains a 15rem sticky TOC column at xl when the TOC has ≥ 2 items; otherwise the card is centered, max-w-3xl. (TOC column from 1240px)
- [x] SeriesNav above the body (3.7).
- [x] Share block below (3.10). Disqus is off.
- [x] ReadingProgress tracks `#post-body`.

### 3.7 Series nav (`SeriesNav.tsx`, `getSeriesParts`)
- [x] Front-matter `series: {id, title, part}`. Parts are all posts of the **same language** with the same `series.id`, sorted by `part` ascending.
- [x] Renders nothing without `series` or with fewer than 2 parts.
- [x] Header "Series · i/n" (locale `series`), the series title, an ordered list "Part {part ?? i+1}" + title. The current part is plain text, `aria-current="page"`, primary colour; the others are localized links.
- [x] Prev/next tiles in 2 columns (locale `previous` / `next`), titles clamped to 2 lines.

### 3.8 TOC (`services/toc.ts`, `TableOfContents.tsx`)
- [x] Built from the MDX source, not the DOM: lines matching `^(#{1,6})\s+(.+?)\s*#*\s*$` outside ``` / ~~~ fences.
- [x] Inline markdown stripped (images and links become their text, HTML tags are removed, `` ` * _ ~ `` are removed).
- [x] Slugged with github-slugger across **all** headings in order (so ids match rehype-slug). Only depth 2 and 3 are kept.
- [x] Shown only at xl and up, sticky `top-28`, max-height `calc(100vh - 9rem)`, scrollable. Title from locale `toc` ("On this page" / "Di halaman ini"). (from 1240px, sticky below the header)
- [x] Active item: on rAF-throttled scroll, the last heading whose `getBoundingClientRect().top - 120 <= 0`, defaulting to the first. Depth 3 is indented (`pl-6`, 13px). (offset is scroll-padding-top + 24px instead of 120px)

### 3.9 Reading progress and reading time
- [x] Fixed 3px bar at the top, z 60, `bg-primary`, `scaleX(progress)`. `progress = clamp(-rect.top / (rect.height - innerHeight))`, or 1 when the content is shorter than the viewport. rAF-throttled on scroll and resize. `aria-hidden`.
- [x] Reading time = `reading-time` (default 200 wpm) on the body without front-matter. `.text` ("1 min read") on cards and the post eyebrow. `max(1, ceil(minutes))` for the home rows ("N min") and OG images ("N min read"). The English text is used in both languages.

### 3.10 Share (`Content/components/Share.tsx`, rendered on post, About, Now)
- [x] Heading locale `share` ("Share" / "Bagikan") in hand font. (changed: h3 of the new design, no hand font (§10.15))
- [x] Path passed in: posts `{lang}/blog/{slug}` (always prefixed, so English shares `/en/blog/...`), About `about`, Now `now` (no language prefix in either language). Share URL = `https://halosyahrul.com/{path}`.
- [x] Copy-link button: copies the URL. Shows ✓ with `bg-brand-soft` for 1.5s. aria-label "Copy Link" / "Salin Tautan", then "Copied!" / "Tersalin!".
- [x] Social buttons in this order: Facebook, LinkedIn, Twitter, Tumblr, WhatsApp, Telegram. Each opens a centered popup window 600×600 (`createPopup`, zoom-aware). URLs (the `url` param is **not** URL-encoded; title/description are): (changed: every parameter URL-encoded and the Facebook quote uses hashtags, not the raw array (§10.12); About/Now use the same Share component (working tree))
  - `https://www.facebook.com/sharer/sharer.php?u={url}&quote=%22{desc}%22%0A%0A{tags}` (bug: the raw array is stringified)
  - `https://www.linkedin.com/sharing/share-offsite/?url={url}`
  - `https://twitter.com/intent/tweet?text=%22{desc}%22%20{url}%20%0A%0A{%23tag_with_underscores ...}`
  - `https://www.tumblr.com/widgets/share/tool/preview?posttype=link&canonicalUrl={url}&title={title}&caption={desc}`
  - `https://api.whatsapp.com/send?text=%22{desc}%22%0A%0A{url}`
  - `https://telegram.me/share/url?url={url}&text=%0A%22{desc}%22`
- [x] "Share image" button (Image icon) only when the path matches `^[a-z]{2}/blog/([^/]+)$`.
- [x] `data-umami-event` attributes do nothing (analytics is off). Drop them.

### 3.11 Share image modal (`ShareImageModal.tsx`)
- [x] Native `<dialog>` opened with `showModal()`, which gives Esc, focus return, and an inert background. daisyUI `modal modal-bottom sm:modal-middle`. A backdrop `<form method="dialog">` closes it. A close X button. (backdrop click handled on the dialog element instead of `<form method="dialog">`)
- [x] Formats (radiogroup, `role=radio` buttons, 2 columns, 4 at sm): `9x16` "9:16 Story" → `share/9x16.jpg` 1080×1920, `4x5` "4:5 Feed" → `share/4x5.jpg` 1080×1350, `1x1` "1:1 Square" → `share/1x1.jpg` 1080×1080, `1.91x1` "1.91:1 Link" → `og.png` 1200×630 PNG. Default `9x16`.
- [x] Preview `<img src="/{path}/{file}">` loaded only while open, with a skeleton until `onLoad`. Box `aspect-ratio: w/h`, `max-width: min(100%, calc(48vh * w / h))`.
- [x] Download: `<a href download="{slug}-{id}.{jpg|png}">`.
- [x] Web Share: when `navigator.canShare` exists, the file is pre-fetched as a `File` while the modal is open (iOS needs the gesture untouched). The Share button appears only when `canShare({files})` is true, and calls `navigator.share({files:[file], title})`.
- [x] Copy-link button (copied state shown in green), hint "Paste the link into a link sticker." / "Tempel link-nya di link sticker.". (copied state uses the primary tint, not green)
- [x] All strings come from the modal's locales, both languages.
- [x] Reduced motion disables the modal transitions and skeleton animation.

### 3.12 Images: lazy load, blur, tools, fullscreen
- [x] `base/Displays/Image.tsx` (post cover, MDX images): `LazyImage` with IntersectionObserver, `rootMargin 100px`, fires once. `effect="blur"`. The placeholder is the 1×1 grey GIF `DEFAULT_IMAGE_PLACEHOLDER` (the blur-up placeholder needs Cloudinary, which is off). The image fades opacity 0→1 over 0.3s on load. On error it falls back once to `fallbackSrc` or the placeholder. The image is `object-contain` by default. An image already complete before hydration still counts as loaded. (changed: native `loading="lazy"` plus a 0.3s CSS fade (PostBody.svelte) replace LazyImage; no blur placeholder or error fallback; the post cover is eager)
- [x] `lazy-image.css`: blur / black-and-white / opacity effects, reduced-motion and high-contrast rules, focus-within outline. (changed: blur/b&w effect CSS not needed with native lazy loading; reduced motion handled by the global rule in base.css)
- [x] `ContentImage` (every markdown `img`): a `<figure>` with width/height forced to 1200×720 (MDX sizes ignored), `bg-black/70`, rounded, and `<figcaption>[Image] {alt}</figcaption>` (italic, xs, centered). (aspect-ratio 5/3 at full width; caption left out when alt is empty)
- [x] Hover tools (`ImageWithTools` + `useImageTools`): fullscreen and download on the left; zoom out (only when zoomed) and zoom in on the right (disabled at max). Zoom step 0.5, range 1–3. When zoomed: drag-to-pan with mouse or single touch, cursor grab/grabbing, `touch-action: none`. Zooming back to 1 resets the position.
- [x] Download: `fetch(url)` → blob → `<a download="{basename}">`. On fetch failure or an empty blob, `window.open(url)`.
- [x] Fullscreen modal: portal to body, `z-[9999]`, `bg-black/95`. Esc closes, overlay click closes, X closes. 200ms fade-out. Zoom 1–4 in steps of 0.5 with a % readout. Pinch zoom. Double tap (< 300ms) toggles 1↔2. Pan when scale > 1 (mouse and touch). The image is capped at 85vh × 90vw. State resets on close. (native `<dialog>` top layer instead of a body portal)
- [x] Markdown paragraphs that contain an image render as `<div>` instead of `<p>` (`ContentParagraph`). (changed: only a paragraph that holds just an image is replaced, by `figure.content-image`; mixed text + image paragraphs stay `<p>` (src/lib/server/markdown.ts))

### 3.13 Top loader (`base/Loaders/TopLoader.tsx`)
- [x] Fixed top bar, `bg-accent`, 3px, shadow, `z-[9999]`. Starts on clicks on same-origin `<a>` with a different pathname (mailto/tel ignored). Progress climbs by random increments up to 90% every ~67ms, then completes to 100% and hides after 300ms on route change. (changed: driven by SvelteKit `navigating` as asked; same 3px bar, z 9999, climbs to 90% every 67ms, completes and hides after 300ms)
- [x] Bug (current): the completion effect depends on `isLoading`, so it completes almost immediately. Port it as a navigation progress bar (SvelteKit `navigating`) that looks the same. (fixed per §10.12)

### 3.14 Theme (`libs/AppTheme/*`, `Root.layout.tsx`, `Header/AppThemeSelector.tsx`)
- [x] Values: `system` (default, no cookie), `light`, `dark`.
- [x] Cookie `app_theme_state`, value `JSON.stringify(theme)`, which js-cookie encodes as `%22dark%22`. `path=/`, expires 1 year (maxAge 31536000 turned into `expires`). No SameSite or Secure set. (changed: `SameSite=Lax` added (§10.9); `max-age` instead of `expires`)
- [x] Inline `<head>` script before paint: regex `(?:^|; )app_theme_state=([^;]*)`, `decodeURIComponent`, strip surrounding quotes. `light|dark` → `<html data-theme="halo-light|halo-dark">`; anything else → remove `data-theme`. Wrapped in try/catch.
- [x] No `data-theme` means daisyUI follows `prefers-color-scheme` (`halo-light` is `default: true`, `halo-dark` is `prefersdark: true`). (tokens.css: `prefers-color-scheme: dark` applies when `data-theme` is not `halo-light`)
- [x] The `dark:` variant applies under `[data-theme="halo-dark"]`, or under `prefers-color-scheme: dark` when `:root` has no data-theme.
- [x] After hydration, the effective theme = `dark` when the stored value is `system` and the OS is dark (live `matchMedia` listener). The initializer then **sets** `data-theme="halo-dark"` in that case, removes the attribute for system+light, and always removes any `data-theme` on `<body>`. (changed: no attribute writes after hydration; tokens.css follows the OS when there is no data-theme, and theme.svelte.ts tracks the OS for the toggle)
- [x] Toggle button: `aria-label="Toggle light and dark theme"`. If the effective theme is dark it stores `light`, otherwise `dark`. The UI never returns to `system`. Both Moon and Sun icons are rendered and swapped with `dark:` so SSR matches.
- [x] `<meta name="theme-color">`: `#F4F7F0` for light, `#0F1512` for dark (media queries). (changed: new palette `#ffffff` / `#16181c` (src/app.html))
- [x] Theme tokens (`globals.css`): every `--color-*` daisyUI value, `--hs-*` soft tokens, glass/card vars, radii (`selector 999px`, `field 1rem`, `box 1.5rem`), `--border 1px`, `--depth 0`, `--noise 0`, for both themes. Carry the hex values over exactly. The utilities that map onto them (`bg-card`, `text-muted`, `bg-brand-soft`, `text-teal`, `bg-hero`, `text-hero-note`, `bg-hero-mark`, `shadow-soft`, etc.) become plain CSS classes or variables. (changed: new design tokens in src/lib/styles/tokens.css (§10.9: reference is light-only, dark derived); old hex values and daisyUI utilities not carried over)
- [x] `--header-h`: 76px, 94px at ≥ 48rem. (changed: replaced by `--nav-h` / `--subnav-h` of the new header)
- [x] Custom utilities: `.base-container` (max-w-4xl, px-4), `.wide-container` (max 1120px, px-5 / sm:px-10), `.on-panel-edge` (−mt-20 / lg −mt-24, z10, padding), `.liquid-glass`, `.floating-glass`, `.theme-card`, `.lift` (hover/focus-within lifts −5px and rotates −0.8deg only when motion is allowed; deeper shadow always). (changed: new design utilities in base.css (`.container`, `.grid-*`, `.stretched`, `.btn*`); the old glass/daisyUI utilities are gone)

### 3.15 Command palette (`layouts/CommandPalette/*`)
- [x] Global shortcut: `(metaKey || ctrlKey) + K` (case-insensitive) toggles it and calls `preventDefault`. The header search button opens it too. Open state lives in global store `app-command-palette-open`.
- [x] On open: lock body scroll, focus the input, restore the previous focus and overflow on close.
- [x] **Lazy index**: `fetch('/search-index.json')` runs the first time the palette opens (or when the terminal runs `ls`/`open`). The promise is memoized per page load and shared; a failure clears the memo so the next call retries.
- [x] Items, in group order:
  - **Pages** (labels English in both languages): Home `/`, Portfolio, Blog, Now, About (localized), and Resume `/resume` (not localized).
  - **Actions**: theme toggle ("Switch to dark theme" / "Switch to light theme", id "Ganti ke tema gelap/terang", Moon/Sun icon), and language switch (en label "Baca dalam Bahasa Indonesia", id label "Read in English", hint `ID` / `EN`). The language target on a post is the other language's slug href (`/{lang}/blog/{slug}`); elsewhere it is `getLocalizedPathname(pathname, otherLang)`. The action is hidden when the post exists in only one language.
  - **Posts**: only when the trimmed query is non-empty. `matchesPostQuery` over the **current language's** index entries, max 8, hint = `date` (YYYY-MM-DD), opens the localized `/blog/{slug}`.
- [x] Pages and actions filter by `label.toLowerCase().includes(q)`.
- [x] Group headings (Pages/Halaman, Actions/Aksi, Posts/Tulisan) appear when the group changes.
- [x] Keyboard: ArrowDown/ArrowUp wrap around; Enter runs the active item; Escape closes; Tab/Shift+Tab are trapped between the input and buttons. Hovering an item makes it active. Clicking runs it. Clicking the backdrop closes. The active item scrolls into view (`block: nearest`). Typing resets active to 0. (focus is held by the modal `<dialog>`; options are not tab stops)
- [x] ARIA: `role=dialog aria-modal`, input `role=combobox aria-expanded aria-controls aria-activedescendant aria-autocomplete=list`, `role=listbox` / `role=option aria-selected`. (modal `<dialog>` via `showModal()` instead of `role=dialog aria-modal`)
- [x] States: "Loading posts..." while the index is pending and a query is typed; "Nothing matches that. Try another word." when there are no items and the index has loaded or failed.
- [x] Footer hints (sm and up): `↑↓ to move`, `↵ to open`, `esc to close` (localized). (hidden below 600px)
- [x] Visuals: backdrop `base-content/20` blurred 2px with `fade-in` 150ms; panel `palette-in` 160ms (motion-safe), max-w-xl, max-h 70vh, `pt-[12vh]` / md `16vh`.

### 3.16 Footer (`layouts/Footer/*`)
- [x] Deep-green panel (`bg-hero`), hand-font sign-off "sampai jumpa lagi!" (not localized), `SITE_NAME` in large display type. (changed: new design footer; the "sampai jumpa lagi!" sign-off and SITE_NAME kept, Shantell Sans removed (§10.15))
- [x] Email `mailto:halosyahrul@gmail.com`, shown **unconditionally** (there is no empty check in Footer; ProfileInfo does check). (changed: email now behind an empty guard (§10.12))
- [x] Social links, **hidden when the handle is empty**: GitHub (`github.com/{h}`), LinkedIn (`linkedin.com/in/{h}`), Twitter (`x.com/{h}`), Threads (`threads.net/@{h}`). Currently only GitHub and LinkedIn render. Round 40px icons, new tab, aria-label = name. Instagram and Facebook are commented out.
- [x] "Site" nav: Home, Portfolio, Blog, Now, About (localized).
- [x] "More" nav: Docs (localized), then RSS feed `https://halosyahrul.com/rss/feed.xml`, Sitemap `https://halosyahrul.com/sitemap.xml`, Source code `https://github.com/syahrularifuddin/halosyahrul.com`, each opening in a new tab. The base URL is `http://localhost:3000` in dev. (always the production URL, also in dev)
- [x] Bottom row: `© {year} Syahrul Arifuddin` (year evaluated at build/module load) and "Back to top" `href="#"`. (changed: year recomputed in the browser (§10.12); "Back to top" points to `#top`)

### 3.17 Home
- [x] Hero panel: greeting (hand font, en "halo, I'm Syahrul 👋" / id "halo, saya Syahrul 👋"), h1 `headlineStart` + `headlineAccent` with the orange marker swipe (rotate −1deg), lead via Emphasis, CTA "See my work" → `/portfolio` (solid) and "Read the blog" → `/blog` (outline), status "☕ Indonesia, WIB · UTC+7". (changed: new hero (§10.16): greeting, headline + accent, lead, both CTAs and status kept; accent colour instead of the marker swipe)
- [x] The right column has the terminal and, if Now front-matter `currently` is set, a "Currently:" card (teal dot) linking to `/now` with an sr-only "Now". (changed: terminal is the hero media; "Currently" moved into the hero body as a link to /now with sr-only "Now")
- [x] Order: Hero, WorkedWith, Projects, LatestWriting. (changed: Hero (with the Worked-with strip), projects showcase, latest writing, privacy panel, FAQ, CTA band (§10.16))

### 3.18 Hero terminal (`Home/components/HeroTerminal.tsx`, also on docs/components)
- [x] Welcome lines: `$ whoami` / `syahrul` / `$ cat mood.txt` / `{mood label} {emoji} # as usual`.
- [x] Commands (input trimmed, split on whitespace, args joined):
  - `help`: en `commands: whoami, cat now.txt, cat mood.txt, ls posts, open <slug|number>, clear` (id says `nomor`)
  - `whoami`: `syahrul`
  - `cat now.txt`: the `currently` string, or "now.txt is empty. Probably asleep."
  - `cat mood.txt`: the mood line
  - `cat <other>`: `cat: <other>: No such file or directory`
  - `cat` with no argument: "cat: try now.txt or mood.txt"
  - `ls posts` or `ls posts/`: prints "fetching posts…", then lazy-loads the index and lists the first 5 posts of the language as `N  title` plus "→ open 1 to read the first one". On failure: "ls: cannot read posts (network). Try again?"
  - `ls <other>`: "ls: only posts lives here. Try ls posts"
  - `open <n>`: opens the nth of the last listed posts; `open <slug>` looks the slug up in the index; no argument prints the usage; unknown prints "open: no such post: X"; on success prints "opening slug…" and navigates client-side to the localized `/blog/{slug}`
  - `sudo ...`: "syahrul is not in the sudoers file. This incident will be reported."
  - `clear`: empties the output (no echo)
  - empty input: echoes an empty prompt line
  - anything else: "command not found: {cmd}, try help"
- [x] Every string has an id version (see `HeroTerminal.locales.ts`).
- [x] History: non-empty commands are pushed. ArrowUp walks back (clamped at 0), ArrowDown walks forward and then clears.
- [x] Fixed-size card with its own scroll (thin scrollbar `#3A4A40`), auto-scrolls to the bottom, `aria-live="polite"`. Clicking the card focuses the input with `preventScroll`. sr-only label. Input font 16px on mobile (stops iOS zoom), 12.5px at sm. `autocomplete/autocapitalize/autocorrect` off, `spellcheck=false`, `enterkeyhint="send"`. Prompt `$` colour `#F29A6B`. (colours and desktop font sizes follow the new design (scrollbar `#4a525c`, 14px/13px))

### 3.19 useMood (`Home/hooks/useMood.ts`)
- [x] `MOODS`: tinkering/ngulik ☕, debugging/debugging 🔥, sleeping/tidur 💤. Global store `home-hero-mood`, initial 0. **Nothing sets it** (the portrait click that cycled it was removed in `68206a9`), so it always prints "tinkering ☕" / "ngulik ☕". Port as a constant unless the cycling comes back.

### 3.20 WorkedWith, Projects, LatestWriting, Portfolio, Now, About, Resume, 404
- [x] **WorkedWith**: heading locale `workedWith` (mono, uppercase). 9 companies (`Home.companies.ts`) in a fixed order with logos from `/media/companies/*.png` (24px tall, lazy, grayscale until hover) and external links in a new tab. The list is rendered twice for a seamless marquee (`translateX(calc(-50% - 1.25rem))`, 45s linear infinite). The duplicate is `aria-hidden` with `tabIndex=-1`. Pauses on hover and focus-within. Edge fade mask 8%/92%. Reduced motion: no animation, wrap, duplicates hidden, no mask. Initials chip when there is no logo. Section hidden when the list is empty. (changed: static logo strip in the hero (§10.16): same 9 companies, order, logos and new-tab links; marquee, duplicate list, grayscale and initials chip dropped)
- [x] **Projects (home)**: `PROJECTS.filter(p => p.home)`; the first becomes the `feature` card (md:col-span-2), the rest go in 2 columns. Currently only `halosyahrul` has `home: true`. Bug (current): with zero home projects it would crash. Links "Full portfolio →". (changed: the home showcase lists every project, `home: true` first, with a search box (§10.16); no crash with zero home projects (§10.12))
- [x] **ChatLoop**: only on a feature card whose project has `chat` (none do), so it is never rendered now. Behaviour if ported: phases user 2600ms → typing 700ms → agent 1500ms, keeps 6 bubbles, plays only when ≥ 35% visible and the tab is visible and motion is allowed and there are > 1 chats; otherwise shows the first exchange; an sr-only transcript. (dropped: never rendered, §10.13)
- [x] **ProjectCard**: tone block (brand/teal/rose/lilac) with `liveUrl` (scheme stripped, new tab) or `tag`, optional `location[lang]`, title (34/48px for feature, 28px standard), summary via Emphasis (`**bold**`, `[label](url)`), chips, link: external (new tab) / internal (localized `NextLink`) / the literal "internal" when there is none. (changed: ProjectTile of the new design: title, plain-text summary, tag, chips, Live site / Source links in a new tab)
- [x] **LatestWriting**: the 4 newest posts by date as PostCard rows in one card, "All posts →". (changed: the 4 newest posts as ResourceCards (§10.16); "All posts" link kept)
- [x] **Portfolio**: PageHead (title "Portfolio", desc "Things I build and run." / "Hal-hal yang saya bangun dan jalankan."), "Personal projects" grid of all 5 `PROJECTS` (expense-tracker, ig-grabber, note, vim-game, halosyahrul) in 1/2 columns. The "Professional work" section is hidden while `WORK` is empty. (3-column grid; WORK section dropped per §10.13)
- [x] **Now**: PageHead `overlap`, eyebrow "Last updated: <time>MMM DD, YYYY</time>" (locale `lastUpdated`), title and description from front-matter, a "Currently: …" pill when `currently` is set. MDX in HeroCard; every h2 except the first gets a top border, `mt-10` and `pt-8`. Share (path `now`). ("Last updated" line sits under the title instead of an eyebrow)
- [x] **About**: PageHead `overlap`, eyebrow `AUTHOR_NAME`, title and description from front-matter, avatar `/media/authors/avatar.png` (132px, 240px at lg, radius 32/44, priority/eager). ProfileInfo buttons: Resume → `/resume` (new tab, solid), GitHub (new tab), LinkedIn (if handle set), Email `mailto:` (if set). MDX in HeroCard. Share (path `about`). `About.locales.ts` is unused.
- [x] **Resume**: centered text "Resume coming soon. Meanwhile, see my GitHub." with a link to `github.com/syahrularifuddin`. No chrome. Title "Resume | Syahrul Arifuddin", description "Resume of Syahrul Arifuddin".
- [x] **404**: green panel with a huge "404" over the marker swipe, h1 "Page Not Found" / "Halaman Tidak Ditemukan", a line, a "Go Home" / "Kembali ke Beranda" localized link. Below it, "Or read something recent" / "Atau baca tulisan terbaru" with up to 3 latest posts (title, `MMM DD, YYYY · read time`). The language is picked client-side from the URL; posts for both languages are embedded at build. Rendered with no header/footer. (changed: new design hero with eyebrow and big "404"; strings, Go Home link, 3 latest posts, client-side language and no chrome kept)

### 3.21 Docs pages (`modules/Docs/**`; not in the header or sitemap; linked from the footer "Docs")
- [x] Shell: PageHead (eyebrow "how this site works" / "cara kerja situs ini"), a tab row of the 5 pages (localized hrefs, active one `aria-current="page"`), sections with `scroll-mt-28` anchors.
- [x] **Overview** `/docs`: "What it runs on" (8 packages with versions **read from package.json at build**: next, react, tailwindcss, daisyui, mdx-bundler, typescript, cloudinary, swr-global-state, plus their roles), "From MDX file to page" (`<picture>` with `pipeline-wide.png` at ≥ 768px and `pipeline-tall.png` otherwise, 2 code snippets, a note that revalidation is dead), and "The pages" cards. (changed: rewritten per §10.6: 8 packages of the new stack with versions read from package.json, two snippets read from the repo; the pipeline `<picture>` was removed (images still served from /media/docs))
- [x] **Content pipeline** `/docs/content-pipeline`: bilingual slugs, static pagination (live count "{lang}: N posts / 10 = M pages"), OG image (live `<img>` of an example post's og.png), share images (3 live `<img>`s), series, TOC/progress, sitemap, and GitHub workflows (4 cards: integration, cloudinary, lighthouse, revalidation). Bug (current): the example slug `building-agent-memory-free-vendor` / `membangun-agent-memory-bebas-vendor` does not exist, so those 4 images 404. (changed: rewritten per §10.6: live post count kept; OG/share images shown as size cards, not live images, so the broken example is gone)
- [x] **Colors** `/docs/colors`: "Light and dark, side by side" (8 daisyUI tokens, hex values **parsed from globals.css at build**, both themes), "Soft tokens" (11 `--hs-*` tokens with their utility names), "Contrast" (14 fg/bg pairs with a WCAG ratio to 2 decimals and grade AAA ≥ 7 / AA ≥ 4.5 / AA large ≥ 3 / fail), and "Active theme" (live swatches reading `getComputedStyle(...).backgroundColor`, refreshed through a MutationObserver on `<html data-theme>`; clicking copies the value and shows "Copied!"). (changed: rewritten per §10.6: colours and contrast read from tokens.css at build time; live swatches follow CSS variables, no copy on click)
- [x] **Typography** `/docs/typography`: 4 family cards (name, utility, job, "Aa Gg 123", pangram, weight pills, CSS var), a scale table of 8 roles with their class strings, and prose sample in `.parser prose`. The copy mentions next/font and `output: 'export'`. (changed: rewritten per §10.6 for DM Sans + system monospace; scale read from base.css)
- [x] **Components** `/docs/components`: live PostCard (latest post) + Card, buttons (ButtonLink to `/blog` with an arrow, outline ButtonLink to `/docs`, ghost Button, accent loading Button with a spinner), ContentImage (src `/media/blog/adobe-acrobat-irony-unix-philosophy-building-software/banner.jpg`, **which is missing**), ContentCodeBlock with a highlighted TS sample, HeroTerminal (`currently` = "Writing the docs for this site."). (changed: rewritten per §10.6: buttons, field, tiles, feature panel, FAQ, CTA band; HeroTerminal, ContentImage and the missing banner removed)
- [x] Docs copy describes Next/React/Tailwind/daisyUI internals. Rewrite the text for the new stack while keeping the page structure (see 9).

### 3.22 PWA
- [x] `/site.webmanifest`: id/start_url/scope `/`, name and short_name "Halo Syahrul", description "Personal website and blog of Syahrul Arifuddin.", `display: standalone`, icons 192 and 512 (`purpose: any`), `theme_color` and `background_color` `#0F1512`. Linked via `<link rel="manifest">`. (changed: `theme_color` / `background_color` are `#ffffff` (new palette); everything else identical)
- [x] `/sw.js` (hand-written, keep as is): cache `halosyahrul-pages-v1`. Install precaches `/offline.html` (`cache: 'reload'`) and calls `skipWaiting`. Activate deletes other `halosyahrul-*` caches and calls `clients.claim`. Fetch handles **same-origin GETs without a Range header**, network first: responses that are ok, `basic`, and not redirected are copied into the cache. When offline: serve the cached response, or `/offline.html` for navigations, or rethrow. (also leaves `/_app/version.json` to the network)
- [x] Registration: production only, on `window.load` (or immediately when the document is already complete), `scope '/'`, errors swallowed.
- [x] `/offline.html`: standalone, inline CSS, light/dark through `prefers-color-scheme`, bilingual text, `noindex`, "Back home · Ke beranda" link.
- [x] Bump `CACHE_VERSION` on the rewrite launch so old `/_next/*` entries get purged (see 9).

### 3.23 Metadata (built by `utils/metadata/metadata.builder.ts`; checked in the built HTML)
- [x] Title `"{title} | Syahrul Arifuddin"`. Titles: Home `Syahrul Arifuddin`, About `About Syahrul Arifuddin`, Now = front-matter title, Portfolio, Blog, `Blog (Page N)`, the post title, docs (`Docs`, `Content pipeline`, `Color System` / `Sistem Warna`, `Typography` / `Tipografi`, `Components`), `Resume`. The root fallback is `Syahrul Arifuddin | Syahrul Arifuddin` (also used by 404).
- [x] Description: front-matter or locale; default "Personal site and blog of Syahrul Arifuddin.".
- [x] Keywords: `[...tags, keywords].join(', ') + ', syahrul arifuddin, syahrul, halo syahrul, halosyahrul, halosyahrul.com, developer, programmer'`.
- [x] Canonical = `https://halosyahrul.com/{locale}{slug}` with locale defaulting to `en`, so **default pages point to `/en/...`**: home → `https://halosyahrul.com/en/`, `/about` → `/en/about`, `/resume` → `/en/resume` (a URL that does not exist). Posts use `/blog/{slugOriginal}`. (changed: canonical is the unprefixed URL for en and `/id/...` for id (§10.3); `/resume` points to itself)
- [x] **No hreflang alternates are emitted.** The root layout's `alternates.languages` is replaced by every page's `alternates`. (changed: hreflang en-us, id-id and x-default added (§10.3))
- [x] OG: `og:title` = title, `og:description`, `og:url` = canonical, `og:site_name` "Syahrul Arifuddin", `og:locale` `en`/`id`, `og:type` `article` on **every** page, `article:published_time` = date (docs/resume use the build date; blog list uses `2022-06-01`; portfolio uses `2026-11-13`), `article:author`, `article:tag` per tag. (changed: `og:locale` is `en_US` / `id_ID` (OG_LOCALE in src/lib/i18n.ts) instead of `en` / `id`; the rest as before)
- [x] OG image: posts → absolute `https://halosyahrul.com/{lang}/blog/{slug}/og.png` (default posts use `/en/...`); everything else → `https://halosyahrul.com/media/og/og-default.png`, 1200×630, alt = full title.
- [x] Twitter: `summary_large_image`, title, description, image.
- [x] Extra meta: `application-name`, `author` + `<link rel=author href=BASE_URL>`, `robots index, follow`, `revisit-after: 7 days`, `<meta name="Content-Type" content="text/html; charset=utf-8">`, `language` ("English" / "Bahasa Indonesia"), `mobile-web-app-capable yes`, `apple-mobile-web-app-title`, `apple-mobile-web-app-status-bar-style default`, `viewport width=device-width, initial-scale=1`.
- [x] Icons: `shortcut /favicon.ico`, icon `/favicon.ico` sizes any, `/favicon-32x32.png`, `/favicon-16x16.png`, apple-touch `/apple-touch-icon.png` 180×180.
- [x] Google verification meta only when `GOOGLE_VERIFICATION_ID` is non-empty (currently empty, so absent). (absent; there is no verification ID and no setting for one)
- [x] No JSON-LD anywhere.
- [x] 404 gets `noindex` (Next adds it to not-found).

### 3.24 Sitemap
- [x] Order: home (`BASE_URL` without a slash, `/en`, `/id`), about ×3, now ×3, portfolio ×3, blog pages (`/blog/page/N` default, then `/{lang}/blog/page/N`), posts (`/blog/{enSlug}`, then `/{lang}/blog/{slug}`). `lastmod` = build time (ISO).
- [x] Left out on purpose or by accident: `/blog`, `/en/blog`, `/id/blog`, all `/docs*`, `/resume`, image routes.

### 3.25 RSS / JSON feed (`Content/services/rss-feed.ts`)
- [x] Runs during build (currently as a side effect of the root page `generateStaticParams`). Writes `public/rss/feed.xml` (RSS 2.0) and `feed.json` (JSON Feed 1). (changed: prerendered `/rss/feed.xml` and `/rss/feed.json` endpoints instead of writing public/ (§10.8))
- [x] Channel: title "Syahrul Arifuddin", description "The personal site of Syahrul Arifuddin.", id/link `https://halosyahrul.com`, image and favicon `/favicon.ico`, copyright "All rights reserved {year}, Syahrul Arifuddin", generator "Syahrul Arifuddin", updated = build time, feedLinks rss2/json, author `{name, email halosyahrul@gmail.com, link github.com/syahrularifuddin}`.
- [x] Items: posts of **both** languages mixed, sorted by date desc. `title`, `id = link = https://halosyahrul.com/{lang}/blog/{slug}`, description, `content = marked.parse(raw MDX body)`, author/contributor, `date`. (changed: content rendered by the build-time unified pipeline instead of `marked` (§10.1))
- [x] Bug (current): `{/* TODO */}` JSX comments leak into `content:encoded` as text. `pubDate` depends on the build timezone (Mon `2026-11-23` became `Sun, 22 Nov 2026 17:00:00 GMT` on a WIB machine). (changed: fixed: comments stripped (§10.1), dates in UTC (§10.8))
- [x] No `<link rel="alternate" type="application/rss+xml">` in the page head.

### 3.26 MDX / content pipeline
- [x] Sources: `src/contents/posts/{en,id}/*.md|mdx` (with fallback `{slug}.generated.mdx`), `contents/{about,home,now}/{lang}.md` (with fallback to any `.md` in the dir when the language file is missing), `contents/posts/featured.json` (`{en:[slugs], id:[slugs]}`; basename-sanitised; `.md` tried, then `.mdx`). (changed: a `{slug}.generated.mdx` is listed under `{slug}`, and only when no hand-written `{slug}.md|.mdx` exists; `pickPostSources` in src/lib/server/content.ts)
- [x] Front-matter fields actually used: `title`, `slug: {en, id}`, `date` (formatted `YYYY-MM-DD`), `description`, `keywords`, `tags[]`, `image` (cover in the post head + OG banner; local `/public` path only), `ogTitle` (OG/share title override), `series {id, title, part}`, `currently` (Now only; feeds the home hero and terminal). Derived: `slugOriginal = slug[lang]` (or the filename), `readTime`, `isFeatured`.
- [x] Home front-matter title is unused; only description, keywords, and date feed metadata. Home MDX body is not rendered at all.
- [x] remark-gfm: tables, strikethrough, task lists, autolink literals, footnotes.
- [x] remark-math + rehype-katex: `$inline$`, `$$display$$`. KaTeX CSS and fonts are bundled locally. `div.math-display` scrolls horizontally, `bg-base-200`, `--hs-line` in dark.
- [x] rehype-slug: heading ids (github-slugger), matching the TOC.
- [x] rehype-code-titles: ` ```lang:title ` becomes `div.rehype-code-title` above the block.
- [x] rehype-prism-plus: Prism classes, line highlight `{1,3-5}` → `.highlight-line`, `showLineNumbers` support. Theme in `prism.css` (Dracula-based, 495 lines; carry it over verbatim). (token rules carried into src/lib/styles/prose.css, scoped under `.prose`)
- [x] rehype-autolink-headings: prepends `<a class="hash-anchor" href="#id">` to each heading (no CSS styles it). (now styled)
- [x] rehype-responsive-tables: **installed but not used**. Do not add it.
- [x] Prose wrapper: `prose prose-sm sm:prose-base parser`. `.parser` maps the typography colour vars to theme tokens, headings and `th` use the display font, images get radius 1rem, blockquotes have a 4px primary left border and italic, curly quotes removed, tweet embed styles. Port the typography plugin's look to plain CSS.
- [x] Custom MDX components: `Button` (daisyUI btn variants primary/secondary/accent/ghost/glass/outline/error/warning/success/info, sizes, loading spinner, icon), `State` + `State.Observe` (**Stateful MDX**: `<State initial={{…}}><State.Observe>{({state, setState}) => …}</State.Observe></State>`, shallow-merging setState), `TwitterScript` (loads `platform.twitter.com/widgets.js`). (dropped: `Button`, `State` and `TwitterScript` not ported, per §10.1)
- [x] Element overrides: `a` → ContentLink (external when `http…` or `//`: new tab, `noopener noreferrer`, ExternalLink icon; internal links are **not** localized, so `/blog` in id content goes to English), `img` → ContentImage, `p` → ContentParagraph, `pre` → ContentCodeBlock. (changed: external links as before (icon from a CSS class); internal section links get the id prefix (§10.12); img/p/pre handled in the build-time rehype pass)
- [x] ContentCodeBlock: copy button top-right, visible on hover, extracts text recursively, ✓ shown for 2s, `aria-label="Copy code to clipboard"`.
- [x] **Current content uses no custom components.** Every file contains JSX comments `{/* … */}`, which must render as nothing (see 9).

### 3.27 OG and share images (`Blog/og/*`)
- [x] Assets: `avatar-face.png` (data URL), Gabarito 800, IBM Plex Mono 500. Colours: base `#145C3D`, content `#F4F7F0`, note `#FFC79E`, mark `#C2531B`, halo `#F2996A`. (changed: DM Sans 500/700 and the new palette (§10.15, new design); avatar-face.png still inlined as a data URL)
- [x] Card data: title = `ogTitle || title`, with the last two words joined by a NBSP. Description trimmed. Up to 3 tags that fit on one row (width estimated at 0.6em per char). "N min read". Banner = front-matter `image` read from `public/`, resized to width 1200 as JPEG q88. Remote or missing images give null.
- [x] No banner: the site-mark SVG is drawn top-right (rotated 6deg).
- [x] OG 1200×630 PNG: horizontal and vertical fades, title 58px (52px when > 72 chars), max 3 lines, swipe 132px, lockup (avatar 60, name 28, domain 22).
- [x] Story 9x16: banner 1000px tall, lockup pill at top 270, tags, title 80/72/66 by length (thresholds 60 and 80 chars), max 5 lines, description max 7 lines, read time. Safe zones for the IG top ~250px and bottom ~340px.
- [x] Feed 4x5 and Square 1x1 have the layouts in `PostOgImage.tsx` (Square has no description). Pixel parity: reuse satori with the same JSX/style objects. (changed: satori with the same layout structure, but new fonts and colours, so no pixel parity with the old images)
- [x] JPEG via sharp, `quality 85, mozjpeg`.
- [x] `public/media/og/og-default.png` is generated manually by `npm run og:default` and committed. (scripts/og-default.mjs)

---

## 4. Shared utilities (`src/packages`, `src/designs/utils`)

Importers checked with grep. "unused, not ported" means no runtime importer.

| Module | What it does | Status |
|---|---|---|
| `designs/utils/cn.ts` | clsx + tailwind-merge | used; Tailwind-specific, not ported |
| `libs/AppTheme/constants.ts` | theme enum, cookie key `app_theme_state`, prefix `halo-`, default `system` | used, port |
| `libs/AppTheme/useAppTheme.ts` | theme store + cookie persistor + OS dark listener | used, port as a rune store |
| `libs/AppTheme/AppThemeInitializer.ts` | syncs `data-theme` on `<html>` | used, port |
| `libs/AppTheme/utils.ts` | `isThemeDark` | used, port (trivial) |
| `libs/AppTheme/getServerAppTheme.ts` | reads the theme cookie server-side | unused, not ported |
| `libs/Asynchronous/withPromise.ts`, `withRequest.ts` | error-tuple wrappers | unused, not ported |
| `libs/BaseHttp/*` | fetch wrapper class | unused, not ported |
| `libs/Cloudinary/utils.ts` | Cloudinary URL builder; returns the path unchanged because `CLOUDINARY_CLOUD_NAME` is empty | used but a no-op, not ported |
| `libs/DayJS/dt.ts` | dayjs + utc | used (`MMM DD, YYYY`, `DD`, `MMM YY`, `YYYY-MM-DD`); port, or swap for `Intl` with identical English output |
| `libs/DayJS/dt-relative-time.ts` | relativeTime plugin re-export | unused, not ported |
| `libs/File/download.ts` | fetch → blob → anchor download, with `window.open` fallback | used (image tools), port |
| `libs/I18n/interface.ts`, `utils.ts`, `locales.ts`, `label.ts`, `i18n.client.ts` | locales enum, path helpers, locale tables, "English" / "Bahasa Indonesia" labels, current-language hook | used, port. `isValidRoute` is used only by proxy.ts, so it is not needed. |
| `libs/I18n/i18n.server.ts` | request-header language (always `en` on static) | used by Root layout, not ported (static gets lang from the route) |
| `libs/Images/useImageTools.ts` | zoom/pan/download for content images | used, port |
| `libs/Images/utils.ts` | `DEFAULT_IMAGE_PLACEHOLDER` (used), `calculateSize` (unused) | port the constant only |
| `libs/PWA/ServiceWorkerRegister.tsx` | registers `/sw.js` | used, port |
| `libs/Performance/debounce.ts`, `throttle.ts` | hooks | unused, not ported |
| `libs/SWRGlobalState/Cookie.persistor.ts` | cookie persistor for swr-global-state | used (theme), port as a cookie helper |
| `libs/SWRGlobalState/LocalStorage.persistor.ts` | localStorage persistor | unused, not ported |
| `libs/URL/queryParamsModifier.ts` | query parse/stringify | unused, not ported |
| `hooks/useClipboard.ts` | `navigator.clipboard.writeText` + timed copied flag (default 1500ms) | used, port |
| `hooks/useDelayedAction.ts` | setTimeout wrapper | used (Image `afterLoad`), inline it |
| `hooks/useMounted.ts`, `useUpdated.ts` | mount / skip-first effects | used; Svelte `$effect` / `onMount` replace them, not ported |
| `hooks/usePrefersReducedMotion.ts` | media-query sync store | used only by ChatLoop (never rendered); port only if ChatLoop is |
| `hooks/useCountdown.ts`, `useOutsideClick.ts`, `usePooling.ts`, `useQueryParams.ts`, `useScrollListener.ts`, `useToggler.ts` | | unused, not ported |
| `utils/helpers/createPopup.ts` | centered `window.open` popup | used (share), port |
| `utils/helpers/range.ts` | inclusive int range | used, port |
| `utils/helpers/string.ts` | `dasherize` (used only for umami attrs), `truncateWords` (unused) | not ported |
| `utils/metadata/metadata.builder.ts`, `metadata.ts` | Next Metadata builder | used, port as a `<svelte:head>` helper with identical output |
| `server/base/Controller.ts`, `HttpError.ts`, `Middleware.ts`, `server/middlewares/withVerifyAppkey.ts` | API route scaffolding | unused (they only reference each other), not ported |
| `server/headers/layout.headers.server.ts` | reads `x-request-*` headers | only `getRequestLanguage` is used; not ported |
| `components/base/Buttons/Button.tsx` | daisyUI button | used (MDX + docs), port |
| `components/base/Displays/Card.tsx` | `card theme-card` + `lift` | used (docs only), port |
| `components/base/Displays/Emphasis.tsx` | `**bold**` / `[x](url)` inline renderer | used, port |
| `components/base/Displays/HeroCard.tsx` | long-form card | used, port |
| `components/base/Displays/Image.tsx`, `LazyLoad/LazyImage.tsx`, `LazyLoad/trackWindowScroll.tsx`, `LazyLoad/types.ts` | lazy image with blur | used; port the behaviour as one small component (scroll tracking is redundant with IO) |
| `components/base/Displays/LazyLoad/LazyLoadComponent.tsx` | lazy-render wrapper | used only by Disqus (off), not ported |
| `components/base/Displays/ImageWithTools.tsx`, `ImageFullscreenModal.tsx` | content image tools | used, port |
| `components/base/Displays/NextImage.tsx` | next/image re-export (type only) | not ported |
| `components/base/Floatings/Dropdown.tsx` | daisyUI dropdown | used (language selector), port |
| `components/base/Loaders/TopLoader.tsx` | nav progress | used, port |
| `components/base/Navigations/NextLink.tsx`, `Link.tsx` | locale-aware link, text link with external icon | used, port |
| `components/base/Navigations/ButtonLink.tsx` | link styled as a button | used (docs components only), port |
| `components/base/Navigations/Pagination.tsx` | route pagination | unused, not ported |
| `*.example.tsx` (Button, LazyImage, ButtonLink, Link), package `README.md`s | dev examples / docs | unused, not ported |
| `modules/About/About.locales.ts` | | unused, not ported |
| `modules/Content/components/Disqus.tsx`, `Interaction.tsx` Disqus branch | Disqus embed | off, not ported |
| `modules/Content/components/TwitterScript.tsx` | Twitter widgets script | unused by content, not ported (section 5) |

---

## 5. Third-party and network at runtime

| Origin | Trigger | Active now? | Action |
|---|---|---|---|
| `https://cloud.umami.is/script.js` | Root layout when `!IS_DEV && ANALYTICS_ID` | **No** (`ANALYTICS_ID = ''`) | Drop. Remove the `data-umami-event` attrs. |
| `https://{DISQUS_SHORTNAME}.disqus.com/embed.js` + disqus CDNs (`disqus-react`) | `Interaction.tsx` when `DISQUS_SHORTNAME` | **No** (empty) | Drop |
| `https://platform.twitter.com/widgets.js` | `<TwitterScript/>` in MDX | **No** (no content uses it) | Drop. Render tweets as static blockquote + link if ever needed. |
| `https://res.cloudinary.com/{cloud}/…` | `cloudinary()` URL rewriting for `/media/*` | **No** (`CLOUDINARY_CLOUD_NAME = ''`) | Drop (serve `/media` self-hosted). Keep the sync script and workflow only if wanted (they are dev tooling). |
| Google Fonts | `next/font/google` downloads at **build** time only | Build-time network only; the browser hits same-origin `/_next/static/media` | Replace with committed woff2 files (same families, weights, latin subset), self-hosted. |
| `https://images.unsplash.com`, `https://picsum.photos` | `LazyImage.example.tsx` only | No (not routed) | Drop |
| Same origin: `/search-index.json`, `/{lang}/blog/{slug}/share/*.jpg` and `og.png` (fetched for Web Share), content image URLs (fetched for download), `/sw.js` | user actions | Yes | Keep |
| Outbound share intents: facebook.com, linkedin.com, twitter.com, tumblr.com, api.whatsapp.com, telegram.me | user click, popup | Yes | Keep as outbound links |
| Outbound links: github.com, linkedin.com/in, x.com, threads.net (hidden), the 9 company sites, `expense.` / `ig.` / `note.` / `vim.halosyahrul.com`, `mailto:` | user click | Yes | Keep |

- [x] After the rewrite, no request at page load leaves `halosyahrul.com` (check in the DevTools network tab on every route). (built HTML only references same-origin resources and the CSP is `default-src 'self'`; not checked in DevTools)
- [x] KaTeX fonts, Prism CSS, and the app fonts are all self-hosted.

---

## 6. Server-at-runtime needs

What the current Docker `next start` deployment does at request time:
1. `src/proxy.ts`: injects `x-request-domain/url/pathname/search/language` headers and rewrites unknown first segments to `/not-found`. On a static build the headers are meaningless (`IS_STATIC` returns `en`), and the 404 can be handled by the file server.
2. `headers.config.js`: `X-XSS-Protection: 1; mode=block` and `X-Content-Type-Options: nosniff` on every path, plus CORS headers on `/api/*` (there are no API routes). Move the first two to Caddy.
3. `next/image` optimizer `/_next/image` for the header logo (`/android-chrome-192x192.png`) and the About avatar. Replace with plain `<img>` (`width`/`height`, `loading="eager"` for the avatar, which the current `priority` implies).
4. Trailing-slash 308 redirects and the 404 status code. The static file server has to do both.
5. `/api/revalidate`, called by `src/scripts/app:revalidate.ts` and `.github/workflows/revalidation.yml`: **does not exist** (no `src/app/api`). Dead. Drop both.

**After the rewrite, nothing needs a server.** Every route, image, feed, sitemap, robots file, and search index is a build artifact. Only file-server config remains: 404 page, headers, www redirect, trailing slash, compression.

- [x] No `+server.ts` / `+page.server.ts` that needs runtime. Every route has `export const prerender = true` and the build fails on an unprerendered route (`strict: true`).
- [x] Security headers re-added at Caddy. (changed: headers are set in deploy/nginx.conf in the static web container, not in Caddy)
- [x] 404 fallback page served with status 404.

---

## 7. Tests

- None. No test runner, no test files, no `test` script. CI (`integration.yml`) runs `npm run lint` only. The AI review workflow describes CI as "install and lint only, not tests/build".
- [x] Before the cutover, add at least a build check: crawl the prerendered output and compare its URL list with section 2, and diff `sitemap.xml`, `robots.txt`, `search-index.json` and `rss/*` against the current build's output. (done: the prerender crawl fails on any broken link or missing anchor; `node scripts/compare-build.mjs <old out/> build` diffs URLs, robots, sitemap, search index and feeds. Run against the old static export: same URL set (minus Next's `/_not-found`, plus `/icons.svg`), same robots, sitemap and search index; feeds differ only by the build time, `&#39;` vs `'`, and the MDX comment leak that is now fixed)

---

## 8. Build and deploy

Current:
- **Dockerfile**: single stage `node:22-slim`, `npm ci` (full devDeps), `COPY . .`, `npm run build`, `chown .next`, `NODE_ENV=production`, user `node`, `next start -H 0.0.0.0 -p 3000`, image about 1 GB. The build itself writes `public/rss/*` and needs network for Google Fonts.
- **deploy/compose.yaml**: `web` = `ghcr.io/syahrularifuddin/halosyahrul.com:latest` with a healthcheck (`node -e fetch('http://127.0.0.1:3000/')` every 30s, start period 20s) and `restart: unless-stopped`. `caddy:2-alpine` exposes 80, 443, and 443/udp, gets `DOMAIN` from `.env` (required), mounts `./Caddyfile` read-only plus the `caddy_data` and `caddy_config` volumes, joins the networks `default` and external `edge`, and waits for `web` to be healthy. Logging is json-file, 10m × 3.
- **deploy/Caddyfile**: `{$DOMAIN}` → `encode zstd gzip` + `reverse_proxy web:3000`; `www.` → 301; plus the sibling apps on the shared `edge` network (`expense.` api/web, `ig.` api/download/web, `note.` api/web, `vim.` nginx). Those sibling blocks must stay untouched.
- **Workflows** (3 of them call shared workflows in `syahrularifuddin/workflows@main`):
  - `deploy.yml` (push to main, or dispatch; concurrency `deploy-production`) → `deploy-vps.yml`: builds and pushes the image from context `.` to GHCR, copies `deploy/compose.yaml` and `deploy/Caddyfile` to `/opt/halosyahrul`, runs `compose up -d`, then `docker compose restart caddy`. Secrets: `VPS_HOST/USER/SSH_KEY/PORT/TARGET_PATH`. Optional var `RUNNER`.
  - `integration.yml` (PR to main) → `js.yml` with `npm run lint`.
  - `llm-review.yml` (after CI completes, or dispatch) → `ai-review.yml`.
  - `cloudinary.yml` (manual): `npm run cloudinary:sync`. Deletes the `halosyahrul.com/media/` prefix, then re-uploads images 7 at a time. It cannot work today because the cloud name is empty in `sites.ts`.
  - `lighthouse.yml` (manual; cron commented out): curls `pgsi.nouverse.com` with `PAGESPEED_API_KEY`, writes SVGs to `public/media/web-reports/pagespeed`, commits and pushes. Uses `actions/checkout@v2` and `ad-m/github-push-action@master`.
  - `revalidation.yml` (manual): dead (section 6).

What changes when the output becomes static files:
- [x] The image becomes a multi-stage build (node builds `build/`, then a static server stage), or Caddy serves `build/` directly from a volume. No Node at runtime.
- [x] The compose healthcheck can no longer use `node -e fetch`. Use `wget -q --spider` / `caddy` probes, or drop the `web` service if Caddy serves the files itself.
- [x] The Caddyfile `{$DOMAIN}` block moves from `reverse_proxy web:3000` to `root * /srv/site`, `try_files {path} {path}.html {path}/index.html`, `file_server`, `handle_errors` → `rewrite * /404.html` with status kept as 404, `header` for `X-Content-Type-Options nosniff` and `X-XSS-Protection "1; mode=block"`, `encode zstd gzip`. Sibling blocks unchanged. (changed: the web image runs nginx (deploy/nginx.conf: root, try_files, 404, headers); Caddy keeps `encode` + `reverse_proxy web:80`; sibling blocks unchanged)
- [x] Cache headers: long-lived `immutable` for hashed `/_app/immutable/*`; no-cache for HTML, `sw.js`, `site.webmanifest`.
- [x] `deploy-vps.yml` inputs (`images` context `.`) still work if the Dockerfile stays at the root.
- [x] `check-build-limits` is retargeted at `build/` and runs in CI (Cloudflare Pages thresholds stay, in case that is the target).
- [x] Remove `revalidation.yml` and `app:revalidate`. Decide what happens to `cloudinary.yml` and `lighthouse.yml` (section 9). (revalidation.yml, cloudinary.yml and the scripts removed; lighthouse.yml kept per §10.14)
- [x] CI should also run `npm run build` (today it only lints), so prerender failures surface on PRs.

---

## 9. Open questions and risky items

1. **MDX → Svelte.** Posts are MDX compiled by mdx-bundler and **evaluated in the browser** with `new Function` (`getMDXComponent`). Options: mdsvex, or unified at build time producing HTML plus a few Svelte islands. Every content file has JSX comments `{/* … */}`; mdsvex treats `{…}` as Svelte expressions, so these will break or render. Strip them in a preprocess step. Stateful MDX (`<State>` / `<State.Observe>` render props), `<Button>`, and `<TwitterScript>` have no direct Svelte equivalent. No current post uses them; confirm they can be dropped or redesigned.
2. **`/blog/page/N` resets to page 1 after hydration** (3.4). Copy the bug, or make pagination real (static list per page, or `?page=` in the URL)?
3. **Canonicals point to `/en/...`** for default URLs, `/resume`'s canonical 404s, and there are no hreflang tags. Keep that exactly (per "identical"), or fix it (canonical = default URL, add `hreflang` en/id/x-default)? This changes SEO signals.
4. **`<html lang>` is `en-us` in SSR on `/id/*`** (the root layout cannot see the route lang) and is fixed later by JS. The static rewrite can emit `id-id` directly. Treat that as an intended improvement?
5. **`/en/*` duplicate routes.** Keep (as now, and listed in the sitemap), or redirect them to the unprefixed URLs?
6. **Docs pages describe the old stack**: versions read from package.json, the next/font text, Tailwind/daisyUI token parsing from `globals.css` (a format the plain-CSS rewrite will not have), refractor/Prism snippets, and the React components showcase. Two broken assets: the missing example post (4 images 404) and the missing Components banner. Rewrite the content, keep the structure, and fix the broken references?
7. **OG/share images** depend on `next/og`. Replace with `satori` + `@resvg/resvg-js` (PNG) + `sharp` (JPEG) inside prerendered `+server.ts` endpoints. Output must match pixel for pixel; font loading and the `lineClamp` support in satori need verifying. `og:default` script too.
8. **RSS** is a build side effect that leaks JSX comments and depends on the build TZ. Generate it from a prerendered endpoint instead of `public/`. Fix the comment leak? Pin `TZ=UTC` (also affects dayjs date parsing and display: `dt(date)` is local time).
9. **Theme cookie** compatibility: keep the name `app_theme_state` and the JSON-quoted value so returning visitors keep their choice. Should the cookie get `SameSite=Lax`?
10. **Service worker**: same file, but bump `CACHE_VERSION` to `v2` at cutover so cached `/_next/*` entries from the Next build are purged (network-first means no stale pages, but the cache only grows).
11. **Hosting target**: `check-build-limits.mjs` targets Cloudflare Pages, but deploy is VPS + Caddy. Which one is the static output for?
12. Known current bugs to decide on (copy or fix):
    - TopLoader completes instantly.
    - Menu `includes()` false positives.
    - Share URLs are not encoded, and the Facebook quote contains the raw tags array.
    - Internal links in `id` markdown go to English pages.
    - Home Projects crashes if no project has `home: true`.
    - Footer email has no empty guard.
    - The footer year is frozen at build time.
13. **Dead or optional features to confirm before dropping**: Disqus, umami, Cloudinary (script + workflow + `cloudinary()`), ChatLoop (never rendered), useMood cycling, `About.locales`, `WORK` section (empty), `rehype-responsive-tables` (never wired).
14. **Workflows**: `lighthouse.yml` commits binaries into `public/media` with old action versions. Keep it, update it, or drop it? Shared workflows live in another repo (`syahrularifuddin/workflows`), so changes to the image or build contract have to stay compatible with `deploy-vps.yml` and `js.yml`.
15. Undeclared transitive deps currently used directly (sharp, github-slugger, katex, refractor). Declare them explicitly in the new package.json.
16. `docs/observability-plan.md` (untracked) was not reviewed. Check that it does not plan runtime telemetry that conflicts with "no third-party runtime requests".

---

## 10. Decisions taken for the rewrite

Defaults chosen so the work is not blocked; each can be reversed. Items marked "fix" are listed as intentional differences in the final report.

1. **Content**: unified/remark/rehype at build time (gfm, math + KaTeX, slug, autolink headings, Prism via rehype-prism-plus, code titles). HTML is prerendered; no MDX evaluation in the browser. JSX comments `{/* … */}` are stripped before parsing (also fixes the RSS leak). `<State>`, `<Button>` and `<TwitterScript>` MDX components are dropped: no post uses them, and the Twitter widget is a third-party script. mdsvex is not used.
2. **Pagination**: fix. `/blog/page/N` renders page N statically and stays there after hydration.
3. **Canonicals / hreflang**: fix. Canonical = the unprefixed URL for `en`, `/id/...` for `id`; add `hreflang` en, id and x-default.
4. **`<html lang>`**: emitted correctly per route at build time (`id-id` on `/id/*`).
5. **`/en/*` routes**: kept and prerendered, as now, so existing URLs keep working.
6. **Docs pages**: same routes and structure; content rewritten to describe the new stack and tokens (read from `tokens.css` at build time). Broken assets removed.
7. **OG / share images**: satori + @resvg/resvg-js (+ sharp for JPEG) in prerendered `+server.ts` endpoints. Build-time only.
8. **RSS / JSON feed, sitemap, robots, search index**: prerendered endpoints. Build runs with `TZ=UTC`.
9. **Theme**: system/light/dark kept, same cookie name and JSON-quoted value, `SameSite=Lax` added. The reference design is light-only; dark tokens are derived from it.
10. **Service worker**: same strategy (network-first, offline page), `CACHE_VERSION` bumped to `v2`.
11. **Hosting**: VPS + Caddy serving the static `build/` folder. Docker image becomes a multi-stage build ending in a static file server. `check-build-limits` kept and pointed at `build/`.
12. **Known bugs**: fixed (top loader, menu active-state false positives, unencoded share URLs, id internal links, Projects crash with no `home: true`, footer email guard, footer year computed in the browser).
13. **Dropped (privacy rule outranks parity)**: umami, Disqus, Cloudinary (helper, sync script, workflow), Twitter widget. Dead code not ported: ChatLoop (never rendered), mood cycling, `About.locales`, empty `WORK` section, `rehype-responsive-tables`, `revalidation.yml` + `app:revalidate`.
14. **Workflows**: `deploy.yml`, `integration.yml`, `llm-review.yml` keep their shared-workflow contracts; `integration.yml` also runs check, tests and build. `lighthouse.yml` left as is (manual, CI-time only).
15. **Fonts**: one self-hosted variable sans (DM Sans or Figtree, whichever is closer to the reference), system monospace stack for code. Gabarito, IBM Plex Mono and Shantell Sans are removed with the old design.
16. **Home mapping** (design spec Phase 4 was written for a tools site): hero media card = hero terminal; logo strip = Worked with; showcase tiles = projects; resource cards = latest writing; feature panel = the site's privacy promise; FAQ and CTA band use short new copy about the site (flagged in the report). Subnav = site sections (Home, Blog, Portfolio, Now, About, Docs).
