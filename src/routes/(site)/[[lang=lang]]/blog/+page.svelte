<script lang="ts">
  import { BLOG_LIST } from '#lib/blog/locales.ts';
  import BlogList from '#lib/components/blog/BlogList.svelte';
  import Seo from '#lib/components/Seo.svelte';

  let { data } = $props();
</script>

<Seo title="Blog" description={BLOG_LIST.desc[data.lang]} lang={data.lang} path="/blog" date="2022-06-01" />

<BlogList posts={data.posts} lang={data.lang} />
