import type { Lang } from '#lib/i18n.ts';

/** Page copy, `{ key: { en, id } }` tables for `pickLocale`. */

export const HOME = {
  greeting: { en: "halo, I'm Syahrul 👋", id: 'halo, saya Syahrul 👋' },
  headlineStart: { en: 'Building things, and writing down ', id: 'Membangun sesuatu, lalu mencatat ' },
  headlineAccent: { en: 'what I learn.', id: 'yang saya pelajari.' },
  lead: {
    en: "Welcome to my corner of the internet: the projects I work on, notes, and things I'm learning along the way.",
    id: 'Selamat datang di sudut kecil saya di internet: proyek yang saya kerjakan, catatan, dan hal yang sedang saya pelajari.'
  },
  seeWork: { en: 'See my work', id: 'Lihat karya saya' },
  readBlog: { en: 'Read the blog', id: 'Baca blog' },
  currentlyLabel: { en: 'Currently:', id: 'Sekarang:' },
  statusPlace: { en: 'Indonesia, WIB', id: 'Indonesia, WIB' },
  workedWith: { en: 'Worked with', id: 'Pernah bekerja dengan' },
  pauseLogos: { en: 'Pause the logos', id: 'Jeda logo' },
  playLogos: { en: 'Play the logos', id: 'Jalankan logo' },
  buildingTitle: { en: "Things I'm building", id: 'Yang sedang saya bangun' },
  buildingDesc: { en: 'Products and side quests, in roughly that order.', id: 'Produk dan proyek sampingan, kurang lebih berurutan begitu.' },
  searchLabel: { en: 'Search projects', id: 'Cari proyek' },
  searchPlaceholder: { en: 'Search by name or description', id: 'Cari berdasarkan nama atau deskripsi' },
  noMatch: { en: 'No project matches “{q}”.', id: 'Tidak ada proyek yang cocok dengan “{q}”.' },
  fullPortfolio: { en: 'Full portfolio', id: 'Portfolio lengkap' },
  writingTitle: { en: 'Latest writing', id: 'Tulisan terbaru' },
  writingDesc: { en: "Notes from things that worked, and more from things that didn't.", id: 'Catatan dari hal yang berhasil, dan lebih banyak dari yang tidak.' },
  allPosts: { en: 'All posts', id: 'Semua tulisan' },
  ctaTitle: { en: "Let's talk", id: 'Ayo ngobrol' },
  ctaDesc: { en: 'Questions, ideas or work: my inbox is open.', id: 'Pertanyaan, ide, atau pekerjaan: inbox saya terbuka.' },
  ctaLabel: { en: 'Send an email', id: 'Kirim email' }
};

export const PROJECT_TILE = {
  live: { en: 'Live site', id: 'Situs live' },
  source: { en: 'Source', id: 'Kode sumber' }
};

export const PORTFOLIO = {
  title: { en: 'Portfolio', id: 'Portfolio' },
  desc: { en: 'Things I build and run.', id: 'Hal-hal yang saya bangun dan jalankan.' },
  weekendTitle: { en: 'Personal projects', id: 'Proyek pribadi' },
  weekendDesc: { en: 'Small products, experiments, and deliberate practice beyond the day job.', id: 'Produk kecil, eksperimen, dan latihan terarah di luar pekerjaan utama.' }
};

export const NOW = {
  currentlyLabel: { en: 'Currently', id: 'Sekarang' },
  lastUpdated: { en: 'Last updated', id: 'Terakhir diperbarui' }
};

export const NOT_FOUND = {
  title: { en: 'Page Not Found', id: 'Halaman Tidak Ditemukan' },
  line: {
    en: 'This page wandered off, or never existed. Probably a link I broke along the way.',
    id: 'Halaman ini hilang, atau memang tidak pernah ada. Mungkin link yang saya rusak di tengah jalan.'
  },
  button: { en: 'Go Home', id: 'Kembali ke Beranda' },
  latest: { en: 'Or read something recent', id: 'Atau baca tulisan terbaru' }
};

/** "More on this site" tiles at the bottom of About and Now. */
export const RELATED_TITLE = { en: 'More on this site', id: 'Lainnya di situs ini' };

export const RELATED: { href: string; label: string; icon: 'pen-tool' | 'briefcase' | 'clock' | 'user'; description: Record<Lang, string> }[] = [
  { href: '/blog', label: 'Blog', icon: 'pen-tool', description: { en: 'Notes and write-ups, filterable by tag.', id: 'Catatan dan tulisan, bisa difilter berdasarkan tag.' } },
  { href: '/portfolio', label: 'Portfolio', icon: 'briefcase', description: { en: 'Projects I build and run, with their source code.', id: 'Proyek yang saya bangun dan jalankan, beserta source code-nya.' } },
  { href: '/now', label: 'Now', icon: 'clock', description: { en: "What I'm focused on right now.", id: 'Hal yang sedang saya fokuskan sekarang.' } },
  { href: '/about', label: 'About', icon: 'user', description: { en: 'Who I am and what this site is.', id: 'Siapa saya dan situs apa ini.' } }
];
