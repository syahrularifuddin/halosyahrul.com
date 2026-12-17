<script lang="ts">
  import { onMount } from 'svelte';
  import { page } from '$app/state';

  import githubIcon from '#lib/brand/github.svg?raw';
  import linkedinIcon from '#lib/brand/linkedin.svg?raw';
  import threadsIcon from '#lib/brand/threads.svg?raw';
  import twitterIcon from '#lib/brand/twitter.svg?raw';
  import Icon from '#lib/components/Icon.svelte';
  import { langFromPath, localizePath } from '#lib/i18n.ts';
  import { SECTIONS } from '#lib/nav.ts';
  import { AUTHOR_EMAIL, PRODUCTION_URL, SITE_NAME, SOCIAL_LINKS } from '#lib/site.ts';

  const ICON: Record<string, string> = { GitHub: githubIcon, LinkedIn: linkedinIcon, Twitter: twitterIcon, Threads: threadsIcon };

  const lang = $derived(langFromPath(page.url.pathname));
  const t = $derived(
    lang === 'id'
      ? { site: 'Situs', more: 'Lainnya', contact: 'Kontak', rss: 'RSS feed', sitemap: 'Sitemap', source: 'Kode sumber', top: 'Kembali ke atas' }
      : { site: 'Site', more: 'More', contact: 'Contact', rss: 'RSS feed', sitemap: 'Sitemap', source: 'Source code', top: 'Back to top' }
  );

  /** Build year in the HTML, corrected in the browser so it never goes stale. */
  let year = $state(new Date().getFullYear());
  onMount(() => (year = new Date().getFullYear()));
</script>

<footer class="footer">
  <div class="container">
    <div class="top">
      <div class="intro">
        {#if lang === 'id'}<p class="sign-off">sampai jumpa lagi!</p>{/if}
        <p class="name">{SITE_NAME}</p>
      </div>

      <nav class="col" aria-labelledby="footer-site">
        <h2 id="footer-site">{t.site}</h2>
        <ul role="list">
          {#each SECTIONS.filter((s) => s.href !== '/docs') as item (item.href)}
            <li><a href={localizePath(item.href, lang)}>{item.label}</a></li>
          {/each}
        </ul>
      </nav>

      <nav class="col" aria-labelledby="footer-more">
        <h2 id="footer-more">{t.more}</h2>
        <ul role="list">
          <li><a href={localizePath('/docs', lang)}>Docs</a></li>
          <li><a href="{PRODUCTION_URL}/rss/feed.xml" target="_blank" rel="noopener noreferrer">{t.rss}</a></li>
          <li><a href="{PRODUCTION_URL}/sitemap.xml" target="_blank" rel="noopener noreferrer">{t.sitemap}</a></li>
          <li><a href="https://github.com/syahrularifuddin/halosyahrul.com" target="_blank" rel="noopener noreferrer">{t.source}</a></li>
        </ul>
      </nav>

      <div class="col">
        <h2>{t.contact}</h2>
        <ul role="list">
          {#if AUTHOR_EMAIL}
            <li><a href="mailto:{AUTHOR_EMAIL}">{AUTHOR_EMAIL}</a></li>
          {/if}
        </ul>
        {#if SOCIAL_LINKS.length}
          <ul class="social" role="list">
            {#each SOCIAL_LINKS as link (link.name)}
              <li>
                <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.name}>
                  <span class="brand-icon" aria-hidden="true">{@html ICON[link.name]}</span>
                </a>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </div>

    <div class="legal">
      <p>© {year} {SITE_NAME}</p>
      <a href="#top"><Icon name="arrow-up" size={14} /> {t.top}</a>
    </div>
  </div>
</footer>

<style>
  .footer {
    background: var(--surface-dark);
    color: var(--on-dark);
    padding: 64px 0 24px;
  }

  .top {
    display: grid;
    grid-template-columns: 2fr repeat(3, 1fr);
    gap: 32px;
    padding-bottom: 48px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }

  .sign-off {
    font-size: 14px;
    line-height: 22px;
    color: var(--on-dark-2);
  }

  .sign-off + .name {
    margin-top: 8px;
  }

  .name {
    font-size: 32px;
    line-height: 40px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  h2 {
    margin: 0 0 12px;
    font-size: 18px;
    line-height: 24px;
    font-weight: 700;
    color: var(--on-dark);
  }

  ul {
    margin: 0;
  }

  .col a {
    display: inline-block;
    font-size: 14px;
    line-height: 30px;
    font-weight: 500;
    color: var(--on-dark);
    word-break: break-word;
  }

  .col a:hover {
    color: #7aa2ff;
  }

  .social {
    display: flex;
    gap: 12px;
    margin-top: 12px;
  }

  .social a {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: var(--r-pill);
    background: rgba(255, 255, 255, 0.08);
    transition: background-color var(--ease-in);
  }

  .social a:hover {
    background: rgba(255, 255, 255, 0.16);
  }

  .brand-icon {
    display: grid;
    width: 16px;
    height: 16px;
  }

  .brand-icon :global(svg) {
    width: 16px;
    height: 16px;
  }

  .legal {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding-top: 24px;
    font-size: 12px;
    line-height: 20px;
    color: var(--on-dark-legal);
  }

  .legal a {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--on-dark-legal);
  }

  .footer :global(:focus-visible) {
    box-shadow: 0 0 0 2px var(--surface-dark), 0 0 0 4px #7aa2ff;
  }

  @media (max-width: 903.9px) {
    .top {
      grid-template-columns: 1fr 1fr;
    }
    .intro {
      grid-column: 1 / -1;
    }
  }

  @media (max-width: 599.9px) {
    .top {
      grid-template-columns: 1fr;
    }
  }
</style>
