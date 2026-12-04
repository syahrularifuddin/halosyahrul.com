<script lang="ts">
  import CodeSnippet from '#lib/components/docs/CodeSnippet.svelte';
  import DocsSection from '#lib/components/docs/DocsSection.svelte';
  import DocsShell from '#lib/components/docs/DocsShell.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import SmallTile from '#lib/components/SmallTile.svelte';
  import { DOCS_LOCALES, DOCS_PAGES } from '#lib/docs/pages.ts';
  import { localizePath, pickLocale } from '#lib/i18n.ts';

  import type { StackPackage } from './+page.server.ts';

  let { data } = $props();

  const LOCALES = {
    title: { en: 'Docs', id: 'Docs' },
    description: {
      en: 'How this site is put together: the stack, the path a post takes from a markdown file to a page, and the design pieces it is drawn with.',
      id: 'Gimana site ini dirakit: stack-nya, jalan sebuah post dari file markdown sampai jadi page, dan potongan design yang dipakai buat ngegambarnya.'
    },
    stackTitle: { en: 'What it runs on', id: 'Jalan di atas apa' },
    stackDesc: {
      en: 'Read from package.json at build time, so these versions are the ones this build used.',
      id: 'Dibaca dari package.json waktu build, jadi versi di sini ya versi yang dipakai build ini.'
    },
    rulesTitle: { en: 'House rules', id: 'Aturan rumah' },
    ruleCss: {
      en: 'Plain CSS. The design tokens are custom properties in tokens.css and every component has scoped styles. No Tailwind, no UI kit, no icon font.',
      id: 'CSS biasa. Design token-nya custom property di tokens.css dan tiap component punya scoped style. Nggak pake Tailwind, UI kit, atau icon font.'
    },
    ruleFont: {
      en: 'One font: DM Sans, self-hosted as a single variable file (weights 400 to 700). Code uses the system monospace.',
      id: 'Satu font: DM Sans, di-self-host sebagai satu file variable (weight 400 sampai 700). Code pake monospace bawaan sistem.'
    },
    ruleBuild: {
      en: 'Markdown, math (KaTeX) and code highlighting (Prism) become HTML at build time. The browser gets finished pages and very little JavaScript.',
      id: 'Markdown, math (KaTeX) dan code highlighting (Prism) jadi HTML waktu build. Browser nerima page yang udah jadi dan JavaScript yang sedikit banget.'
    },
    rulePrivacy: {
      en: 'Nothing leaves your browser: no analytics, no third-party scripts, fonts or CDNs. Every request goes to this domain.',
      id: 'Nggak ada yang keluar dari browser lu: nggak ada analytics, script pihak ketiga, font, atau CDN. Semua request ke domain ini.'
    },
    flowTitle: { en: 'From markdown file to page', id: 'Dari file markdown sampai jadi page' },
    flowDesc: {
      en: 'Every post is a markdown file in src/contents/posts/{en,id}. At build time SvelteKit prerenders each file into a static page, an OG image and three share images, and adds it to the blog pages, the feeds, the search index and the sitemap. adapter-static writes everything to build/, and Caddy serves it as plain files.',
      id: 'Tiap post itu satu file markdown di src/contents/posts/{en,id}. Waktu build, SvelteKit nge-prerender tiap file jadi static page, satu OG image dan tiga share image, terus masukin ke page blog, feed, search index dan sitemap. adapter-static nulis semuanya ke build/, dan Caddy nge-serve-nya sebagai file biasa.'
    },
    buildNote: {
      en: 'There is no server rendering pages on request. A page changes when the site is built again: a push to main builds the Docker image and deploys it.',
      id: 'Nggak ada server yang render page per request. Page berubah waktu site di-build ulang: push ke main nge-build Docker image terus nge-deploy-nya.'
    },
    pagesTitle: { en: 'The pages', id: 'Halaman-halamannya' },
    pipelineCard: {
      en: 'Front-matter, the markdown plugins, static pagination, OG and share images, feeds, sitemap and the GitHub workflows, from the code.',
      id: 'Front-matter, plugin markdown, static pagination, OG dan share image, feed, sitemap dan workflow GitHub, langsung dari code-nya.'
    },
    colorsCard: {
      en: 'The tokens of tokens.css, light and dark side by side, with measured contrast ratios.',
      id: 'Token dari tokens.css, light dan dark berdampingan, lengkap dengan contrast ratio yang dihitung.'
    },
    typographyCard: {
      en: 'The one font and why it won, and the type scale of base.css at its real sizes.',
      id: 'Satu font dan kenapa dia yang dipilih, plus type scale dari base.css di ukuran aslinya.'
    },
    componentsCard: {
      en: 'Live components: buttons, chip, field, tiles, cards, feature panel, FAQ and CTA band.',
      id: 'Component yang hidup: button, chip, field, tile, card, feature panel, FAQ dan CTA band.'
    }
  };

  /** the job each package does here */
  const ROLES: Record<StackPackage, { en: string; id: string }> = {
    svelte: { en: 'UI, with runes ($state, $derived, $props)', id: 'UI, pake runes ($state, $derived, $props)' },
    '@sveltejs/kit': { en: 'routing, prerendering, load functions that run only at build', id: 'routing, prerender, load function yang cuma jalan waktu build' },
    '@sveltejs/adapter-static': { en: 'writes every page as an HTML file into build/', id: 'nulis tiap page jadi file HTML di build/' },
    vite: { en: 'dev server and bundler', id: 'dev server dan bundler' },
    typescript: { en: 'types', id: 'types' },
    unified: { en: 'markdown to HTML at build time (remark, rehype)', id: 'markdown ke HTML waktu build (remark, rehype)' },
    katex: { en: 'math in posts, rendered at build, fonts self-hosted', id: 'math di post, di-render waktu build, font di-self-host' },
    'rehype-prism-plus': { en: 'code highlighting at build time', id: 'code highlighting waktu build' }
  };

  const CARD_KEYS = { pipeline: 'pipelineCard', colors: 'colorsCard', typography: 'typographyCard', components: 'componentsCard' } as const;

  const t = $derived(pickLocale(LOCALES, data.lang));
  const labels = $derived(pickLocale(DOCS_LOCALES, data.lang));
</script>

<Seo title={t.title} description={t.description} lang={data.lang} path="/docs" date={data.date} />

<DocsShell lang={data.lang} active="overview" title={t.title} description={t.description}>
  <DocsSection id="stack" title={t.stackTitle} description={t.stackDesc}>
    <ul class="stack" role="list">
      {#each data.stack as item (item.name)}
        <li class="doc-card">
          <div class="row">
            <span class="name">{item.name}</span>
            <span class="mono version">{item.version}</span>
          </div>
          <p class="t-small">{ROLES[item.name][data.lang]}</p>
        </li>
      {/each}
    </ul>
    <div class="doc-card">
      <h3 class="t-h3">{t.rulesTitle}</h3>
      <ul class="rules">
        <li>{t.ruleCss}</li>
        <li>{t.ruleFont}</li>
        <li>{t.ruleBuild}</li>
        <li>{t.rulePrivacy}</li>
      </ul>
    </div>
  </DocsSection>

  <DocsSection id="flow" title={t.flowTitle} description={t.flowDesc}>
    <div class="snippets">
      {#each data.snippets as snippet (snippet.file)}
        <CodeSnippet file={snippet.file} code={snippet.code} />
      {/each}
    </div>
    <p class="doc-card t-small note">{t.buildNote}</p>
  </DocsSection>

  <DocsSection id="pages" title={t.pagesTitle}>
    <ul class="grid-4" role="list">
      {#each DOCS_PAGES as item (item.key)}
        {#if item.key !== 'overview'}
          <li>
            <SmallTile title={labels[item.key]} description={t[CARD_KEYS[item.key]]} icon={item.icon} href={localizePath(item.href, data.lang)} />
          </li>
        {/if}
      {/each}
    </ul>
  </DocsSection>
</DocsShell>

<style>
  .stack {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--grid-gap);
    margin: 0;
  }

  .stack li {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 4px 8px;
  }

  .name {
    font-weight: 600;
    color: var(--text);
    overflow-wrap: anywhere;
  }

  .version {
    color: var(--text-2);
  }

  .rules {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 12px;
    padding-left: 20px;
    color: var(--text-2);
  }

  .rules li::marker {
    color: var(--primary-accent);
  }

  .snippets {
    display: grid;
    gap: var(--grid-gap);
  }

  .note {
    border-left: 4px solid var(--primary-accent);
  }

  @media (max-width: 1239.9px) {
    .stack {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 599.9px) {
    .stack {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
