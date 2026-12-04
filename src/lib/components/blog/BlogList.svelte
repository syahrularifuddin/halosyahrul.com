<script lang="ts">
  import { afterNavigate, goto } from '$app/navigation';

  import { formatLongDate } from '#lib/blog/format.ts';
  import { BLOG_LIST } from '#lib/blog/locales.ts';
  import { pageWindow } from '#lib/blog/pagination.ts';
  import { FEATURED_TAG, uniqueTags } from '#lib/blog/search.ts';
  import type { PostMeta } from '#lib/blog/types.ts';
  import { listView } from '#lib/blog/view.ts';
  import Icon from '#lib/components/Icon.svelte';
  import PageHead from '#lib/components/PageHead.svelte';
  import ResourceCard from '#lib/components/ResourceCard.svelte';
  import { type Lang, localizePath, pickLocale } from '#lib/i18n.ts';
  import { BLOG_PAGINATION_LIMIT } from '#lib/site.ts';

  interface Props {
    posts: PostMeta[];
    lang: Lang;
    /** the page this URL renders (`/blog/page/N`) */
    page?: number;
  }

  let { posts, lang, page = 1 }: Props = $props();

  const t = $derived(pickLocale(BLOG_LIST, lang));
  const tags = $derived(uniqueTags(posts));

  let query = $state('');
  let tag = $state('');
  /** set once the visitor filters or pages on the client; until then the URL's page wins */
  let clientPage = $state<number | null>(null);
  let mounted = false;
  /** shallow URL syncs in flight: those navigations must not reset the filters */
  let syncing = 0;
  let tagRow: HTMLElement | undefined = $state();
  let grid: HTMLElement | undefined = $state();

  const view = $derived(listView(posts, query, tag, clientPage ?? page, BLOG_PAGINATION_LIMIT));
  const filtered = $derived(!!query || !!tag);

  // ?q= and ?tag= are read in the browser only: prerendered pages have no query string.
  // Runs on load and on every navigation that reuses this component (Blog tab, language, page N).
  afterNavigate(({ to }) => {
    if (syncing) return;
    const params = to?.url.searchParams ?? new URLSearchParams(location.search);
    query = params.get('q') ?? '';
    tag = params.get('tag') ?? '';
    clientPage = query || tag ? 1 : null;
    mounted = true;
  });

  const scrollBehavior = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  /** Only q and tag go in the URL; other params are dropped (as before). */
  function syncUrl() {
    if (!mounted) return;
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (tag) params.set('tag', tag);
    const search = params.toString();
    syncing++;
    goto(location.pathname + (search ? `?${search}` : ''), { replace: true, shallow: true, state: {} }).finally(() => syncing--);
  }

  function setFilter(next: { query?: string; tag?: string }) {
    query = next.query ?? query;
    tag = next.tag ?? tag;
    clientPage = 1;
    syncUrl();
  }

  function goToPage(n: number) {
    clientPage = n;
    grid?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  }

  /** unfiltered pages are real URLs (`/blog/page/N`); filtered results page in place */
  const pageHref = (n: number) => localizePath(`/blog/page/${n}`, lang);
</script>

<PageHead title="Blog" description={t.desc}>
  <div class="filters">
    <div class="search">
      <span class="search-icon"><Icon name="search" size={20} /></span>
      <input
        id="blog-search"
        class="field"
        type="text"
        placeholder=" "
        enterkeyhint="search"
        autocomplete="off"
        value={query}
        oninput={(event) => setFilter({ query: event.currentTarget.value })}
      />
      <label for="blog-search">{t.searchPlaceholder}</label>
      {#if query}
        <button class="clear" type="button" aria-label="Clear search" onclick={() => setFilter({ query: '' })}>
          <Icon name="x" />
        </button>
      {/if}
    </div>

    <div class="tags">
      <button class="arrow" type="button" aria-label="Scroll tags left" onclick={() => tagRow?.scrollBy({ left: -180, behavior: scrollBehavior() })}>
        <Icon name="chevron-left" />
      </button>
      <div class="tag-row" bind:this={tagRow}>
        <button class="tag" type="button" aria-pressed={!tag} onclick={() => setFilter({ tag: '' })}>{t.allTags}</button>
        <button class="tag" type="button" aria-pressed={tag === FEATURED_TAG} onclick={() => setFilter({ tag: FEATURED_TAG })}>
          <Icon name="star" size={12} />
          Featured
        </button>
        {#each tags as item (item)}
          <button class="tag" type="button" aria-pressed={tag === item} onclick={() => setFilter({ tag: item })}>#{item}</button>
        {/each}
      </div>
      <button class="arrow" type="button" aria-label="Scroll tags right" onclick={() => tagRow?.scrollBy({ left: 180, behavior: scrollBehavior() })}>
        <Icon name="chevron-right" />
      </button>
    </div>
  </div>
</PageHead>

<section class="container list" bind:this={grid}>
  {#if view.hero}
    {@const hero = view.hero}
    <article class="hero">
      <div class="hero-head">
        <span class="t-caption featured"><Icon name="star" size={14} /> Featured</span>
        <h2 class="t-h2"><a class="stretched" href={localizePath(`/blog/${hero.slugOriginal}`, lang)}>{hero.title}</a></h2>
      </div>
      <div class="hero-body">
        <p class="t-body clamp">{hero.description}</p>
        {#if hero.tags.length}
          <ul class="hero-tags" role="list">
            {#each hero.tags.slice(0, 4) as item (item)}<li class="chip">#{item}</li>{/each}
          </ul>
        {/if}
        <div class="hero-foot">
          <span class="t-small">{formatLongDate(hero.date)} • {hero.readTime.text}</span>
          <span class="read">{t.readFeatured} <Icon name="arrow-right" /></span>
        </div>
      </div>
    </article>
  {/if}

  {#if view.items.length}
    <h2 class="sr-only">{lang === 'id' ? 'Daftar tulisan' : 'Posts'}</h2>
    <ul class="grid-3" role="list">
      {#each view.items as post (post.slugOriginal)}
        {@const firstTag = post.tags.find((item) => item.toLowerCase() !== FEATURED_TAG)}
        <li>
          <ResourceCard
            title={post.title}
            href={localizePath(`/blog/${post.slugOriginal}`, lang)}
            description={post.description}
            tag={firstTag && `#${firstTag}`}
            meta={`${post.isFeatured ? '★ ' : ''}${formatLongDate(post.date)} • ${post.readTime.text}`}
          />
        </li>
      {/each}
    </ul>
  {:else if !view.hero}
    <div class="empty">
      <p class="t-lead">{t.emptyState}</p>
      <button class="btn btn-primary" type="button" onclick={() => setFilter({ query: '', tag: '' })}>{t.clearSearch}</button>
    </div>
  {/if}

  {#if view.totalPages > 1}
    <nav class="pagination" aria-labelledby="blog-pages">
      <h2 class="t-small" id="blog-pages">Page {view.page} of {view.totalPages}</h2>
      <ul role="list">
        {#snippet pill(n: number, ariaLabel: string, disabled: boolean, icon?: 'arrow-left' | 'arrow-right')}
          {@const current = !icon && n === view.page ? 'page' : undefined}
          {#if disabled}
            <span class="pill" aria-disabled="true"><Icon name={icon!} /><span class="sr-only">{ariaLabel}</span></span>
          {:else if filtered}
            <button class="pill" type="button" aria-label={ariaLabel} aria-current={current} onclick={() => goToPage(n)}>
              {#if icon}<Icon name={icon} />{:else}{n}{/if}
            </button>
          {:else}
            <a class="pill" href={pageHref(n)} aria-label={ariaLabel} aria-current={current}>
              {#if icon}<Icon name={icon} />{:else}{n}{/if}
            </a>
          {/if}
        {/snippet}
        <li>{@render pill(view.page - 1, 'Prev page', view.page === 1, 'arrow-left')}</li>
        {#each pageWindow(view.page, view.totalPages) as n (n)}
          <li>{@render pill(n, `Go to page ${n}`, false)}</li>
        {/each}
        <li>{@render pill(view.page + 1, 'Next page', view.page === view.totalPages, 'arrow-right')}</li>
      </ul>
    </nav>
  {/if}
</section>

<style>
  .filters {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-width: 720px;
    margin-top: 12px;
  }

  /* floating label: sits in the field like a placeholder, moves up once focused or filled */
  .search {
    position: relative;
  }

  .search .field {
    padding: 18px 48px 0;
  }

  .search label {
    position: absolute;
    left: 49px;
    right: 48px;
    top: 15px;
    overflow: hidden;
    font-size: 16px;
    line-height: 22px;
    color: var(--text-2);
    white-space: nowrap;
    text-overflow: ellipsis;
    pointer-events: none;
    transform-origin: left top;
    transition: transform var(--ease-in), color var(--ease-in);
  }

  .search .field:focus + label,
  .search .field:not(:placeholder-shown) + label {
    transform: translateY(-9px) scale(0.75);
  }

  .search .field:focus + label {
    color: var(--primary-text);
  }

  .search-icon {
    position: absolute;
    left: 16px;
    top: 16px;
    color: var(--text-2);
    pointer-events: none;
  }

  .clear {
    position: absolute;
    right: 8px;
    top: 10px;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: 0;
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--text-2);
  }

  .clear:hover {
    background: var(--menu-hover);
  }

  .tags {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .tag-row {
    display: flex;
    flex: 1;
    gap: 8px;
    min-width: 0;
    padding: 4px 2px;
    overflow-x: auto;
    scroll-behavior: smooth;
    scrollbar-width: none;
  }

  .tag-row::-webkit-scrollbar {
    display: none;
  }

  .tag,
  .arrow {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 4px;
    height: 32px;
    padding: 0 14px;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    background: var(--surface);
    font-size: 14px;
    line-height: 22px;
    color: var(--text);
    white-space: nowrap;
    transition: background-color var(--ease-in), border-color var(--ease-in), color var(--ease-in);
  }

  .arrow {
    justify-content: center;
    width: 32px;
    padding: 0;
  }

  .tag:hover,
  .arrow:hover {
    border-color: var(--primary-text);
    color: var(--primary-text);
  }

  .tag[aria-pressed='true'] {
    border-color: var(--primary);
    background: var(--primary);
    color: #fff;
  }

  .list {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding-block: 32px 80px;
    scroll-margin-top: calc(var(--nav-h) + var(--subnav-h) + 16px);
  }

  .hero {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    overflow: hidden;
    border-radius: var(--r-panel);
    border: 1px solid var(--divider);
    background: var(--surface);
    box-shadow: var(--shadow-card);
  }

  .hero:has(a:focus-visible) {
    box-shadow: var(--focus);
  }

  .hero a:focus-visible {
    box-shadow: none;
  }

  .hero-head {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 40px;
    padding: 32px;
    background: var(--grad-showcase);
  }

  .hero-head a {
    color: var(--text);
  }

  .featured {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--accent-text);
  }

  .hero-body {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 32px;
  }

  .clamp {
    display: -webkit-box;
    -webkit-line-clamp: 5;
    line-clamp: 5;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .hero-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .hero-foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: auto;
  }

  .read {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 600;
    color: var(--primary-text);
    transition: transform var(--ease-out);
  }

  .hero:hover .read {
    transform: translateX(4px);
  }

  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    max-width: 480px;
    margin: 0 auto;
    padding: 32px;
    border-radius: var(--r-card);
    border: 1px solid var(--divider);
    background: var(--surface);
    box-shadow: var(--shadow-card);
    text-align: center;
  }

  .pagination {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-top: 8px;
  }

  .pagination h2 {
    font-weight: 400;
  }

  .pagination ul {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
  }

  .pill {
    display: inline-grid;
    place-items: center;
    min-width: 40px;
    height: 40px;
    padding: 0 12px;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    background: var(--surface);
    font-size: 16px;
    font-weight: 500;
    color: var(--text);
    transition: background-color var(--ease-in), border-color var(--ease-in), color var(--ease-in);
  }

  a.pill:hover,
  button.pill:hover {
    border-color: var(--primary-text);
    color: var(--primary-text);
  }

  .pill[aria-current='page'] {
    border-color: var(--primary);
    background: var(--primary);
    color: #fff;
    pointer-events: none;
  }

  .pill[aria-disabled='true'] {
    opacity: 0.4;
  }

  @media (max-width: 903.9px) {
    .hero {
      grid-template-columns: minmax(0, 1fr);
    }
    .hero-head,
    .hero-body {
      padding: 24px;
    }
  }

  @media (max-width: 599.9px) {
    .list {
      padding-block: 24px 56px;
    }
  }
</style>
