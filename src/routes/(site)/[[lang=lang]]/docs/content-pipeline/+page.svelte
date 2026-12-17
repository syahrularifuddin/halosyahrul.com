<script lang="ts">
  import CodeSnippet from '#lib/components/docs/CodeSnippet.svelte';
  import DocsSection from '#lib/components/docs/DocsSection.svelte';
  import DocsShell from '#lib/components/docs/DocsShell.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { pickLocale } from '#lib/i18n.ts';

  let { data } = $props();

  const LOCALES = {
    title: { en: 'Content pipeline', id: 'Content pipeline' },
    description: {
      en: 'How a post goes from a markdown file to static pages and images. The snippets are copied from the repo at build time; open the file named above each one to check.',
      id: 'Gimana sebuah post jalan dari file markdown jadi static page dan gambar. Snippet di sini di-copy dari repo waktu build; buka file yang namanya ada di atasnya buat ngecek.'
    },
    slugsTitle: { en: 'One post, two languages', id: 'Satu post, dua bahasa' },
    slugsDesc: {
      en: 'A post has one file per language, in src/contents/posts/en and src/contents/posts/id. Both files carry the same slug map, so each knows the address of the other. slugOriginal is the slug of the language being read, and the language switcher uses the map to jump to the other version.',
      id: 'Satu post punya satu file per bahasa, di src/contents/posts/en dan src/contents/posts/id. Dua file itu bawa slug map yang sama, jadi masing-masing tau alamat pasangannya. slugOriginal itu slug bahasa yang lagi dibaca, dan language switcher pake map itu buat lompat ke versi satunya.'
    },
    fieldsTitle: { en: 'Front-matter fields', id: 'Field front-matter' },
    fieldTitle: { en: 'Post title.', id: 'Judul post.' },
    fieldSlug: { en: '{ en, id }. Falls back to the file name when missing.', id: '{ en, id }. Kalau kosong, pake nama file.' },
    fieldDate: { en: 'YYYY-MM-DD. The blog list is sorted by it, newest first.', id: 'YYYY-MM-DD. List blog diurutin pake ini, yang terbaru duluan.' },
    fieldDescription: { en: 'Shown in lists and search, and used as the meta description.', id: 'Muncul di list dan search, dan dipakai jadi meta description.' },
    fieldKeywords: { en: 'Meta keywords, together with the tags.', id: 'Meta keywords, bareng sama tags.' },
    fieldTags: { en: 'Shown on the post and as article:tag.', id: 'Muncul di post dan jadi article:tag.' },
    fieldImage: { en: 'Optional banner, a path under /media.', id: 'Banner opsional, path di bawah /media.' },
    fieldOgTitle: { en: 'Optional shorter title for the OG card.', id: 'Judul opsional yang lebih pendek buat card OG.' },
    fieldSeries: { en: 'Optional { id, title, part }; see Series below.', id: 'Opsional { id, title, part }; lihat Series di bawah.' },
    featuredNote: {
      en: 'Featured posts are listed per language in src/contents/posts/featured.json, by file name.',
      id: 'Post featured dicatat per bahasa di src/contents/posts/featured.json, pake nama file.'
    },
    markdownTitle: { en: 'Markdown to HTML', id: 'Markdown jadi HTML' },
    markdownDesc: {
      en: 'gray-matter splits off the front-matter, then one unified processor turns the body into HTML during the build. MDX-era {/* … */} comments are stripped first, so they reach neither the page nor the feeds. The plugins, in the order src/lib/server/markdown.ts runs them:',
      id: 'gray-matter misahin front-matter, terus satu processor unified ngubah body-nya jadi HTML waktu build. Komentar {/* … */} sisa zaman MDX dibuang duluan, jadi nggak nyampe ke page maupun feed. Plugin-nya, sesuai urutan di src/lib/server/markdown.ts:'
    },
    paginationTitle: { en: 'Static pagination', id: 'Static pagination' },
    paginationDesc: {
      en: 'The blog list is cut into pages of BLOG_PAGINATION_LIMIT (10) posts. The page count is Math.ceil(posts / 10), and entries lists every page number from 1 to that count, per language. Every route is prerendered, so a page number outside that list is a 404, not a render on demand.',
      id: 'List blog dipotong jadi page isi BLOG_PAGINATION_LIMIT (10) post. Jumlah page-nya Math.ceil(post / 10), dan entries ngelist semua nomor page dari 1 sampai jumlah itu, per bahasa. Semua route di-prerender, jadi nomor page di luar list itu 404, bukan di-render on demand.'
    },
    page: { en: 'page', id: 'page' },
    pagesWord: { en: 'pages', id: 'page' },
    ogTitle: { en: 'OG image per post', id: 'OG image per post' },
    ogDesc: {
      en: 'og.png is a prerendered endpoint next to the post page. It takes the same entries as the post, so the build writes one 1200x630 PNG per post per language to /{lang}/blog/{slug}/og.png. The card is drawn with satori and turned into a PNG by resvg, with fonts read from disk. Nothing is generated when someone visits.',
      id: 'og.png itu endpoint yang di-prerender di sebelah post page. Entries-nya sama persis kayak post, jadi build nulis satu PNG 1200x630 per post per bahasa ke /{lang}/blog/{slug}/og.png. Card-nya digambar pake satori terus diubah jadi PNG sama resvg, dengan font yang dibaca dari disk. Nggak ada yang di-generate waktu orang berkunjung.'
    },
    shareTitle: { en: 'Share images', id: 'Share image' },
    shareDesc: {
      en: 'Same idea, three sizes for stories and feeds: 9x16 (1080x1920), 4x5 (1080x1350) and 1x1 (1080x1080), at /{lang}/blog/{slug}/share/{format}.jpg. satori draws the card, resvg makes a PNG, then sharp turns it into a JPEG.',
      id: 'Idenya sama, tiga ukuran buat story dan feed: 9x16 (1080x1920), 4x5 (1080x1350) dan 1x1 (1080x1080), di /{lang}/blog/{slug}/share/{format}.jpg. satori gambar card-nya, resvg bikin PNG, terus sharp ubah jadi JPEG.'
    },
    seriesTitle: { en: 'Series', id: 'Series' },
    seriesDesc: {
      en: 'A post joins a series with one front-matter line. getSeriesParts collects every post of the same language with the same series id, sorted by part, and the post page lists them with previous and next links. Nothing shows when a series has fewer than two parts.',
      id: 'Post masuk series cukup pake satu baris front-matter. getSeriesParts ngumpulin semua post di bahasa yang sama dengan series id yang sama, diurutin by part, terus post page nampilin list-nya plus link previous dan next. Kalau part-nya kurang dari dua, nggak ada yang muncul.'
    },
    tocTitle: { en: 'Table of contents and reading progress', id: 'Table of contents dan reading progress' },
    tocDesc: {
      en: 'The TOC is read from the markdown source, not the DOM: h2 and h3 lines outside code fences, slugged with github-slugger in document order, the same way rehype-slug makes the heading ids. The reading progress bar follows how far the post body has scrolled.',
      id: 'TOC dibaca dari source markdown, bukan dari DOM: baris h2 dan h3 di luar code fence, di-slug pake github-slugger sesuai urutan dokumen, sama kayak rehype-slug bikin id heading. Bar reading progress ngikutin seberapa jauh body post udah di-scroll.'
    },
    feedsTitle: { en: 'Feeds, search index and sitemap', id: 'Feed, search index dan sitemap' },
    feedsDesc: {
      en: 'These are prerendered endpoints too, so they are plain files in build/. The build runs with TZ=UTC so dates come out the same on every machine.',
      id: 'Ini juga endpoint yang di-prerender, jadi hasilnya file biasa di build/. Build-nya jalan dengan TZ=UTC biar tanggalnya sama di mesin mana pun.'
    },
    feedRss: {
      en: 'RSS 2.0 and JSON Feed 1 with every post of both languages.',
      id: 'RSS 2.0 dan JSON Feed 1 isi semua post dari dua bahasa.'
    },
    feedSearch: {
      en: 'Title, description, slug and date of every post, newest first. The search box and the command palette fetch it once, when first opened.',
      id: 'Judul, deskripsi, slug dan tanggal semua post, yang terbaru duluan. Kotak search dan command palette nge-fetch ini sekali, waktu pertama dibuka.'
    },
    feedSitemap: {
      en: 'Home, about, now, portfolio, the blog pages and every post, once per language at its canonical URL, with the content date as lastmod. The docs pages are left out on purpose.',
      id: 'Home, about, now, portfolio, page blog dan semua post, sekali per bahasa di URL canonical-nya, dengan tanggal konten sebagai lastmod. Page docs sengaja nggak dimasukin.'
    },
    workflowsTitle: { en: 'GitHub workflows', id: 'Workflow GitHub' },
    workflowsDesc: {
      en: 'Four files in .github/workflows. Two run on their own; the review logic and the deploy flow live in a shared workflows repo.',
      id: 'Empat file di .github/workflows. Dua jalan sendiri; logic review dan alur deploy-nya ada di repo workflows bersama.'
    },
    wfDeploy: {
      en: 'Runs on every push to main, or by hand. Builds the Docker image (the static build/ folder behind Caddy), pushes it to GHCR, then restarts the stack on the VPS over SSH.',
      id: 'Jalan tiap push ke main, atau manual. Nge-build Docker image (folder build/ statis di belakang Caddy), push ke GHCR, terus restart stack di VPS lewat SSH.'
    },
    wfIntegration: {
      en: 'Runs on every pull request against main, through the shared JavaScript workflow.',
      id: 'Jalan di tiap pull request ke main, lewat workflow JavaScript bersama.'
    },
    wfReview: {
      en: 'Run by hand with a PR number and head SHA. Posts an AI review of that pull request.',
      id: 'Dijalanin manual pake nomor PR dan head SHA. Ngirim review AI buat pull request itu.'
    },
    wfLighthouse: {
      en: 'Run by hand. Fetches PageSpeed reports for halosyahrul.com as SVG, desktop and mobile, and commits them.',
      id: 'Dijalanin manual. Ambil report PageSpeed buat halosyahrul.com dalam bentuk SVG, desktop dan mobile, terus di-commit.'
    }
  };

  const PLUGINS: Record<string, { en: string; id: string }> = {
    remarkParse: { en: 'markdown to a syntax tree', id: 'markdown jadi syntax tree' },
    remarkGfm: { en: 'tables, task lists, strikethrough, autolinks', id: 'tabel, task list, strikethrough, autolink' },
    remarkMath: { en: '$inline$ and $$block$$ math', id: 'math $inline$ dan $$block$$' },
    remarkRehype: { en: 'markdown tree to HTML tree', id: 'tree markdown jadi tree HTML' },
    rehypeSlug: { en: 'an id on every heading', id: 'id di tiap heading' },
    rehypeCodeTitles: { en: 'file name labels on code blocks', id: 'label nama file di code block' },
    rehypePrism: { en: 'Prism highlighting, line highlights, line numbers', id: 'highlight Prism, highlight baris, nomor baris' },
    rehypeKatex: { en: 'math to HTML; KaTeX fonts are self-hosted', id: 'math jadi HTML; font KaTeX di-self-host' },
    rehypeAutolinkHeadings: { en: 'a # link on every heading', id: 'link # di tiap heading' },
    rehypeSiteElements: {
      en: 'external links open in a new tab, images load lazily, code blocks get a wrapper for the copy button',
      id: 'link luar kebuka di tab baru, gambar di-load lazy, code block dapet wrapper buat tombol copy'
    },
    rehypeStringify: { en: 'HTML tree to a string', id: 'tree HTML jadi string' }
  };

  const FIELDS = [
    ['title', 'fieldTitle'],
    ['slug', 'fieldSlug'],
    ['date', 'fieldDate'],
    ['description', 'fieldDescription'],
    ['keywords', 'fieldKeywords'],
    ['tags', 'fieldTags'],
    ['image', 'fieldImage'],
    ['ogTitle', 'fieldOgTitle'],
    ['series', 'fieldSeries']
  ] as const;

  const FEEDS = [
    { path: '/rss/feed.xml, /rss/feed.json', body: 'feedRss' },
    { path: '/search-index.json', body: 'feedSearch' },
    { path: '/sitemap.xml', body: 'feedSitemap' }
  ] as const;

  const WORKFLOWS = [
    { file: 'deploy.yml', trigger: 'push, workflow_dispatch', body: 'wfDeploy' },
    { file: 'integration.yml', trigger: 'pull_request', body: 'wfIntegration' },
    { file: 'llm-review.yml', trigger: 'workflow_dispatch', body: 'wfReview' },
    { file: 'lighthouse.yml', trigger: 'workflow_dispatch', body: 'wfLighthouse' }
  ] as const;

  const t = $derived(pickLocale(LOCALES, data.lang));
</script>

<Seo title={t.title} description={t.description} lang={data.lang} path="/docs/content-pipeline" date={data.date} />

<DocsShell lang={data.lang} active="pipeline" title={t.title} description={t.description}>
  <DocsSection id="slugs" title={t.slugsTitle} description={t.slugsDesc}>
    <div class="doc-grid">
      {#if data.frontMatter}<CodeSnippet file={data.frontMatter.file} code={data.frontMatter.code} />{/if}
      {#if data.snippets.slug}<CodeSnippet file={data.snippets.slug.file} code={data.snippets.slug.code} />{/if}
    </div>
    <div class="doc-card">
      <h3 class="t-h3">{t.fieldsTitle}</h3>
      <dl class="fields">
        {#each FIELDS as [field, key] (field)}
          <dt class="mono">{field}</dt>
          <dd class="t-small">{t[key]}</dd>
        {/each}
      </dl>
      <p class="t-small featured">{t.featuredNote}</p>
    </div>
  </DocsSection>

  <DocsSection id="markdown" title={t.markdownTitle} description={t.markdownDesc}>
    <ol class="doc-card plugins">
      {#each data.plugins as plugin (plugin)}
        <li>
          <span class="mono">{plugin}</span>
          {#if PLUGINS[plugin]}<span class="t-small"> · {PLUGINS[plugin][data.lang]}</span>{/if}
        </li>
      {/each}
    </ol>
  </DocsSection>

  <DocsSection id="pagination" title={t.paginationTitle} description={t.paginationDesc}>
    {#if data.snippets.pagination}<CodeSnippet file={data.snippets.pagination.file} code={data.snippets.pagination.code} />{/if}
    <p class="doc-card mono count">
      {data.lang}: {data.postCount} posts / {data.perPage} = {data.pages}
      {data.pages === 1 ? t.page : t.pagesWord}
    </p>
  </DocsSection>

  <DocsSection id="og" title={t.ogTitle} description={t.ogDesc}>
    <p class="doc-card mono">/{data.lang}/blog/&lbrace;slug&rbrace;/og.png · 1200x630</p>
  </DocsSection>

  <DocsSection id="share" title={t.shareTitle} description={t.shareDesc}>
    <ul class="formats" role="list">
      {#each [['9x16', 1080, 1920], ['4x5', 1080, 1350], ['1x1', 1080, 1080]] as [format, w, h] (format)}
        <li class="doc-card">
          <span class="frame" style:aspect-ratio="{w} / {h}" aria-hidden="true"></span>
          <span class="mono">{format}.jpg · {w}x{h}</span>
        </li>
      {/each}
    </ul>
  </DocsSection>

  <DocsSection id="series" title={t.seriesTitle} description={t.seriesDesc}>
    {#if data.snippets.series}<CodeSnippet file={data.snippets.series.file} code={data.snippets.series.code} />{/if}
  </DocsSection>

  <DocsSection id="toc" title={t.tocTitle} description={t.tocDesc}>
    {#if data.snippets.toc}<CodeSnippet file={data.snippets.toc.file} code={data.snippets.toc.code} />{/if}
  </DocsSection>

  <DocsSection id="feeds" title={t.feedsTitle} description={t.feedsDesc}>
    <ul class="doc-grid three" role="list">
      {#each FEEDS as feed (feed.path)}
        <li class="doc-card">
          <span class="mono">{feed.path}</span>
          <p class="t-small">{t[feed.body]}</p>
        </li>
      {/each}
    </ul>
  </DocsSection>

  <DocsSection id="workflows" title={t.workflowsTitle} description={t.workflowsDesc}>
    <ul class="doc-grid" role="list">
      {#each WORKFLOWS as wf (wf.file)}
        <li class="doc-card">
          <div class="wf-head">
            <span class="mono">.github/workflows/{wf.file}</span>
            <span class="chip">{wf.trigger}</span>
          </div>
          <p class="t-small">{t[wf.body]}</p>
        </li>
      {/each}
    </ul>
  </DocsSection>
</DocsShell>

<style>
  .fields {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: 8px 16px;
    margin-top: 12px;
  }

  .fields dt {
    color: var(--text);
  }

  .featured {
    margin-top: 16px;
  }

  .doc-card.plugins {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding-left: 44px;
  }

  .plugins li::marker {
    color: var(--text-2);
  }

  .mono {
    overflow-wrap: anywhere;
  }

  .formats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: end;
    gap: var(--grid-gap);
    max-width: 640px;
    margin: 0;
  }

  .formats li {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .frame {
    display: block;
    width: 100%;
    border-radius: 8px;
    background: var(--grad-showcase);
    border: 1px solid var(--divider);
  }

  .doc-grid.three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  li.doc-card {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .wf-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  @media (max-width: 903.9px) {
    .doc-grid.three {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 599.9px) {
    .fields {
      grid-template-columns: minmax(0, 1fr);
      gap: 2px;
    }
    .fields dd {
      margin-bottom: 8px;
    }
  }
</style>
