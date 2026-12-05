import type { SearchIndex, SearchIndexPost } from '#lib/blog/search-index.ts';
import { type Lang, localizePath, pickLocale } from '#lib/i18n.ts';
import { AUTHOR_EMAIL, SOCIAL_LINKS } from '#lib/site.ts';

/** The home hero terminal: command parsing and output, no DOM. */

export interface Line {
  /** `cmd` gets a `$` prompt, `muted` is dimmed, `mood` gets `note` as a dimmed suffix */
  kind: 'cmd' | 'out' | 'muted' | 'mood';
  text: string;
  note?: string;
}

export interface TerminalContext {
  lang: Lang;
  /** the "currently" line of the Now page */
  currently?: string;
  /** posts printed by the last `ls posts`, for `open <n>` */
  listed: SearchIndexPost[];
  loadIndex: () => Promise<SearchIndex>;
}

export interface AsyncResult {
  lines: Line[];
  /** replaces `listed` */
  listed?: SearchIndexPost[];
  /** localized path to navigate to */
  goto?: string;
}

export interface CommandResult {
  clear?: boolean;
  /** printed right away (the echoed command comes first) */
  lines: Line[];
  /** shown while `next` runs, then removed */
  pending?: Line;
  next?: Promise<AsyncResult>;
}

const POSTS_LISTED = 5;

const LOCALES = {
  inputLabel: { en: 'Terminal: type a command, try help', id: 'Terminal: ketik command, coba help' },
  placeholder: { en: 'try help', id: 'coba help' },
  help: {
    en: 'commands: whoami, ls, cat <file>, ls posts, open <slug|number>, date, echo, clear',
    id: 'commands: whoami, ls, cat <file>, ls posts, open <slug|nomor>, date, echo, clear'
  },
  dateSuffix: { en: 'WIB, probably coding', id: 'WIB, mungkin lagi ngoding' },
  exit: { en: "there is no exit. You're home.", id: 'tidak ada jalan keluar. Kamu sudah di rumah.' },
  cd: { en: 'cd: this site has one folder. Try ls', id: 'cd: situs ini cuma punya satu folder. Coba ls' },
  nowEmpty: { en: 'now.txt is empty. Probably asleep.', id: 'now.txt kosong. Mungkin lagi tidur.' },
  loading: { en: 'fetching posts…', id: 'mengambil tulisan…' },
  loadFailed: { en: 'ls: cannot read posts (network). Try again?', id: 'ls: gagal membaca tulisan (network). Coba lagi?' },
  lsHint: { en: '→ open 1 to read the first one', id: '→ open 1 untuk membaca yang pertama' },
  lsMissing: { en: 'ls: {arg}: No such file or directory', id: 'ls: {arg}: No such file or directory' },
  openUsage: { en: 'usage: open <slug|number>, see ls posts', id: 'cara pakai: open <slug|nomor>, lihat ls posts' },
  openNotFound: { en: 'open: no such post:', id: 'open: tulisan tidak ditemukan:' },
  opening: { en: 'opening', id: 'membuka' },
  catUsage: { en: 'cat: which file? Try ls', id: 'cat: file yang mana? Coba ls' },
  catDir: { en: 'cat: posts: Is a directory. Try ls posts', id: 'cat: posts: Is a directory. Coba ls posts' },
  catMissing: { en: 'No such file or directory', id: 'No such file or directory' },
  sudo: {
    en: 'syahrul is not in the sudoers file. This incident will be reported.',
    id: 'syahrul is not in the sudoers file. Insiden ini akan dilaporkan.'
  },
  notFound: { en: 'command not found: {cmd}, try help', id: 'command not found: {cmd}, coba help' },
  // Shown before the page hydrates (and without JS), then swapped for the clock-based mood.
  mood: { en: 'tinkering ☕', id: 'ngulik ☕' },
  asUsual: { en: '# as usual', id: '# as usual' }
};

/** Moods by hour in Jakarta: each applies from its `from` hour until the next one. */
const MOODS: { from: number; en: string; id: string }[] = [
  { from: 0, en: 'debugging something that worked yesterday 🪲', id: 'debug sesuatu yang kemarin masih jalan 🪲' },
  { from: 5, en: 'waiting for the coffee to kick in ☕', id: 'nunggu kopinya bekerja ☕' },
  { from: 9, en: 'deep in a refactor, send snacks 🔧', id: 'lagi tenggelam di refactor, kirim camilan 🔧' },
  { from: 12, en: 'lunch first, then one more commit 🍜', id: 'makan siang dulu, habis itu satu commit lagi 🍜' },
  { from: 14, en: 'shipping small things 🚀', id: 'ngirim hal-hal kecil ke production 🚀' },
  { from: 18, en: 'writing down what broke today ✍️', id: 'nyatat apa yang rusak hari ini ✍️' },
  { from: 21, en: 'one more side project, then bed 🌙', id: 'satu side project lagi, habis itu tidur 🌙' }
];

const JAKARTA_TIME = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** The mood for a moment, with the Jakarta time as its note. No `now` gives the static pre-hydration line. */
export function moodLine(lang: Lang, now?: Date): Line {
  const t = terminalText(lang);
  if (!now) return { kind: 'mood', text: t.mood, note: t.asUsual };
  const time = JAKARTA_TIME.format(now);
  const hour = Number(time.slice(0, 2));
  const mood = MOODS.findLast((m) => hour >= m.from)!;
  return { kind: 'mood', text: mood[lang], note: `# ${time} WIB` };
}

const PRIVACY: Record<Lang, string[]> = {
  en: [
    'no analytics, no trackers, no ads',
    'no cookies, except one for your theme if you pick one',
    'no third-party requests: everything comes from this domain',
    'works offline: a service worker keeps pages you opened'
  ],
  id: [
    'tanpa analytics, tanpa pelacak, tanpa iklan',
    'tanpa cookie, kecuali satu untuk tema kalau kamu memilihnya',
    'tanpa request pihak ketiga: semuanya dari domain ini',
    'bisa offline: service worker menyimpan halaman yang sudah dibuka'
  ]
};

export function terminalText(lang: Lang) {
  return pickLocale(LOCALES, lang);
}

const out = (text: string): Line => ({ kind: 'out', text });

const FILES = 'posts/  now.txt  mood.txt  privacy.txt  contact.txt';

const CONTACT: Line[] = [out(`email     ${AUTHOR_EMAIL}`), ...SOCIAL_LINKS.map((link) => out(`${link.name.toLowerCase().padEnd(10)}${link.href}`))];

export function welcomeLines(lang: Lang, now?: Date): Line[] {
  return [
    { kind: 'cmd', text: 'whoami' },
    out('syahrul'),
    { kind: 'cmd', text: 'cat mood.txt' },
    moodLine(lang, now),
    { kind: 'cmd', text: 'ls' },
    out(FILES)
  ];
}

async function listPosts(ctx: TerminalContext): Promise<AsyncResult> {
  const t = terminalText(ctx.lang);
  try {
    const posts = (await ctx.loadIndex())[ctx.lang].slice(0, POSTS_LISTED);
    return { listed: posts, lines: [...posts.map((post, i) => out(`${i + 1}  ${post.title}`)), { kind: 'muted', text: t.lsHint }] };
  } catch {
    return { lines: [out(t.loadFailed)] };
  }
}

async function openPost(arg: string, ctx: TerminalContext): Promise<AsyncResult> {
  const t = terminalText(ctx.lang);
  const n = Number(arg);
  let post = Number.isInteger(n) && n > 0 ? ctx.listed[n - 1] : undefined;
  if (!post) {
    try {
      post = (await ctx.loadIndex())[ctx.lang].find((item) => item.slug === arg);
    } catch {
      return { lines: [out(t.loadFailed)] };
    }
  }
  if (!post) return { lines: [out(`${t.openNotFound} ${arg}`)] };
  return { lines: [{ kind: 'muted', text: `${t.opening} ${post.slug}…` }], goto: localizePath(`/blog/${post.slug}`, ctx.lang) };
}

/** Input is trimmed and split on whitespace; the arguments are joined back with one space. */
export function runCommand(raw: string, ctx: TerminalContext): CommandResult {
  const t = terminalText(ctx.lang);
  const input = raw.trim();
  const [cmd = '', ...args] = input.split(/\s+/);
  const arg = args.join(' ');

  if (cmd === 'clear') return { clear: true, lines: [] };
  const echo: Line = { kind: 'cmd', text: input };
  const reply = (...lines: Line[]): CommandResult => ({ lines: [echo, ...lines] });

  switch (cmd) {
    case '':
      return reply();
    case 'help':
      return reply(out(t.help));
    case 'whoami':
      return reply(out('syahrul'));
    case 'cat':
      if (arg === 'now.txt') return reply(out(ctx.currently || t.nowEmpty));
      if (arg === 'mood.txt') return reply(moodLine(ctx.lang, new Date()));
      if (arg === 'privacy.txt') return reply(...PRIVACY[ctx.lang].map(out));
      if (arg === 'contact.txt') return reply(...CONTACT);
      if (arg === 'posts' || arg === 'posts/') return reply(out(t.catDir));
      return reply(out(arg ? `cat: ${arg}: ${t.catMissing}` : t.catUsage));
    case 'ls':
      if (!arg || arg === '.' || arg === '-la' || arg === '-l') return reply(out(FILES));
      if (arg === 'posts' || arg === 'posts/') return { lines: [echo], pending: { kind: 'muted', text: t.loading }, next: listPosts(ctx) };
      return reply(out(t.lsMissing.replace('{arg}', arg)));
    case 'date': {
      const locale = ctx.lang === 'id' ? 'id-ID' : 'en-GB';
      const now = new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', dateStyle: 'full', timeStyle: 'short' }).format(new Date());
      return reply(out(`${now} ${t.dateSuffix}`));
    }
    case 'echo':
      return reply(out(arg));
    case 'cd':
      return reply(out(t.cd));
    case 'exit':
      return reply(out(t.exit));
    case 'open':
      if (!arg) return reply(out(t.openUsage));
      return { lines: [echo], next: openPost(arg, ctx) };
    case 'sudo':
      return reply(out(t.sudo));
    default:
      return reply(out(t.notFound.replace('{cmd}', cmd)));
  }
}

/**
 * Arrow-key history. `index` is null while typing a new command. Up walks back
 * (clamped at the oldest), Down walks forward and then clears the input.
 */
export function historyStep(history: string[], index: number | null, key: 'ArrowUp' | 'ArrowDown'): { index: number | null; value: string } | null {
  if (!history.length) return null;
  const last = history.length - 1;
  const next = key === 'ArrowUp' ? (index === null ? last : Math.max(0, index - 1)) : index === null || index >= last ? null : index + 1;
  return { index: next, value: next === null ? '' : history[next]! };
}
