import type { SearchIndex, SearchIndexPost } from '#lib/blog/search-index.ts';
import { type Lang, localizePath, pickLocale } from '#lib/i18n.ts';

/** The home hero terminal: command parsing and output, no DOM. */

export interface Line {
  /** `cmd` gets a `$` prompt, `muted` is dimmed, `mood` gets the dimmed `# as usual` suffix */
  kind: 'cmd' | 'out' | 'muted' | 'mood';
  text: string;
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
  asUsual: { en: '# as usual', id: '# as usual' },
  help: {
    en: 'commands: whoami, cat now.txt, cat mood.txt, ls posts, open <slug|number>, clear',
    id: 'commands: whoami, cat now.txt, cat mood.txt, ls posts, open <slug|nomor>, clear'
  },
  nowEmpty: { en: 'now.txt is empty. Probably asleep.', id: 'now.txt kosong. Mungkin lagi tidur.' },
  loading: { en: 'fetching posts…', id: 'mengambil tulisan…' },
  loadFailed: { en: 'ls: cannot read posts (network). Try again?', id: 'ls: gagal membaca tulisan (network). Coba lagi?' },
  lsHint: { en: '→ open 1 to read the first one', id: '→ open 1 untuk membaca yang pertama' },
  lsUsage: { en: 'ls: only posts lives here. Try ls posts', id: 'ls: di sini cuma ada posts. Coba ls posts' },
  openUsage: { en: 'usage: open <slug|number>, see ls posts', id: 'cara pakai: open <slug|nomor>, lihat ls posts' },
  openNotFound: { en: 'open: no such post:', id: 'open: tulisan tidak ditemukan:' },
  opening: { en: 'opening', id: 'membuka' },
  catUsage: { en: 'cat: try now.txt or mood.txt', id: 'cat: coba now.txt atau mood.txt' },
  catMissing: { en: 'No such file or directory', id: 'No such file or directory' },
  sudo: {
    en: 'syahrul is not in the sudoers file. This incident will be reported.',
    id: 'syahrul is not in the sudoers file. Insiden ini akan dilaporkan.'
  },
  notFound: { en: 'command not found: {cmd}, try help', id: 'command not found: {cmd}, coba help' },
  // The mood used to cycle on a portrait click (removed); it is a constant now.
  mood: { en: 'tinkering ☕', id: 'ngulik ☕' }
};

export function terminalText(lang: Lang) {
  return pickLocale(LOCALES, lang);
}

const out = (text: string): Line => ({ kind: 'out', text });

export function welcomeLines(lang: Lang): Line[] {
  return [
    { kind: 'cmd', text: 'whoami' },
    out('syahrul'),
    { kind: 'cmd', text: 'cat mood.txt' },
    { kind: 'mood', text: terminalText(lang).mood }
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
      if (arg === 'mood.txt') return reply({ kind: 'mood', text: t.mood });
      return reply(out(arg ? `cat: ${arg}: ${t.catMissing}` : t.catUsage));
    case 'ls':
      if (arg === 'posts' || arg === 'posts/') return { lines: [echo], pending: { kind: 'muted', text: t.loading }, next: listPosts(ctx) };
      return reply(out(t.lsUsage));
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
