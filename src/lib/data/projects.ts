import type { Lang } from '#lib/i18n.ts';

export interface Project {
  id: string;
  /** short name, e.g. the repo or domain */
  tag: string;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
  chips: string[];
  liveUrl?: string;
  sourceUrl?: string;
  /** listed first on Home */
  home?: boolean;
}

/** Everything the Portfolio page and the Home projects showcase show. */
export const PROJECTS: Project[] = [
  {
    id: 'tools',
    tag: 'tools.halosyahrul.com',
    liveUrl: 'https://tools.halosyahrul.com',
    sourceUrl: 'https://github.com/syahrularifuddin/tools',
    title: {
      en: '543 tools, zero network calls.',
      id: '543 tool, tanpa satu pun panggilan jaringan.'
    },
    summary: {
      en: 'A static, offline-first toolbox of 543 small utilities in 20 categories: text, developer, data, images, PDF, security and more. Everything runs in the browser tab with no backend, analytics or third-party requests; each tool loads only its own code, state can be shared through the URL fragment, and every page is checked with axe in light and dark mode.',
      id: 'Kumpulan 543 utilitas kecil dalam 20 kategori yang statis dan offline-first: teks, developer, data, gambar, PDF, keamanan, dan lainnya. Semuanya berjalan di tab browser tanpa backend, analytics, atau request ke pihak ketiga; setiap tool hanya memuat kodenya sendiri, state bisa dibagikan lewat fragment URL, dan setiap halaman dicek dengan axe di mode terang dan gelap.'
    },
    chips: ['Astro', 'Svelte', 'TypeScript', 'Playwright', 'Docker']
  },
  {
    id: 'expense-tracker',
    tag: 'expense-tracker',
    liveUrl: 'https://expense.halosyahrul.com',
    sourceUrl: 'https://github.com/syahrularifuddin/expense-tracker',
    title: {
      en: 'From inbox to insight.',
      id: 'Dari inbox menjadi insight.'
    },
    summary: {
      en: 'A production-minded personal finance app that turns bank and e-wallet notification emails into structured transactions. I designed the Rust API, PostgreSQL data model, authentication flow, and Next.js dashboard with a mock mode for fast, safe evaluation.',
      id: 'Aplikasi keuangan pribadi dengan pendekatan production-minded yang mengubah email notifikasi bank dan e-wallet menjadi transaksi terstruktur. Saya merancang API Rust, model data PostgreSQL, alur autentikasi, dan dashboard Next.js dengan mock mode untuk evaluasi yang cepat dan aman.'
    },
    chips: ['Rust', 'Axum', 'Next.js', 'PostgreSQL', 'Docker']
  },
  {
    id: 'ig-grabber',
    tag: 'ig-grabber',
    liveUrl: 'https://ig.halosyahrul.com',
    sourceUrl: 'https://github.com/syahrularifuddin/ig-grabber',
    title: {
      en: 'A resilient media pipeline.',
      id: 'Pipeline media yang tangguh.'
    },
    summary: {
      en: 'A full-stack media downloader built around the realities of modern web extraction: browser-like TLS/HTTP2 fingerprints, layered extraction strategies, session-aware access, and backend-proxied downloads that avoid browser CORS constraints.',
      id: 'Downloader media full-stack yang dibangun untuk menghadapi realitas ekstraksi web modern: fingerprint TLS/HTTP2 seperti browser, strategi ekstraksi berlapis, akses berbasis sesi, dan download melalui backend untuk menghindari batasan CORS browser.'
    },
    chips: ['Rust', 'Axum', 'Next.js', 'TypeScript', 'Docker']
  },
  {
    id: 'note',
    tag: 'note.halosyahrul.com',
    liveUrl: 'https://note.halosyahrul.com',
    sourceUrl: 'https://github.com/syahrularifuddin/note',
    title: {
      en: 'A notebook built to protect your thoughts.',
      id: 'Notebook yang menjaga ide Anda.'
    },
    summary: {
      en: 'A self-hosted, Notion-inspired notebook where reliability is a feature: block editing, nested pages, FTS5 search, conflict-aware saves, draft recovery, and security-conscious sessions and uploads.',
      id: 'Notebook self-hosted bergaya Notion dengan reliability sebagai fitur: block editing, nested pages, pencarian FTS5, penyimpanan yang sadar konflik, pemulihan draft, serta sesi dan upload yang memperhatikan keamanan.'
    },
    chips: ['Rust', 'SQLite', 'SvelteKit', 'Tiptap', 'Docker']
  },
  {
    id: 'vim-game',
    tag: 'vim.halosyahrul.com',
    liveUrl: 'https://vim.halosyahrul.com',
    sourceUrl: 'https://github.com/syahrularifuddin/vim-game',
    title: {
      en: 'Learn Vim by playing.',
      id: 'Belajar Vim sambil bermain.'
    },
    summary: {
      en: 'A retro terminal dungeon crawler that builds Vim muscle memory with real keystrokes in a real Vim emulator. Every challenge has a par keystroke count, spaced repetition brings commands back until they stick, and CI replays every par solution across Chromium, Firefox, and WebKit.',
      id: 'Dungeon crawler bergaya terminal retro yang membangun muscle memory Vim dengan keystroke asli di emulator Vim sungguhan. Setiap tantangan punya target jumlah keystroke (par), spaced repetition mengulang perintah sampai benar-benar melekat, dan CI menjalankan ulang setiap solusi par di Chromium, Firefox, dan WebKit.'
    },
    chips: ['TypeScript', 'CodeMirror 6', 'Vite', 'Playwright', 'Docker']
  },
  {
    id: 'halosyahrul',
    tag: 'halosyahrul.com',
    liveUrl: 'https://halosyahrul.com',
    sourceUrl: 'https://github.com/syahrularifuddin/halosyahrul.com',
    title: {
      en: 'Personal Portfolio & Engineering Blog',
      id: 'Portofolio & Blog Engineering'
    },
    summary: {
      en: 'A bilingual portfolio and technical publishing platform built with SvelteKit and TypeScript, prerendered to static HTML with no third-party requests. Owned end to end, from application development to containerized deployment on a self-managed VPS, with automated delivery through GitHub Actions.',
      id: 'Platform portofolio dan publikasi teknis bilingual berbasis SvelteKit dan TypeScript, di-prerender menjadi HTML statis tanpa request ke pihak ketiga. Dikembangkan dan dikelola secara menyeluruh, dari pengembangan aplikasi hingga deployment berbasis container di VPS yang dikelola sendiri, dengan otomatisasi melalui GitHub Actions.'
    },
    chips: ['SvelteKit', 'TypeScript', 'Docker', 'GitHub Actions'],
    home: true
  }
];

/** `home: true` projects first (in their order), then the rest; works when none is flagged. */
export function homeOrder(projects: Project[]): Project[] {
  return [...projects.filter((p) => p.home), ...projects.filter((p) => !p.home)];
}

/** Case-insensitive substring match over the name (tag + title) and the summary. */
export function filterProjects(projects: Project[], query: string, lang: Lang): Project[] {
  const q = query.trim().toLowerCase();
  if (!q) return projects;
  return projects.filter((p) => `${p.tag}\n${p.title[lang]}\n${p.summary[lang]}`.toLowerCase().includes(q));
}

/** `https://expense.halosyahrul.com` → `expense.halosyahrul.com` */
export function displayHost(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
