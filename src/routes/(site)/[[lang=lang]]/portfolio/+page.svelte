<script lang="ts">
  import FeaturePanel from '#lib/components/FeaturePanel.svelte';
  import PageHead from '#lib/components/PageHead.svelte';
  import ProjectTile from '#lib/components/pages/ProjectTile.svelte';
  import Seo from '#lib/components/Seo.svelte';
  import { PORTFOLIO } from '#lib/data/locales.ts';
  import { PROJECTS } from '#lib/data/projects.ts';
  import { pickLocale } from '#lib/i18n.ts';

  let { data } = $props();

  const lang = $derived(data.lang);
  const t = $derived(pickLocale(PORTFOLIO, lang));
</script>

<Seo title="Portfolio" description={t.desc} keywords="syahrul portfolio, projects" tags={['portfolio']} date="2026-11-13" {lang} path="/portfolio" />

<PageHead title={t.title} description={t.desc} />

<div class="container body">
  <FeaturePanel wide>
    <section aria-labelledby="personal-projects">
      <h2 class="t-h3" id="personal-projects">{t.weekendTitle}</h2>
      <p class="t-body desc">{t.weekendDesc}</p>
      <ul class="grid-3">
        {#each PROJECTS as project (project.id)}
          <li><ProjectTile {project} {lang} /></li>
        {/each}
      </ul>
    </section>
  </FeaturePanel>
</div>

<style>
  .body {
    padding-block: 24px 80px;
  }

  .desc {
    margin: 4px 0 24px;
  }

  @media (max-width: 599.9px) {
    .body {
      padding-bottom: 40px;
    }
  }
</style>
