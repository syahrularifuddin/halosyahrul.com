/**
 * Post OG (1200×630 PNG) and share (9x16 / 4x5 / 1x1 JPEG) cards, drawn at
 * build time: satori lays out plain-object VDOM into SVG, sharp rasterises it.
 * Layout and data rules from the old `Blog/og/*` (MIGRATION.md 3.27), restyled
 * to the site's design tokens.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

import satori from 'satori';
import sharp from 'sharp';

import type { PostMeta } from '../blog/types.ts';
import { cardTitle, fitTags, OG_SIZE, readTimeLabel, SHARE_SIZES, type ShareFormat, tagMetrics, titleSize } from '../og/layout.ts';
import { SITE_DOMAIN, SITE_NAME } from '../site.ts';

/** tokens.css (light): text, text-2, primary, accent, surface, --grad-showcase */
export const OG_COLORS = {
  text: '#1f2329',
  muted: '#646a73',
  primary: '#1456f0',
  accent: '#ff811a',
  surface: '#ffffff',
  background: 'linear-gradient(100deg, #deeaff 18.41%, #f2e7f3 59.55%, #ffeeee 90.93%)'
};
const FONT = 'DM Sans';

const ROOT = process.cwd();
const FONTS_DIR = path.join(ROOT, 'src/lib/og/fonts');
const STATIC_DIR = path.join(ROOT, 'static');
/** widest canvas a banner is drawn on; bigger sources are scaled down once */
const BANNER_WIDTH = 1200;

type Style = Record<string, string | number>;
export interface VNode {
  type: string;
  props: Record<string, unknown> & { style?: Style; children?: Child | Child[] };
}
type Child = VNode | string | null | false;

/** satori takes React-element-shaped objects; this builds them without React. */
export function h(type: string, props: Record<string, unknown> & { style?: Style }, ...children: Child[]): VNode {
  const kids = children.filter((c) => c !== null && c !== false);
  return { type, props: { ...props, children: kids.length === 1 ? kids[0] : kids } };
}

let fontsPromise: Promise<{ name: string; data: Buffer; weight: 500 | 700; style: 'normal' }[]> | null = null;
function loadFonts() {
  fontsPromise ??= Promise.all([500, 700].map(async (weight) => ({
    name: FONT,
    data: await fs.readFile(path.join(FONTS_DIR, `dm-sans-latin-${weight}-normal.woff`)),
    weight: weight as 500 | 700,
    style: 'normal' as const
  })));
  return fontsPromise;
}

let avatarPromise: Promise<string> | null = null;
function loadAvatar() {
  avatarPromise ??= fs.readFile(path.join(ROOT, 'src/assets/og/avatar-face.png')).then((png) => `data:image/png;base64,${png.toString('base64')}`);
  return avatarPromise;
}

const bannerCache = new Map<string, Promise<string | null>>();
/**
 * The post cover from `static/`, scaled to the widest canvas and cached, so the
 * four images of a post decode it once. No cover, or a remote or missing one,
 * gives null and the card draws the site mark instead.
 */
export function loadBanner(image?: string): Promise<string | null> {
  if (!image || /^(https?:)?\/\//.test(image)) return Promise.resolve(null);
  const file = path.join(STATIC_DIR, image);
  if (!file.startsWith(STATIC_DIR + path.sep)) return Promise.resolve(null);
  let banner = bannerCache.get(file);
  if (!banner) {
    banner = sharp(file)
      .resize({ width: BANNER_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: 88 })
      .toBuffer()
      .then((jpeg) => `data:image/jpeg;base64,${jpeg.toString('base64')}`)
      .catch(() => null);
    bannerCache.set(file, banner);
  }
  return banner;
}

/** a full-canvas layer; satori has no `inset`, and padding needs border-box */
function layer(width: number, height: number): Style {
  return { position: 'absolute', top: 0, left: 0, width, height, display: 'flex', boxSizing: 'border-box' };
}

/** The site mark (avatar, halo) drawn when a post has no cover. */
export function siteMark(size: number, style: Style): VNode {
  return h('svg', { width: size, height: size, viewBox: '0 0 100 100', style },
    h('rect', { width: 100, height: 100, rx: 26, fill: 'rgba(20,86,240,0.08)' }),
    h('circle', { cx: 50, cy: 50, r: 16, fill: OG_COLORS.primary }),
    h('path', { d: 'M26 100 a24 24 0 0 1 48 0 z', fill: OG_COLORS.primary }),
    h('ellipse', { cx: 50, cy: 26, rx: 23, ry: 7.5, fill: 'none', stroke: OG_COLORS.accent, 'stroke-width': 5 }));
}

/**
 * Cover photo anchored to the top, faded into the canvas by masks (alpha
 * stops are 1 minus the old overlay stops). Without a cover: the site mark.
 */
function banner(src: string | null, width: number, height: number, masks: string[]): VNode {
  if (!src) {
    const size = Math.round(Math.min(width * 0.3, height * 0.45));
    return siteMark(size, { position: 'absolute', top: Math.round(height * 0.14), right: Math.round(width * 0.08), transform: 'rotate(6deg)' });
  }
  const img = h('img', { src, width, height, style: { ...layer(width, height), objectFit: 'cover', maskImage: masks[0]! } });
  return masks.slice(1).reduce((inner, mask) => h('div', { style: { ...layer(width, height), maskImage: mask } }, inner), img);
}

interface LockupProps {
  size: number;
  avatar: string;
  nameSize: number;
  domainSize: number;
  /** light plate behind the lockup, for when it sits on the cover */
  pill?: boolean;
}

/** Avatar with SITE_NAME over SITE_DOMAIN: the brand mark on every image. */
export function lockup({ size, avatar, nameSize, domainSize, pill = false }: LockupProps): VNode {
  const pad = Math.round(size * 0.17);
  const plate: Style = pill
    ? { background: 'rgba(255,255,255,0.88)', borderRadius: Math.round(size * 0.45), padding: `${pad}px ${Math.round(pad * 2.3)}px ${pad}px ${pad}px` }
    : {};
  return h('div', { style: { display: 'flex', alignItems: 'center', ...plate } },
    h('img', { src: avatar, width: size, height: size, style: { width: size, height: size, borderRadius: Math.round(size * 0.3), border: `3px solid ${OG_COLORS.primary}` } }),
    h('div', { style: { display: 'flex', flexDirection: 'column', marginLeft: Math.round(size * 0.24) } },
      h('div', { style: { display: 'flex', fontFamily: FONT, fontWeight: 700, fontSize: nameSize, lineHeight: 1.1, color: OG_COLORS.text } }, SITE_NAME),
      h('div', { style: { display: 'flex', marginTop: 4, fontFamily: FONT, fontWeight: 500, fontSize: domainSize, lineHeight: 1.2, color: OG_COLORS.primary } }, SITE_DOMAIN)));
}

function tagBadges(tags: string[], fontSize: number, maxWidth: number): VNode | null {
  const shown = fitTags(tags, fontSize, maxWidth);
  if (!shown.length) return null;
  const { padX, gap } = tagMetrics(fontSize);
  return h('div', { style: { display: 'flex' } },
    ...shown.map((tag, index) => h('div', {
      style: {
        display: 'flex',
        marginLeft: index ? gap : 0,
        padding: `${Math.round(fontSize * 0.36)}px ${padX}px`,
        borderRadius: Math.round(fontSize * 0.5),
        background: OG_COLORS.primary,
        color: OG_COLORS.surface,
        fontFamily: FONT,
        fontWeight: 500,
        fontSize,
        lineHeight: 1.1
      }
    }, tag)));
}

/** The accent bar under the title. */
export function swipe(width: number, marginTop: number): VNode {
  return h('div', { style: { display: 'flex', width, height: Math.round(width * 0.11), marginTop, borderRadius: Math.round(width * 0.03), background: OG_COLORS.accent, transform: 'rotate(-1deg)' } });
}

/** Clamped text block; `maxLines` is a last resort for titles, sizes are picked so it is not reached. */
function text(value: string, s: { fontSize: number; weight: 500 | 700; color: string; maxLines?: number; marginTop?: number; lineHeight?: number; letterSpacing?: number }): VNode {
  return h('div', {
    style: {
      display: 'block',
      marginTop: s.marginTop ?? 0,
      fontFamily: FONT,
      fontWeight: s.weight,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight ?? 1.5,
      letterSpacing: s.letterSpacing ?? 0,
      color: s.color,
      ...(s.maxLines ? { lineClamp: s.maxLines, textOverflow: 'ellipsis', overflow: 'hidden' } : {})
    }
  }, value);
}

function title(value: string, fontSize: number, maxLines: number, marginTop = 0, letterSpacing = -2, lineHeight = 1.06) {
  return text(value, { fontSize, weight: 700, color: OG_COLORS.text, maxLines, marginTop, letterSpacing, lineHeight });
}

export interface PostCard {
  title: string;
  description: string;
  tags: string[];
  readTime: string;
  banner: string | null;
  avatar: string;
}

function canvas(width: number, height: number, ...children: Child[]) {
  return h('div', { style: { ...layer(width, height), position: 'relative', backgroundImage: OG_COLORS.background } }, ...children);
}

function ogLayout(card: PostCard): VNode {
  const { width, height } = OG_SIZE;
  return canvas(width, height,
    // left to right keeps busy cover captions on the right away from the title; bottom to top under the title block
    banner(card.banner, width, height, [
      'linear-gradient(90deg, rgba(0,0,0,0.03) 0%, rgba(0,0,0,0.07) 50%, rgba(0,0,0,0.38) 78%, rgba(0,0,0,0.7) 100%)',
      'linear-gradient(0deg, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0.12) 38%, rgba(0,0,0,0.6) 68%, #000 90%)'
    ]),
    h('div', { style: { ...layer(width, height), padding: '0 72px 60px', flexDirection: 'column', justifyContent: 'flex-end' } },
      h('div', { style: { display: 'flex', maxWidth: card.banner ? 960 : 720 } },
        title(card.title, titleSize(card.title, [[72, 52]], 58), 3, 0, -1, 1.12)),
      swipe(132, 22),
      h('div', { style: { display: 'flex', marginTop: 30 } }, lockup({ size: 60, avatar: card.avatar, nameSize: 28, domainSize: 22 }))));
}

/** Story: Instagram covers the top ~250px and bottom ~340px; the space under the meta line is for a link sticker. */
function storyLayout(card: PostCard): VNode {
  const { width, height } = SHARE_SIZES['9x16'];
  return canvas(width, height,
    banner(card.banner, width, 1000, ['linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.65) 30%, rgba(0,0,0,0.12) 62%, rgba(0,0,0,0) 92%)']),
    h('div', { style: { position: 'absolute', top: 270, left: 88, display: 'flex' } }, lockup({ size: 84, avatar: card.avatar, nameSize: 36, domainSize: 26, pill: true })),
    h('div', { style: { position: 'absolute', left: 88, right: 88, bottom: 560, display: 'flex', flexDirection: 'column' } },
      tagBadges(card.tags, 28, 904),
      title(card.title, titleSize(card.title, [[80, 66], [60, 72]], 80), 5, card.tags.length ? 34 : 0),
      swipe(176, 36),
      card.description && text(card.description, { fontSize: 32, weight: 500, color: OG_COLORS.muted, maxLines: 7, marginTop: 32 }),
      text(card.readTime, { fontSize: 30, weight: 700, color: OG_COLORS.primary, marginTop: 40, lineHeight: 1.2 })));
}

/** Feed: the cover runs past the half and fades out fully, so there is no hard edge. */
function feedLayout(card: PostCard): VNode {
  const { width, height } = SHARE_SIZES['4x5'];
  return canvas(width, height,
    banner(card.banner, width, 820, ['linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.65) 28%, rgba(0,0,0,0.25) 55%, rgba(0,0,0,0.05) 75%, rgba(0,0,0,0) 96%)']),
    h('div', { style: { position: 'absolute', top: 72, left: 80, display: 'flex' } }, lockup({ size: 72, avatar: card.avatar, nameSize: 32, domainSize: 23, pill: true })),
    h('div', { style: { position: 'absolute', left: 80, right: 80, bottom: 80, display: 'flex', flexDirection: 'column' } },
      tagBadges(card.tags, 26, 920),
      title(card.title, titleSize(card.title, [[80, 58], [60, 64]], 70), 4, card.tags.length ? 28 : 0),
      swipe(150, 28),
      card.description && text(card.description, { fontSize: 28, weight: 500, color: OG_COLORS.muted, maxLines: 3, marginTop: 26 }),
      text(card.readTime, { fontSize: 27, weight: 700, color: OG_COLORS.primary, marginTop: 30, lineHeight: 1.2 })));
}

/** Square: no description, the title carries it. */
function squareLayout(card: PostCard): VNode {
  const { width, height } = SHARE_SIZES['1x1'];
  return canvas(width, height,
    banner(card.banner, width, height, ['linear-gradient(0deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.4) 75%, rgba(0,0,0,0.65) 100%)']),
    h('div', { style: { position: 'absolute', top: 72, left: 80, display: 'flex' } }, lockup({ size: 72, avatar: card.avatar, nameSize: 32, domainSize: 23, pill: true })),
    h('div', { style: { position: 'absolute', left: 80, right: 80, bottom: 80, display: 'flex', flexDirection: 'column' } },
      tagBadges(card.tags, 26, 920),
      title(card.title, titleSize(card.title, [[80, 60], [60, 66]], 74), 4, card.tags.length ? 28 : 0),
      swipe(150, 30),
      text(card.readTime, { fontSize: 28, weight: 700, color: OG_COLORS.primary, marginTop: 30, lineHeight: 1.2 })));
}

const SHARE_LAYOUTS: Record<ShareFormat, (card: PostCard) => VNode> = { '9x16': storyLayout, '4x5': feedLayout, '1x1': squareLayout };

/** Any VDOM to PNG at the given size. */
export async function renderPng(node: VNode, width: number, height: number): Promise<Buffer> {
  // satori's types expect a ReactNode; our objects have the same shape
  const svg = await satori(node as unknown as Parameters<typeof satori>[0], { width, height, fonts: await loadFonts() });
  return sharp(Buffer.from(svg)).png().toBuffer();
}

export async function loadCard(meta: PostMeta): Promise<PostCard> {
  const [bannerUrl, avatar] = await Promise.all([loadBanner(meta.image), loadAvatar()]);
  return {
    title: cardTitle(meta.title, meta.ogTitle),
    description: meta.description.trim(),
    tags: meta.tags,
    readTime: readTimeLabel(meta.readTime.minutes),
    banner: bannerUrl,
    avatar
  };
}

export function renderOgPng(card: PostCard) {
  return renderPng(ogLayout(card), OG_SIZE.width, OG_SIZE.height);
}

/** satori draws a PNG, sharp turns it into a JPEG */
export async function renderShareJpeg(card: PostCard, format: ShareFormat): Promise<Buffer> {
  const { width, height } = SHARE_SIZES[format];
  const png = await renderPng(SHARE_LAYOUTS[format](card), width, height);
  return sharp(png).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
}
