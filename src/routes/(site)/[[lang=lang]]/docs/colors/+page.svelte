<script lang="ts">
  import DocsSection from '#lib/components/docs/DocsSection.svelte';
  import DocsShell from '#lib/components/docs/DocsShell.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { pickLocale } from '#lib/i18n.ts';
  import { SITE_NAME } from '#lib/site.ts';

  let { data } = $props();

  const LOCALES = {
    title: { en: 'Color System', id: 'Sistem Warna' },
    description: {
      en: `The palette of ${SITE_NAME}: the tokens of tokens.css, both themes side by side, and the contrast of the pairs the site actually uses.`,
      id: `Palette ${SITE_NAME}: token dari tokens.css, dua theme berdampingan, dan contrast dari pasangan warna yang beneran dipakai di site.`
    },
    compareTitle: { en: 'Light and dark, side by side', id: 'Light dan dark, berdampingan' },
    compareDesc: {
      en: 'Values read from src/lib/styles/tokens.css at build time. The dark theme is derived from the light one. The ratio under each value is its contrast against --surface in that theme.',
      id: 'Nilainya dibaca dari src/lib/styles/tokens.css waktu build. Theme dark diturunin dari yang light. Ratio di bawah tiap nilai itu contrast-nya terhadap --surface di theme itu.'
    },
    gradientsTitle: { en: 'Gradients', id: 'Gradient' },
    gradientsDesc: {
      en: 'The --grad-* tokens: the page head fade, the feature panels, the showcase band and the open menu.',
      id: 'Token --grad-*: fade di page head, feature panel, band showcase dan menu yang kebuka.'
    },
    contrastTitle: { en: 'Contrast', id: 'Contrast' },
    contrastDesc: {
      en: 'WCAG 2 contrast ratio, computed from the values above; translucent colours are blended over their background first. AA needs 4.5:1 for body text and 3:1 for large text (24px, or 18.66px bold) and for UI parts such as field borders. A pair marked AA large is fine for headings and borders, not for paragraphs.',
      id: 'Contrast ratio WCAG 2, dihitung dari nilai di atas; warna transparan dicampur dulu ke background-nya. AA butuh 4.5:1 buat body text dan 3:1 buat large text (24px, atau 18.66px bold) dan buat bagian UI kayak border field. Pasangan yang ditandai AA large aman buat heading dan border, bukan buat paragraf.'
    },
    liveTitle: { en: 'Active theme', id: 'Theme yang aktif' },
    liveDesc: {
      en: 'These read the CSS variables of the theme you are on now. Switch the theme in the header and they follow.',
      id: 'Yang ini baca CSS variable dari theme yang lagi lu pake. Ganti theme di header, warnanya ikut.'
    },
    token: { en: 'token', id: 'token' },
    light: { en: 'light', id: 'light' },
    dark: { en: 'dark', id: 'dark' },
    on: { en: 'on', id: 'di atas' }
  };

  const t = $derived(pickLocale(LOCALES, data.lang));
</script>

<Seo title={t.title} description={t.description} lang={data.lang} path="/docs/colors" date={data.date} />

<DocsShell lang={data.lang} active="colors" title={t.title} description={t.description}>
  <DocsSection id="compare" title={t.compareTitle} description={t.compareDesc}>
    <div class="doc-card table">
      <div class="trow thead mono" aria-hidden="true">
        <span>{t.token}</span><span>{t.light}</span><span>{t.dark}</span>
      </div>
      <ul role="list">
        {#each data.colors as color (color.name)}
          <li class="trow">
            <span class="mono name">{color.name}</span>
            {#each [['light', color.light], ['dark', color.dark]] as const as [theme, v] (theme)}
              <span class="cell">
                <span class="swatch" style:background={v.value} aria-hidden="true"></span>
                <span class="mono">
                  <span class="sr-only">{t[theme]}:</span>
                  {v.value}
                  {#if v.ratio !== null}<span class="ratio">{v.ratio.toFixed(2)}:1</span>{/if}
                </span>
              </span>
            {/each}
          </li>
        {/each}
      </ul>
    </div>
  </DocsSection>

  <DocsSection id="gradients" title={t.gradientsTitle} description={t.gradientsDesc}>
    <ul class="doc-grid" role="list">
      {#each data.gradients as grad (grad.name)}
        <li class="doc-card grad">
          <span class="mono name">{grad.name}</span>
          <div class="pair">
            <span class="band" style:background={grad.light} title={t.light}></span>
            <span class="band" style:background={grad.dark} title={t.dark}></span>
          </div>
          <div class="pair mono caption"><span>{t.light}</span><span>{t.dark}</span></div>
        </li>
      {/each}
    </ul>
  </DocsSection>

  <DocsSection id="contrast" title={t.contrastTitle} description={t.contrastDesc}>
    <ul class="doc-grid" role="list">
      {#each data.pairs as pair (pair.label)}
        <li class="doc-card">
          <p class="label">{pair.label}</p>
          <p class="mono caption">{pair.fg} {t.on} {pair.bg}</p>
          <div class="pair">
            {#each pair.themes as row (row.theme)}
              <div>
                <!-- drawn as SVG on purpose: failing pairs are shown as examples, not used as page text -->
                <svg class="sample" role="img" aria-label="Aa 123, {row.ratio.toFixed(2)}:1" viewBox="0 0 120 40" style:background={row.bg}>
                  <text x="12" y="27" fill={row.fg} font-size="18" font-weight="600">Aa 123</text>
                </svg>
                <div class="result">
                  <span class="mono">{row.ratio.toFixed(2)}:1</span>
                  <span class="grade" class:fail={row.grade === 'fail'} class:large={row.grade === 'AA large'}>{row.grade}</span>
                </div>
                <div class="mono caption">{t[row.theme]}</div>
              </div>
            {/each}
          </div>
        </li>
      {/each}
    </ul>
  </DocsSection>

  <DocsSection id="live" title={t.liveTitle} description={t.liveDesc}>
    <ul class="live" role="list">
      {#each data.colors as color (color.name)}
        <li class="doc-card live-item">
          <span class="live-swatch" style:background="var({color.name})" aria-hidden="true"></span>
          <span class="mono">{color.name}</span>
        </li>
      {/each}
    </ul>
  </DocsSection>
</DocsShell>

<style>
  .doc-card.table {
    padding: 0;
    overflow: hidden;
  }

  .table ul {
    margin: 0;
  }

  .trow {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    gap: 12px;
    padding: 12px 20px;
    border-bottom: 1px solid var(--divider);
  }

  li.trow:last-child {
    border-bottom: 0;
  }

  .thead {
    color: var(--text-2);
  }

  .name {
    color: var(--text);
    font-weight: 500;
    overflow-wrap: anywhere;
  }

  .cell {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .cell .mono {
    display: flex;
    flex-direction: column;
    min-width: 0;
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  .swatch {
    flex: none;
    width: 40px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid var(--border);
  }

  .ratio,
  .caption {
    color: var(--text-2);
  }

  .caption {
    font-size: 12px;
  }

  .grad {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .band {
    display: block;
    height: 64px;
    border-radius: 8px;
    border: 1px solid var(--border);
  }

  .label {
    font-weight: 600;
    color: var(--text);
  }

  .pair:has(.sample) {
    margin-top: 12px;
  }

  .sample {
    display: block;
    width: 100%;
    height: 56px;
    border-radius: 8px;
    border: 1px solid var(--border);
    font-size: 15px;
    font-weight: 600;
  }

  .result {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    margin-top: 8px;
  }

  .grade {
    padding: 0 6px;
    border-radius: var(--r-tag);
    border: 1px solid currentColor;
    font-size: 12px;
    line-height: 20px;
    font-weight: 500;
    color: var(--primary-text);
  }

  .grade.large {
    color: var(--accent-text);
  }

  .grade.fail {
    color: var(--text);
    border-style: dashed;
  }

  .live {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--grid-gap);
    margin: 0;
  }

  .doc-card.live-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
  }

  .live-swatch {
    display: block;
    height: 56px;
    border-radius: 8px;
    border: 1px solid var(--border);
  }

  .live-item .mono {
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  @media (max-width: 903.9px) {
    .live {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-width: 599.9px) {
    .trow {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      padding: 12px 16px;
    }
    .trow .name {
      grid-column: 1 / -1;
    }
    .thead span:first-child {
      display: none;
    }
    .swatch {
      width: 28px;
      height: 28px;
    }
    .live {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
