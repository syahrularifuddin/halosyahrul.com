// Cutover check: compares two static builds (old `out/` vs new `build/`).
// Usage: node scripts/compare-build.mjs <old-dir> <new-dir>
// Prints URLs (pages and files) present in only one build, then diffs robots.txt, the
// sitemap URL list, search-index.json and the RSS/JSON feeds. Exit code 1 when anything differs.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const [oldDir, newDir] = process.argv.slice(2);
if (!oldDir || !newDir) {
  console.error('usage: node scripts/compare-build.mjs <old-dir> <new-dir>');
  process.exit(2);
}

/** Build-internal files expected to differ between frameworks (Next RSC `.txt` payloads, chunks, data). */
const ignored = (url) => /^\/(_next|_app)\//.test(url) || url.includes('__data') || url === '/404' || (url.endsWith('.txt') && url !== '/robots.txt');

async function urls(dir) {
  const out = new Set();
  for (const entry of await readdir(dir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const rel = '/' + path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join('/');
    const url = rel.replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/';
    if (!ignored(url)) out.add(url);
  }
  return out;
}

const read = (dir, file) => readFile(path.join(dir, file), 'utf8').catch(() => null);
const sitemapUrls = (xml) => [...(xml ?? '').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();

let failed = false;
function report(label, onlyOld, onlyNew) {
  if (!onlyOld.length && !onlyNew.length) return console.log(`= ${label}: same`);
  failed = true;
  console.log(`! ${label}`);
  for (const x of onlyOld) console.log(`  - only in old: ${x}`);
  for (const x of onlyNew) console.log(`  + only in new: ${x}`);
}
const diff = (a, b) => [[...a].filter((x) => !b.has(x)).sort(), [...b].filter((x) => !a.has(x)).sort()];

const [oldUrls, newUrls] = await Promise.all([urls(oldDir), urls(newDir)]);
report('URLs', ...diff(oldUrls, newUrls));

for (const file of ['robots.txt', 'search-index.json', 'rss/feed.xml', 'rss/feed.json']) {
  const [a, b] = await Promise.all([read(oldDir, file), read(newDir, file)]);
  const lines = (s) => new Set((s ?? '').split(/\r?\n|(?<=>)(?=<)|(?<=[,{[])|(?=[}\]])/).map((l) => l.trim()).filter(Boolean));
  report(file, ...diff(lines(a), lines(b)));
}

const [oldMap, newMap] = await Promise.all([read(oldDir, 'sitemap.xml'), read(newDir, 'sitemap.xml')]);
report('sitemap.xml URLs', ...diff(new Set(sitemapUrls(oldMap)), new Set(sitemapUrls(newMap))));

process.exit(failed ? 1 : 0);
