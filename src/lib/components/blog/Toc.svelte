<script lang="ts">
  import type { TocItem } from '#lib/blog/types.ts';

  let { items, title }: { items: TocItem[]; title: string } = $props();

  let scrolled = $state('');
  const active = $derived(scrolled || items[0]?.id);

  // the heading being read: the last one whose top passed the sticky header (plus a little), else the first
  $effect(() => {
    const headings = items.map((item) => document.getElementById(item.id)).filter((el) => el !== null);
    if (!headings.length) return;
    const offset = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 24;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = headings[0]!.id;
      for (const el of headings) {
        if (el.getBoundingClientRect().top - offset <= 0) current = el.id;
        else break;
      }
      scrolled = current;
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    frame = requestAnimationFrame(update);
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  });
</script>

<nav class="toc" aria-labelledby="toc-title">
  <p class="t-caption title" id="toc-title">{title}</p>
  <ul role="list">
    {#each items as item (item.id)}
      <li>
        <a href="#{item.id}" class:deep={item.depth === 3} class:active={active === item.id} aria-current={active === item.id ? 'location' : undefined}>
          {item.text}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<style>
  .title {
    margin-bottom: 12px;
    color: var(--text-2);
  }

  ul {
    margin: 0;
    border-left: 1px solid var(--divider);
  }

  a {
    display: block;
    margin-left: -1px;
    padding: 4px 0 4px 12px;
    border-left: 2px solid transparent;
    font-size: 14px;
    line-height: 20px;
    color: var(--text-2);
    transition: color var(--ease-in);
  }

  a:hover {
    color: var(--text);
  }

  a.deep {
    padding-left: 24px;
    font-size: 13px;
  }

  a.active {
    border-left-color: var(--primary-accent);
    color: var(--primary-text);
    font-weight: 500;
  }
</style>
