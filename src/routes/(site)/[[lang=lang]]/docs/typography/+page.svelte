<script lang="ts">
  import DocsSection from '#lib/components/docs/DocsSection.svelte';
  import DocsShell from '#lib/components/docs/DocsShell.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { pickLocale } from '#lib/i18n.ts';
  import { SITE_NAME } from '#lib/site.ts';

  let { data } = $props();

  const LOCALES = {
    title: { en: 'Typography', id: 'Tipografi' },
    description: {
      en: `One family for everything, plus the system monospace for code. Everything below is set in the real font ${SITE_NAME} loads, at the sizes it uses.`,
      id: `Satu font buat semuanya, plus monospace bawaan sistem buat code. Semua di bawah pakai font asli yang di-load ${SITE_NAME}, di ukuran yang beneran dipakai.`
    },
    familiesTitle: { en: 'Families', id: 'Font' },
    familiesDesc: {
      en: 'DM Sans is self-hosted: one variable woff2 file of {kb} KB in src/lib/fonts, declared with @font-face in base.css and preloaded. Code uses the system monospace, so it costs nothing to load. No request goes to Google or any other font host.',
      id: 'DM Sans di-self-host: satu file woff2 variable {kb} KB di src/lib/fonts, dideklarasiin pake @font-face di base.css dan di-preload. Code pake monospace bawaan sistem, jadi nggak ada yang perlu di-load. Nggak ada request ke Google atau host font lain.'
    },
    sansJob: {
      en: 'Everything: body text, headings, UI, buttons. The default on <body>.',
      id: 'Semuanya: body text, heading, UI, button. Default di <body>.'
    },
    monoJob: {
      en: 'Code, paths and token names. Each system uses its own monospace, so nothing is downloaded.',
      id: 'Code, path dan nama token. Tiap sistem pake monospace-nya sendiri, jadi nggak ada yang di-download.'
    },
    monoName: { en: 'System monospace', id: 'Monospace sistem' },
    weightsLabel: { en: 'weights', id: 'weight' },
    variableRange: { en: 'variable, {range}', id: 'variable, {range}' },
    whyTitle: { en: 'Why DM Sans', id: 'Kenapa DM Sans' },
    whyBody: {
      en: 'The design reference is set in a sans with tight, even widths. Measured on the same lines of reference text, DM Sans came within 0.8% of the reference widths; Figtree, the body font this site used before, was 5.5% off. So headings and buttons wrap where the design says they should.',
      id: 'Design referensinya pake sans dengan lebar huruf yang rapet dan rata. Diukur di baris teks referensi yang sama, lebar DM Sans cuma beda 0.8% dari referensi; Figtree, font body site ini sebelumnya, beda 5.5%. Jadi heading dan button patah baris di tempat yang sesuai design.'
    },
    scaleTitle: { en: 'Scale', id: 'Skala' },
    scaleDesc: {
      en: 'Read from the .t-* classes in src/lib/styles/base.css at build time, then drawn with those same classes. Resize the window: below 600px the steps marked "phone" kick in.',
      id: 'Dibaca dari class .t-* di src/lib/styles/base.css waktu build, terus digambar pake class yang sama. Coba resize window: di bawah 600px step yang ditandai "phone" mulai jalan.'
    },
    scaleSample: { en: 'Notes from the hideout', id: 'Catatan dari markas' },
    phone: { en: 'phone', id: 'phone' }
  };

  const t = $derived(pickLocale(LOCALES, data.lang));
</script>

<Seo title={t.title} description={t.description} lang={data.lang} path="/docs/typography" date={data.date} />

<DocsShell lang={data.lang} active="typography" title={t.title} description={t.description}>
  <DocsSection id="families" title={t.familiesTitle} description={t.familiesDesc.replace('{kb}', String(data.fontKb))}>
    <div class="doc-grid">
      <article class="doc-card family">
        <div class="family-head">
          <h3 class="t-h3">DM Sans</h3>
          <span class="mono var">var(--font-sans)</span>
        </div>
        <p class="t-small">{t.sansJob}</p>
        <p class="glyphs">Aa Gg 123</p>
        <p class="pangram">The quick brown fox jumps over the lazy dog.</p>
        <p class="mono var">{t.variableRange.replace('{range}', data.sans.range)}</p>
        <ul class="weights" role="list" aria-label={t.weightsLabel}>
          {#each data.sans.weights as weight (weight)}
            <li class="chip" style:font-weight={weight}>{weight}</li>
          {/each}
        </ul>
        <p class="mono stack">{data.sans.stack}</p>
      </article>
      <article class="doc-card family">
        <div class="family-head">
          <h3 class="t-h3">{t.monoName}</h3>
          <span class="mono var">var(--font-mono)</span>
        </div>
        <p class="t-small">{t.monoJob}</p>
        <p class="glyphs code">Aa Gg 123</p>
        <p class="pangram code">The quick brown fox jumps over the lazy dog.</p>
        <p class="mono stack">{data.mono.stack}</p>
      </article>
    </div>
    <div class="doc-card">
      <h3 class="t-h3">{t.whyTitle}</h3>
      <p class="t-body why">{t.whyBody}</p>
    </div>
  </DocsSection>

  <DocsSection id="scale" title={t.scaleTitle} description={t.scaleDesc}>
    <ul class="doc-card scale" role="list">
      {#each data.scale as step (step.name)}
        <li>
          <div class="spec">
            <span class="mono name">.{step.name}</span>
            <span class="mono">{step.size.replace('px', '')}/{step.lineHeight.replace('px', '')} · {step.weight}</span>
            {#if step.mobile}<span class="mono phone">{t.phone} {step.mobile.replaceAll('px', '')}</span>{/if}
          </div>
          <p class={step.name}>{t.scaleSample}</p>
        </li>
      {/each}
    </ul>
  </DocsSection>
</DocsShell>

<style>
  .family {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .family-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px 12px;
  }

  .var,
  .stack,
  .phone {
    color: var(--text-2);
  }

  .stack {
    font-size: 12px;
    overflow-wrap: anywhere;
  }

  .glyphs {
    font-size: 44px;
    line-height: 1;
    color: var(--text);
    overflow-wrap: anywhere;
  }

  .pangram {
    font-size: 18px;
    line-height: 26px;
    color: var(--text);
  }

  .code {
    font-family: var(--font-mono);
  }

  .weights {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
  }

  .why {
    margin-top: 8px;
  }

  .doc-card.scale {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding-block: 0;
  }

  .scale li {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr);
    align-items: baseline;
    gap: 16px;
    padding-block: 20px;
    border-bottom: 1px solid var(--divider);
  }

  .scale li:last-child {
    border-bottom: 0;
  }

  .spec {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .spec .name {
    color: var(--text);
    font-weight: 500;
  }

  .scale p {
    overflow-wrap: anywhere;
  }

  @media (max-width: 903.9px) {
    .scale li {
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;
    }
  }
</style>
