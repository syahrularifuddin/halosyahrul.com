import { describe, expect, it } from 'vitest';

import type { SearchIndex } from './blog/search-index';
import { historyStep, moodLine, runCommand, type TerminalContext, welcomeLines } from './terminal';

const post = (slug: string) => ({ title: `Title ${slug}`, description: '', slug, date: '2026-01-01' });
const INDEX: SearchIndex = { en: ['a', 'b', 'c', 'd', 'e', 'f'].map(post), id: [post('halo')] };

function ctx(over: Partial<TerminalContext> = {}): TerminalContext {
  return { lang: 'en', currently: 'Writing tests', listed: [], loadIndex: async () => INDEX, ...over };
}

const texts = (lines: { text: string }[]) => lines.map((l) => l.text);

describe('terminal commands', () => {
  it('starts with whoami and the mood', () => {
    expect(texts(welcomeLines('en'))).toEqual(['whoami', 'syahrul', 'cat mood.txt', 'tinkering ☕', 'ls', 'posts/  now.txt  mood.txt  privacy.txt  contact.txt']);
    expect(welcomeLines('id')[3]).toEqual({ kind: 'mood', text: 'ngulik ☕', note: '# as usual' });
  });

  it('picks the mood from the Jakarta clock', () => {
    // 01:30 UTC is 08:30 WIB
    expect(moodLine('en', new Date('2026-01-01T01:30:00Z'))).toEqual({ kind: 'mood', text: 'waiting for the coffee to kick in ☕', note: '# 08:30 WIB' });
    expect(moodLine('id', new Date('2026-01-01T17:00:00Z')).note).toBe('# 00:00 WIB');
    expect(moodLine('en', new Date('2026-01-01T16:59:00Z')).text).toBe('one more side project, then bed 🌙');
  });

  it('echoes the trimmed command, then answers', () => {
    expect(runCommand('  whoami  ', ctx()).lines).toEqual([
      { kind: 'cmd', text: 'whoami' },
      { kind: 'out', text: 'syahrul' }
    ]);
    expect(texts(runCommand('', ctx()).lines)).toEqual(['']);
    expect(runCommand('clear', ctx())).toEqual({ clear: true, lines: [] });
    expect(texts(runCommand('help', ctx({ lang: 'id' })).lines)[1]).toContain('<slug|nomor>');
  });

  it('handles cat', () => {
    expect(texts(runCommand('cat now.txt', ctx()).lines)[1]).toBe('Writing tests');
    expect(texts(runCommand('cat now.txt', ctx({ currently: undefined })).lines)[1]).toBe('now.txt is empty. Probably asleep.');
    expect(runCommand('cat mood.txt', ctx()).lines[1]?.note).toMatch(/^# \d\d:\d\d WIB$/);
    expect(texts(runCommand('cat  secret.txt', ctx()).lines)[1]).toBe('cat: secret.txt: No such file or directory');
    expect(texts(runCommand('cat', ctx()).lines)[1]).toBe('cat: which file? Try ls');
    expect(texts(runCommand('cat posts', ctx()).lines)[1]).toBe('cat: posts: Is a directory. Try ls posts');
    expect(runCommand('cat privacy.txt', ctx()).lines).toHaveLength(5);
    expect(texts(runCommand('cat contact.txt', ctx()).lines)[1]).toBe('email     halosyahrul@gmail.com');
  });

  it('handles sudo, unknown commands and ls usage', () => {
    expect(texts(runCommand('sudo rm -rf /', ctx()).lines)[1]).toBe('syahrul is not in the sudoers file. This incident will be reported.');
    expect(texts(runCommand('vim', ctx()).lines)[1]).toBe('command not found: vim, try help');
    expect(texts(runCommand('vim', ctx({ lang: 'id' })).lines)[1]).toBe('command not found: vim, coba help');
    expect(texts(runCommand('ls /etc', ctx()).lines)[1]).toBe('ls: /etc: No such file or directory');
    expect(texts(runCommand('ls', ctx()).lines)[1]).toBe('posts/  now.txt  mood.txt  privacy.txt  contact.txt');
    expect(texts(runCommand('echo  hi  there', ctx()).lines)[1]).toBe('hi there');
    expect(texts(runCommand('date', ctx()).lines)[1]).toMatch(/WIB, probably coding$/);
  });

  it('lists the first five posts of the language', async () => {
    const result = runCommand('ls posts/', ctx());
    expect(result.pending?.text).toBe('fetching posts…');
    const done = await result.next!;
    expect(done.listed).toHaveLength(5);
    expect(texts(done.lines)).toEqual(['1  Title a', '2  Title b', '3  Title c', '4  Title d', '5  Title e', '→ open 1 to read the first one']);
    expect(texts((await runCommand('ls posts', ctx({ lang: 'id' })).next!).lines)[0]).toBe('1  Title halo');
  });

  it('reports a failed index load', async () => {
    const failing = ctx({ loadIndex: () => Promise.reject(new Error('offline')) });
    expect(texts((await runCommand('ls posts', failing).next!).lines)).toEqual(['ls: cannot read posts (network). Try again?']);
    expect(texts((await runCommand('open a', failing).next!).lines)).toEqual(['ls: cannot read posts (network). Try again?']);
  });

  it('opens by number from the last listing, or by slug', async () => {
    expect(texts(runCommand('open', ctx()).lines)[1]).toBe('usage: open <slug|number>, see ls posts');
    const byNumber = await runCommand('open 2', ctx({ listed: [post('x'), post('y')] })).next!;
    expect(byNumber).toEqual({ lines: [{ kind: 'muted', text: 'opening y…' }], goto: '/blog/y' });
    expect((await runCommand('open c', ctx()).next!).goto).toBe('/blog/c');
    expect((await runCommand('open halo', ctx({ lang: 'id' })).next!).goto).toBe('/id/blog/halo');
    expect(texts((await runCommand('open 9', ctx()).next!).lines)).toEqual(['open: no such post: 9']);
    expect(texts((await runCommand('open nope', ctx({ lang: 'id' })).next!).lines)).toEqual(['open: tulisan tidak ditemukan: nope']);
  });
});

describe('terminal history', () => {
  const history = ['one', 'two', 'three'];

  it('walks back, clamps, then forward and clears', () => {
    expect(historyStep([], null, 'ArrowUp')).toBeNull();
    expect(historyStep(history, null, 'ArrowUp')).toEqual({ index: 2, value: 'three' });
    expect(historyStep(history, 0, 'ArrowUp')).toEqual({ index: 0, value: 'one' });
    expect(historyStep(history, 1, 'ArrowDown')).toEqual({ index: 2, value: 'three' });
    expect(historyStep(history, 2, 'ArrowDown')).toEqual({ index: null, value: '' });
    expect(historyStep(history, null, 'ArrowDown')).toEqual({ index: null, value: '' });
  });
});
