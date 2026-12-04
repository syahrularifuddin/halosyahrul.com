<script lang="ts">
  import { BLOG_LIST } from '#lib/blog/locales.ts';
  import BlogList from '#lib/components/blog/BlogList.svelte';
  import Seo from '#lib/components/Seo.svelte';

  let { data } = $props();
</script>

<Seo title="Blog (Page {data.page})" description={BLOG_LIST.desc[data.lang]} lang={data.lang} path="/blog/page/{data.page}" alternates={data.alternates} date="2022-06-01" />

<!-- a fresh list per page, so moving between /blog/page/N URLs never keeps the previous page's state -->
{#key data.page}
  <BlogList posts={data.posts} lang={data.lang} page={data.page} />
{/key}
