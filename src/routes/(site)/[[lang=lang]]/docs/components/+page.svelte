<script lang="ts">
  import CtaBand from '#lib/components/CtaBand.svelte';
  import CodeSnippet from '#lib/components/docs/CodeSnippet.svelte';
  import DocsSection from '#lib/components/docs/DocsSection.svelte';
  import DocsShell from '#lib/components/docs/DocsShell.svelte';
  import Faq from '#lib/components/Faq.svelte';
  import FeaturePanel from '#lib/components/FeaturePanel.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import ProductTile from '#lib/components/ProductTile.svelte';
  import ResourceCard from '#lib/components/ResourceCard.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import SmallTile from '#lib/components/SmallTile.svelte';
  import { DOCS_LOCALES } from '#lib/docs/pages.ts';
  import { localizePath, pickLocale } from '#lib/i18n.ts';

  let { data } = $props();

  const LOCALES = {
    title: { en: 'Components', id: 'Components' },
    description: {
      en: 'The real components, imported and rendered here, not screenshots and not copied markup. If one of them changes, this page changes with it.',
      id: 'Component asli, di-import dan di-render di sini, bukan screenshot dan bukan markup hasil copy. Kalau salah satunya berubah, page ini ikut berubah.'
    },
    buttonsTitle: { en: 'Pill buttons', id: 'Pill button' },
    buttonsDesc: {
      en: 'Classes from base.css, not a component: btn plus btn-primary or btn-outline, and btn-lg for the hero size. Put them on a link for navigation (it works without JavaScript) and on a button for actions. A disabled button fades to half opacity.',
      id: 'Class dari base.css, bukan component: btn plus btn-primary atau btn-outline, dan btn-lg buat ukuran hero. Pasang di link buat navigasi (tetap jalan tanpa JavaScript) dan di button buat action. Button yang disabled jadi setengah transparan.'
    },
    buttonPrimary: { en: 'Read the blog', id: 'Baca blog' },
    buttonLarge: { en: 'Large', id: 'Besar' },
    buttonLoading: { en: 'Saving', id: 'Menyimpan' },
    inputsTitle: { en: 'Chip and field', id: 'Chip dan field' },
    inputsDesc: {
      en: 'chip is the small outlined tag on posts and cards. field is the text input of the blog search: 52px tall, a border with 3:1 contrast, and a soft ring on focus. It always comes with a label.',
      id: 'chip itu tag kecil bergaris di post dan card. field itu input teks buat search blog: tinggi 52px, border dengan contrast 3:1, dan ring halus waktu fokus. Selalu dipasangin sama label.'
    },
    fieldLabel: { en: 'Search posts', id: 'Cari post' },
    fieldPlaceholder: { en: 'Type a title', id: 'Ketik judul' },
    tilesTitle: { en: 'Tiles and cards', id: 'Tile dan card' },
    tilesDesc: {
      en: 'SmallTile is the light tile for short lists, like the docs pages on the overview. ResourceCard is the card for posts and links: tag, meta, a title link that makes the whole card clickable, and an arrow. ProductTile is the project tile, with room for extra links at the bottom.',
      id: 'SmallTile itu tile ringan buat list pendek, kayak daftar page docs di overview. ResourceCard itu card buat post dan link: tag, meta, link judul yang bikin seluruh card bisa diklik, dan panah. ProductTile itu tile project, dengan tempat buat link tambahan di bawah.'
    },
    tileSample: { en: 'The tokens, both themes, and their contrast.', id: 'Token, dua theme, dan contrast-nya.' },
    cardSample: {
      en: 'How a post goes from a markdown file to static pages and images.',
      id: 'Gimana sebuah post jalan dari file markdown jadi static page dan gambar.'
    },
    productSample: { en: 'One family and one scale, read from base.css.', id: 'Satu font dan satu skala, dibaca dari base.css.' },
    panelTitle: { en: 'Feature panel', id: 'Feature panel' },
    panelDesc: {
      en: 'FeaturePanel is the soft gradient panel used across the site: a media slot and a text column with a title, bullets and an action, or one wide column for tool UI like the sections of this page. reverse puts the media on the right.',
      id: 'FeaturePanel itu panel gradient halus yang dipakai di seluruh site: slot media dan kolom teks isi judul, bullet dan action, atau satu kolom lebar buat UI tool kayak section-section di page ini. reverse naruh media di kanan.'
    },
    panelSampleTitle: { en: 'Built before you arrive', id: 'Udah jadi sebelum lu dateng' },
    panelBullet1: { en: 'Every page is an HTML file.', id: 'Tiap page itu file HTML.' },
    panelBullet2: { en: 'No third-party requests.', id: 'Nggak ada request ke pihak ketiga.' },
    panelAction: { en: 'About', id: 'Tentang' },
    faqTitle: { en: 'FAQ', id: 'FAQ' },
    faqDesc: {
      en: 'Faq is a list of native details elements, so it opens and closes without JavaScript and works with the keyboard.',
      id: 'Faq itu list elemen details bawaan, jadi buka-tutupnya tanpa JavaScript dan bisa pake keyboard.'
    },
    faqHeading: { en: 'Questions', id: 'Pertanyaan' },
    faqQ1: { en: 'Does this page load a code highlighter?', id: 'Page ini nge-load code highlighter nggak?' },
    faqA1: {
      en: 'No. The snippets are plain text, and nothing is highlighted in your browser.',
      id: 'Nggak. Snippet-nya teks biasa, dan nggak ada yang di-highlight di browser lu.'
    },
    faqQ2: { en: 'Where do these components live?', id: 'Component-component ini ada di mana?' },
    faqA2: {
      en: 'In src/lib/components, one .svelte file each, with scoped styles that read the tokens.',
      id: 'Di src/lib/components, satu file .svelte per component, dengan scoped style yang baca token.'
    },
    ctaTitle: { en: 'CTA band', id: 'CTA band' },
    ctaDesc: {
      en: 'CtaBand is the dark closing band: a title, a line of copy and one primary button.',
      id: 'CtaBand itu band gelap penutup: judul, satu baris teks dan satu button utama.'
    },
    ctaSampleTitle: { en: 'Want the long version?', id: 'Mau versi panjangnya?' },
    ctaSampleDesc: { en: 'Every post explains one thing, start to finish.', id: 'Tiap post ngejelasin satu hal, dari awal sampai akhir.' }
  };

  const SNIPPETS = {
    buttons: `<a class="btn btn-primary" href="/blog">
  Read the blog <Icon name="arrow-right" />
</a>
<a class="btn btn-outline" href="/docs">Docs</a>
<a class="btn btn-primary btn-lg" href="/blog">Large</a>
<button class="btn btn-primary" disabled>Saving</button>`,
    inputs: `<span class="chip">svelte</span>

<label for="q">Search posts</label>
<input id="q" class="field" type="search" placeholder="Type a title" />`,
    tiles: `<SmallTile title="Colors" icon="palette" href="/docs/colors" description="…" />

<ResourceCard title="Content pipeline" href="/docs/content-pipeline"
  tag="docs" meta="5 min" description="…" />

<ProductTile title="Typography" icon="type" href="/docs/typography" description="…">
  {#snippet footer()}<span class="chip">css</span>{/snippet}
</ProductTile>`,
    panel: `<FeaturePanel title="Built before you arrive" bullets={['…', '…']}>
  {#snippet media()}…{/snippet}
  {#snippet action()}<a class="btn btn-outline" href="/about">About</a>{/snippet}
</FeaturePanel>`,
    faq: `<Faq title="Questions" items={[{ question: '…', answer: '…' }]} />`,
    cta: `<CtaBand title="Want the long version?" description="…" href="/blog" label="Read the blog" />`
  };

  const t = $derived(pickLocale(LOCALES, data.lang));
  const labels = $derived(pickLocale(DOCS_LOCALES, data.lang));
  const href = (path: string) => localizePath(path, data.lang);
</script>

<Seo title={t.title} description={t.description} lang={data.lang} path="/docs/components" date={data.date} />

<DocsShell lang={data.lang} active="components" title={t.title} description={t.description}>
  <DocsSection id="buttons" title={t.buttonsTitle} description={t.buttonsDesc}>
    <div class="doc-card demo">
      <a class="btn btn-primary" href={href('/blog')}>{t.buttonPrimary} <Icon name="arrow-right" /></a>
      <a class="btn btn-outline" href={href('/docs')}>Docs</a>
      <a class="btn btn-primary btn-lg" href={href('/blog')}>{t.buttonLarge}</a>
      <button class="btn btn-primary" type="button" disabled>{t.buttonLoading}</button>
    </div>
    <CodeSnippet code={SNIPPETS.buttons} />
  </DocsSection>

  <DocsSection id="inputs" title={t.inputsTitle} description={t.inputsDesc}>
    <div class="doc-card demo column">
      <div class="demo"><span class="chip">svelte</span><span class="chip">css</span></div>
      <div class="field-wrap">
        <label class="t-small" for="docs-field-demo">{t.fieldLabel}</label>
        <input id="docs-field-demo" class="field" type="search" placeholder={t.fieldPlaceholder} />
      </div>
    </div>
    <CodeSnippet code={SNIPPETS.inputs} />
  </DocsSection>

  <DocsSection id="tiles" title={t.tilesTitle} description={t.tilesDesc}>
    <ul class="grid-3" role="list">
      <li><SmallTile title={labels.colors} icon="palette" href={href('/docs/colors')} description={t.tileSample} /></li>
      <li>
        <ResourceCard title={labels.pipeline} href={href('/docs/content-pipeline')} tag="docs" meta="5 min" description={t.cardSample} />
      </li>
      <li>
        <ProductTile title={labels.typography} icon="type" href={href('/docs/typography')} description={t.productSample}>
          {#snippet footer()}<span class="chip">css</span>{/snippet}
        </ProductTile>
      </li>
    </ul>
    <CodeSnippet code={SNIPPETS.tiles} />
  </DocsSection>

  <DocsSection id="feature-panel" title={t.panelTitle} description={t.panelDesc}>
    <FeaturePanel title={t.panelSampleTitle} bullets={[t.panelBullet1, t.panelBullet2]}>
      {#snippet media()}<div class="panel-media" aria-hidden="true"><Icon name="zap" size={48} /></div>{/snippet}
      {#snippet action()}<a class="btn btn-outline" href={href('/about')}>{t.panelAction}</a>{/snippet}
    </FeaturePanel>
    <CodeSnippet code={SNIPPETS.panel} />
  </DocsSection>

  <DocsSection id="faq-list" title={t.faqTitle} description={t.faqDesc}>
    <div class="doc-card flush">
      <Faq
        title={t.faqHeading}
        items={[
          { question: t.faqQ1, answer: t.faqA1 },
          { question: t.faqQ2, answer: t.faqA2 }
        ]}
      />
    </div>
    <CodeSnippet code={SNIPPETS.faq} />
  </DocsSection>

  <DocsSection id="cta-band" title={t.ctaTitle} description={t.ctaDesc}>
    <div class="doc-card flush">
      <CtaBand title={t.ctaSampleTitle} description={t.ctaSampleDesc} href={href('/blog')} label={t.buttonPrimary} />
    </div>
    <CodeSnippet code={SNIPPETS.cta} />
  </DocsSection>
</DocsShell>

<style>
  .demo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
  }

  .demo.column {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }

  .field-wrap {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-width: 420px;
  }

  .field-wrap label {
    color: var(--text);
    font-weight: 500;
  }

  .panel-media {
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 10;
    background: var(--grad-showcase);
    color: var(--primary-text);
  }

  .doc-card.flush {
    padding: 0;
    overflow: hidden;
  }

  .flush :global(.section) {
    padding-block: 40px;
  }
</style>
