<script lang="ts">
  import { formatLongDate, shortMinutes } from '#lib/blog/format.ts';
  import CtaBand from '#lib/components/CtaBand.svelte';
  import Faq from '#lib/components/Faq.svelte';
  import FeaturePanel from '#lib/components/FeaturePanel.svelte';
  import Hero from '#lib/components/Hero.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import HeroTerminal from '#lib/components/pages/HeroTerminal.svelte';
  import PrivacyArt from '#lib/components/pages/PrivacyArt.svelte';
  import ProjectTile from '#lib/components/pages/ProjectTile.svelte';
  import ResourceCard from '#lib/components/ResourceCard.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import Showcase from '#lib/components/Showcase.svelte';
  import { WORKED_WITH } from '#lib/data/companies.ts';
  import { FAQ, HOME, PRIVACY_POINTS } from '#lib/data/locales.ts';
  import { filterProjects, homeOrder, PROJECTS } from '#lib/data/projects.ts';
  import { localizePath, pickLocale } from '#lib/i18n.ts';
  import { AUTHOR_EMAIL, AUTHOR_NAME } from '#lib/site.ts';

  let { data } = $props();

  const lang = $derived(data.lang);
  const t = $derived(pickLocale(HOME, lang));
  const href = (path: string) => localizePath(path, lang);

  const ordered = homeOrder(PROJECTS);
  let query = $state('');
  const shown = $derived(filterProjects(ordered, query, lang));
</script>

<Seo title={AUTHOR_NAME} description={data.meta.description} keywords={data.meta.keywords} date={data.meta.date} {lang} path="/" />

<Hero eyebrow={t.greeting} stripLabel={WORKED_WITH.length ? t.workedWith : undefined}>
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
    {#if WORKED_WITH.length}
      <ul class="logos" role="list">
        {#each WORKED_WITH as company (company.id)}
          <li>
            <a href={company.url} target="_blank" rel="noopener noreferrer">
              <img src={company.logo} alt="" width="24" height="24" loading="lazy" decoding="async" />
              {company.name}
            </a>
          </li>
        {/each}
      </ul>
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

<section class="section container" aria-labelledby="privacy-title">
  <div class="section-head">
    <h2 class="t-display" id="privacy-title">{t.privacyTitle}</h2>
    <p class="t-body">{t.privacyDesc}</p>
  </div>
  <FeaturePanel title={t.privacyPanel} bullets={PRIVACY_POINTS[lang]}>
    {#snippet media()}<PrivacyArt />{/snippet}
  </FeaturePanel>
</section>

<Faq title={t.faqTitle} items={FAQ[lang]} />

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

  .logos {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 28px;
    margin: 0;
    padding: 0;
  }

  .logos a {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
    font-size: 14px;
    line-height: 22px;
    color: var(--text-2);
    transition: color var(--ease-out);
  }

  .logos img {
    width: auto;
    height: 24px;
    max-width: 80px;
    object-fit: contain;
    filter: grayscale(1);
    opacity: 0.8;
    transition: filter var(--ease-out), opacity var(--ease-out);
  }

  .logos a:hover,
  .logos a:focus-visible {
    color: var(--text);
  }

  .logos a:hover img,
  .logos a:focus-visible img {
    filter: none;
    opacity: 1;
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
    .logos {
      flex-wrap: nowrap;
      /* the strip column sizes to its content on phones; cap it so the row scrolls instead */
      max-width: calc(100vw - 2 * var(--gutter));
      overflow-x: auto;
      padding-bottom: 8px;
      scrollbar-width: thin;
    }
  }

  @media (max-width: 599.9px) {
    .status {
      flex-basis: 100%;
      text-align: center;
    }
  }
</style>
