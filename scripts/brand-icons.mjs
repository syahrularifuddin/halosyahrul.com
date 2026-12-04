// Regenerates the site mark (halo over a head) in the theme colours:
// favicons, apple-touch and Android icons, logo.png and the OG avatar.
// Usage: node scripts/brand-icons.mjs
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const PRIMARY = '#1456f0'; // --primary
const ACCENT = '#ff811a'; // --accent
const HEAD = '#ffffff';

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="${PRIMARY}"/>
  <ellipse cx="512" cy="335" rx="252" ry="98" transform="rotate(-9 512 335)" fill="none" stroke="${ACCENT}" stroke-width="76"/>
  <circle cx="512" cy="672" r="176" fill="${HEAD}"/>
</svg>`;

const png = (size) => sharp(Buffer.from(SVG)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** ICO holding PNG images (supported by every current browser). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, at);
    header.writeUInt8(size >= 256 ? 0 : size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

const files = {
  'static/favicon-16x16.png': await png(16),
  'static/favicon-32x32.png': await png(32),
  'static/apple-touch-icon.png': await png(180),
  'static/android-chrome-192x192.png': await png(192),
  'static/android-chrome-512x512.png': await png(512),
  'static/logo.png': await png(1024),
  'src/assets/og/avatar-face.png': await png(168),
  'static/favicon.ico': ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(size) }))))
};

for (const [file, data] of Object.entries(files)) {
  await writeFile(file, data);
  console.log(file, data.length);
}
