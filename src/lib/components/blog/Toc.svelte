<script lang="ts">
  import type { TocItem } from '#lib/blog/types.ts';

  let { items, title }: { items: TocItem[]; title: string } = $props();

  let scrolled = $state('');
  const active = $derived(scrolled || items[0]?.id);
  // the h2 each item sits under; sub-headings show only for the section being read
  const sectionOf = $derived.by(() => {
    const map = new Map<string, string | undefined>();
    let section: string | undefined;
    for (const item of items) {
      if (item.depth === 2) section = item.id;
      map.set(item.id, section);
    }
    return map;
  });
  const openSection = $derived(active ? sectionOf.get(active) : undefined);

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
      <li hidden={item.depth === 3 && sectionOf.get(item.id) !== undefined && sectionOf.get(item.id) !== openSection}>
        <a href="#{item.id}" class:deep={item.depth === 3} class:active={active === item.id} aria-current={active === item.id ? 'location' : undefined}>
          {item.text}
        </a>
      </li>
    {/each}
  </ul>
</nav>

<style>
  .title {
    margin: 0 0 8px;
    padding-inline: 12px;
    font-size: 12px;
    line-height: 20px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--text-2);
  }

  ul {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
  }

  a {
    display: block;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 15px;
    line-height: 22px;
    color: var(--text-2);
    transition: color var(--ease-in), background-color var(--ease-in);
  }

  a:hover {
    color: var(--text);
    background: var(--surface-2);
  }

  a.deep {
    padding-block: 6px;
    padding-left: 24px;
    font-size: 14px;
    line-height: 20px;
  }

  a.active {
    background: var(--surface-2);
    color: var(--text-strong);
    font-weight: 600;
  }
</style>
