<script lang="ts">
  import Seo from '#lib/components/Seo.svelte';
  import { AUTHOR_GITHUB } from '#lib/site.ts';

  let { data } = $props();
</script>

<!-- No site chrome and no /id variant, as before. -->
<Seo title="Resume" description="Resume of Syahrul Arifuddin" date={data.date} lang="en" path="/resume" alternates={null} />

<main class="resume">
  <h1 class="sr-only">Resume</h1>
  <p>Resume coming soon. Meanwhile, see my <a href={`https://github.com/${AUTHOR_GITHUB}`}>GitHub</a>.</p>
</main>

<style>
  .resume {
    display: grid;
    place-items: center;
    min-height: 100vh;
    padding: 32px var(--gutter);
    text-align: center;
  }

  a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
