import type { Lang } from '#lib/i18n.ts';
import { AUTHOR_EMAIL } from '#lib/site.ts';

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
  buildingTitle: { en: "Things I'm building", id: 'Yang sedang saya bangun' },
  buildingDesc: { en: 'Products and side quests, in roughly that order.', id: 'Produk dan proyek sampingan, kurang lebih berurutan begitu.' },
  searchLabel: { en: 'Search projects', id: 'Cari proyek' },
  searchPlaceholder: { en: 'Search by name or description', id: 'Cari berdasarkan nama atau deskripsi' },
  noMatch: { en: 'No project matches “{q}”.', id: 'Tidak ada proyek yang cocok dengan “{q}”.' },
  fullPortfolio: { en: 'Full portfolio', id: 'Portfolio lengkap' },
  writingTitle: { en: 'Latest writing', id: 'Tulisan terbaru' },
  writingDesc: { en: "Notes from things that worked, and more from things that didn't.", id: 'Catatan dari hal yang berhasil, dan lebih banyak dari yang tidak.' },
  allPosts: { en: 'All posts', id: 'Semua tulisan' },
  privacyTitle: { en: 'Private by default', id: 'Privat sejak awal' },
  privacyDesc: { en: 'This site is a folder of static pages. It has no way to watch you read it.', id: 'Situs ini hanya kumpulan halaman statis. Tidak ada cara baginya untuk mengamati kamu membaca.' },
  privacyPanel: { en: 'Nothing leaves your browser', id: 'Tidak ada yang keluar dari browser kamu' },
  faqTitle: { en: 'Questions', id: 'Pertanyaan' },
  ctaTitle: { en: "Let's talk", id: 'Ayo ngobrol' },
  ctaDesc: { en: 'Questions, ideas or work: my inbox is open.', id: 'Pertanyaan, ide, atau pekerjaan: inbox saya terbuka.' },
  ctaLabel: { en: 'Send an email', id: 'Kirim email' }
};

export const PRIVACY_POINTS: Record<Lang, string[]> = {
  en: [
    'No analytics, no trackers, no ads.',
    'No cookies, except one that remembers your light or dark theme if you pick one.',
    'No third-party requests: fonts, scripts and images all come from this domain.',
    'Works offline: a service worker keeps the pages you have already opened.'
  ],
  id: [
    'Tanpa analytics, tanpa pelacak, tanpa iklan.',
    'Tanpa cookie, kecuali satu untuk mengingat tema terang atau gelap kalau kamu memilihnya.',
    'Tanpa request ke pihak ketiga: font, script, dan gambar semuanya dari domain ini.',
    'Bisa dibuka offline: service worker menyimpan halaman yang sudah pernah kamu buka.'
  ]
};

export const FAQ: Record<Lang, { question: string; answer: string }[]> = {
  en: [
    { question: 'Who are you?', answer: "I'm Syahrul Arifuddin, a software developer based in Indonesia. The About page has the longer version." },
    { question: 'What do you write about?', answer: 'Notes from building software: what worked, what broke, and what I learned fixing it. Posts are tagged, so the blog can be filtered by topic.' },
    { question: 'Is the site in English or Indonesian?', answer: 'Both. Every page has an English and an Indonesian version; switch with the language menu in the header.' },
    { question: 'Do you track visitors?', answer: 'No. There are no analytics or third-party scripts, and the only cookie stores your theme choice. The source code is public if you want to check.' },
    { question: 'How can I get in touch?', answer: `Email me at ${AUTHOR_EMAIL}. GitHub and LinkedIn are linked in the footer.` }
  ],
  id: [
    { question: 'Kamu siapa?', answer: 'Saya Syahrul Arifuddin, software developer dari Indonesia. Versi lengkapnya ada di halaman About.' },
    { question: 'Blognya tentang apa?', answer: 'Catatan dari membangun software: apa yang berhasil, apa yang rusak, dan apa yang saya pelajari saat memperbaikinya. Tulisan diberi tag, jadi blog bisa difilter per topik.' },
    { question: 'Situs ini berbahasa Inggris atau Indonesia?', answer: 'Keduanya. Setiap halaman punya versi Inggris dan Indonesia; ganti lewat menu bahasa di header.' },
    { question: 'Apakah pengunjung dilacak?', answer: 'Tidak. Tidak ada analytics atau script pihak ketiga, dan satu-satunya cookie hanya menyimpan pilihan tema. Source code-nya publik kalau kamu ingin memeriksa.' },
    { question: 'Bagaimana cara menghubungi kamu?', answer: `Kirim email ke ${AUTHOR_EMAIL}. GitHub dan LinkedIn ada di footer.` }
  ]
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

export const SHARE = {
  share: { en: 'Share', id: 'Bagikan' },
  copied: { en: 'Copied!', id: 'Tersalin!' },
  copy: { en: 'Copy Link', id: 'Salin Tautan' }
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
