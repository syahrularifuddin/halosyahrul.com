// Draws static/media/og/og-default.png, the social card of every page that is not a post.
// Run from the project root: npm run og:default (Node 22.18+ runs the imported .ts directly).
import fs from 'node:fs/promises';

import { h, OG_COLORS, renderPng, siteMark, swipe } from '../src/lib/server/og.ts';

const text = (value, style) => h('div', { style: { display: 'flex', fontFamily: 'DM Sans', ...style } }, value);

const card = h('div', { style: { display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', width: 1200, height: 630, padding: '0 72px 64px', boxSizing: 'border-box', backgroundImage: OG_COLORS.background, position: 'relative' } },
  siteMark(260, { position: 'absolute', top: 90, right: 90, transform: 'rotate(6deg)' }),
  text('Syahrul Arifuddin', { fontWeight: 700, fontSize: 92, letterSpacing: -3, lineHeight: 1.02, color: OG_COLORS.text }),
  swipe(190, 22),
  text('Personal site and blog of Syahrul Arifuddin.', { marginTop: 30, maxWidth: 640, fontWeight: 500, fontSize: 28, lineHeight: 1.4, color: OG_COLORS.muted }),
  text('halosyahrul.com', { marginTop: 18, fontWeight: 500, fontSize: 24, color: OG_COLORS.primary }));

await fs.writeFile('static/media/og/og-default.png', await renderPng(card, 1200, 630));
