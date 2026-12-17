<script lang="ts">
  import { formatLongDate, shortMinutes } from '#lib/blog/format.ts';
  import CtaBand from '#lib/components/CtaBand.svelte';
  import Hero from '#lib/components/Hero.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import HeroTerminal from '#lib/components/pages/HeroTerminal.svelte';
  import ProjectTile from '#lib/components/pages/ProjectTile.svelte';
  import ResourceCard from '#lib/components/ResourceCard.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import Showcase from '#lib/components/Showcase.svelte';
  import { filterProjects } from '#lib/data/projects.ts';
  import { localizePath } from '#lib/i18n.ts';
  import { AUTHOR_EMAIL, AUTHOR_NAME } from '#lib/site.ts';

  let { data } = $props();

  const lang = $derived(data.lang);
  const t = $derived(data.t);
  const href = (path: string) => localizePath(path, lang);

  let query = $state('');
  let logosPaused = $state(false);
  const shown = $derived(filterProjects(data.projects, query, lang));
</script>

<Seo title={AUTHOR_NAME} description={data.meta.description} keywords={data.meta.keywords} date={data.meta.date} {lang} path="/" />

<Hero eyebrow={t.greeting} stripLabel={data.companies.length ? t.workedWith : undefined}>
  {#snippet title()}{t.headlineStart}<span class="t-accent">{t.headlineAccent}</span>{/snippet}
  {#snippet body()}
    <p>{t.lead}</p>
    {#if data.currently}
      <p class="now">
        <a href={href('/now')}>
          <span class="dot" aria-hidden="true"></span>
          <span><strong>{t.currentlyLabel}</strong> {data.currently}</span>
          <span class="sr-only">Now</span>
          <Icon name="arrow-right" size={16} />
        </a>
      </p>
    {/if}
  {/snippet}
  {#snippet actions()}
    <a class="btn btn-primary btn-lg" href={href('/portfolio')}>{t.seeWork}</a>
    <a class="btn btn-outline btn-lg" href={href('/blog')}>{t.readBlog}</a>
    <p class="t-caption status">☕ {t.statusPlace} · UTC+7</p>
  {/snippet}
  {#snippet media()}
    {#key lang}<HeroTerminal {lang} currently={data.currently} />{/key}
  {/snippet}
  {#snippet strip()}
    {#if data.companies.length}
      <!-- running strip: the list is drawn twice and slides by one copy's width; the copy is hidden from assistive tech and the tab order -->
      <div class="logo-strip">
        <div class="marquee" class:paused={logosPaused}>
          <div class="track">
            {#each [false, true] as copy (copy)}
              <ul class="logos" role="list" aria-hidden={copy || undefined}>
                {#each data.companies as company (company.id)}
                  <li>
                    <a href={company.url} target="_blank" rel="noopener noreferrer" tabindex={copy ? -1 : undefined}>
                      <img src={company.logo} alt="" width="28" height="28" loading="lazy" decoding="async" />
                      {company.name}
                    </a>
                  </li>
                {/each}
              </ul>
            {/each}
          </div>
        </div>
        <button type="button" class="logo-toggle" aria-label={logosPaused ? t.playLogos : t.pauseLogos} onclick={() => (logosPaused = !logosPaused)}>
          <Icon name={logosPaused ? 'play' : 'pause'} size={14} />
        </button>
      </div>
    {/if}
  {/snippet}
</Hero>

<div class="section">
  <Showcase id="projects" title={t.buildingTitle} description={t.buildingDesc}>
    {#snippet tools()}
      <label class="sr-only" for="project-search">{t.searchLabel}</label>
      <div class="search">
        <Icon name="search" size={18} />
        <input id="project-search" class="field" type="search" placeholder={t.searchPlaceholder} bind:value={query} autocomplete="off" />
      </div>
    {/snippet}
    {#if shown.length}
      <ul class="grid-4">
        {#each shown as project (project.id)}
          <li><ProjectTile {project} {lang} /></li>
        {/each}
      </ul>
    {:else}
      <p class="t-body empty" role="status">{t.noMatch.replace('{q}', query.trim())}</p>
    {/if}
    <p class="more"><a href={href('/portfolio')}>{t.fullPortfolio}<Icon name="arrow-right" size={16} /></a></p>
  </Showcase>
</div>

{#if data.posts.length}
  <section class="container latest" aria-labelledby="latest-title">
    <div class="section-head">
      <h2 class="t-display" id="latest-title">{t.writingTitle}</h2>
      <p class="t-body">{t.writingDesc}</p>
    </div>
    <ul class="grid-4">
      {#each data.posts as post (post.slugOriginal)}
        <li>
          <ResourceCard
            title={post.title}
            href={href(`/blog/${post.slugOriginal}`)}
            description={post.description}
            tag={post.tags.find((tag) => tag.toLowerCase() !== 'featured')}
            meta={`${formatLongDate(post.date)} · ${shortMinutes(post.readTime.minutes)} min`}
          />
        </li>
      {/each}
    </ul>
    <p class="more"><a href={href('/blog')}>{t.allPosts}<Icon name="arrow-right" size={16} /></a></p>
  </section>
{/if}

<CtaBand title={t.ctaTitle} description={t.ctaDesc} href={`mailto:${AUTHOR_EMAIL}`} label={t.ctaLabel} />

<style>
  .now a {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-top: 12px;
    padding: 8px 14px;
    border-radius: var(--r-pill);
    background: var(--surface);
    border: 1px solid var(--divider);
    color: var(--text);
    font-size: 14px;
    line-height: 22px;
  }

  .now a:hover {
    border-color: var(--primary-text);
  }

  .now strong {
    font-weight: 600;
  }

  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary-accent);
    box-shadow: 0 0 0 4px var(--primary-tint);
  }

  .status {
    align-self: center;
    color: var(--text-2);
    font-family: var(--font-mono);
  }

  .logo-strip {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .marquee {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    /* each copy is at least as wide as the strip (100cqw), so the -50% loop never shows a gap */
    container-type: inline-size;
    /* soft fade at both ends */
    -webkit-mask-image: linear-gradient(90deg, transparent, #000 48px, #000 calc(100% - 48px), transparent);
    mask-image: linear-gradient(90deg, transparent, #000 48px, #000 calc(100% - 48px), transparent);
  }

  .track {
    display: flex;
    width: max-content;
    animation: marquee 40s linear infinite;
  }

  .marquee:hover .track,
  .marquee.paused .track {
    animation-play-state: paused;
  }

  /* keyboard focus: stop and line the first copy up, so the focused logo is in view */
  .marquee:focus-within .track {
    animation: none;
  }

  .logo-toggle {
    display: grid;
    flex: none;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: var(--r-pill);
    background: var(--surface);
    color: var(--text-2);
    transition: color var(--ease-in), border-color var(--ease-in);
  }

  .logo-toggle:hover {
    border-color: var(--primary-text);
    color: var(--primary-text);
  }

  @keyframes marquee {
    to {
      transform: translateX(-50%);
    }
  }

  .logos {
    display: flex;
    flex: none;
    justify-content: space-around;
    min-width: 100cqw;
    gap: 40px;
    margin: 0;
    padding: 4px 20px;
  }

  .logos a {
    display: flex;
    align-items: center;
    gap: 10px;
    white-space: nowrap;
    font-size: 15px;
    line-height: 22px;
    font-weight: 500;
    color: var(--text-2);
    transition: color var(--ease-out);
  }

  .logos img {
    width: auto;
    height: 28px;
    max-width: 96px;
    object-fit: contain;
  }

  .logos a:hover,
  .logos a:focus-visible {
    color: var(--text);
  }

  /* no motion: one row that scrolls by hand, without the duplicate */
  @media (prefers-reduced-motion: reduce) {
    .marquee {
      overflow-x: auto;
      -webkit-mask-image: none;
      mask-image: none;
    }

    .track {
      animation: none;
    }

    .logos[aria-hidden='true'],
    .logo-toggle {
      display: none;
    }
  }

  .search {
    position: relative;
    color: var(--text-2);
  }

  .search :global(svg) {
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    pointer-events: none;
  }

  .search .field {
    padding-left: 44px;
    border-radius: var(--r-pill);
  }

  .search .field:focus-visible {
    border-radius: var(--r-pill);
  }

  .empty {
    text-align: center;
  }

  .more {
    margin-top: 24px;
    text-align: center;
  }

  .more a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-weight: 500;
  }

  .more a:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  @media (max-width: 903.9px) {
    .logo-strip {
      /* the strip column sizes to its content on phones; give it the screen width */
      width: calc(100vw - 2 * var(--gutter));
    }
  }

  @media (max-width: 599.9px) {
    .status {
      flex-basis: 100%;
      text-align: center;
    }
  }
</style>
