<script lang="ts">
  import type { PostMeta } from '#lib/blog/types.ts';
  import { seriesNeighbours } from '#lib/blog/view.ts';
  import Icon from '#lib/components/Icon.svelte';
  import { type Lang, localizePath } from '#lib/i18n.ts';

  interface Props {
    current: PostMeta;
    /** every part of the series in this language, by part */
    parts: PostMeta[];
    lang: Lang;
    labels: { series: string; part: string; previous: string; next: string };
  }

  let { current, parts, lang, labels }: Props = $props();

  const nav = $derived(seriesNeighbours(parts, current.slugOriginal));
  const href = (post: PostMeta) => localizePath(`/blog/${post.slugOriginal}`, lang);
</script>

{#if current.series && parts.length >= 2}
  <aside class="series" aria-label="{labels.series}: {current.series.title}">
    <p class="t-caption kicker"><Icon name="layers" size={14} /> {labels.series} · {nav.index + 1}/{parts.length}</p>
    <p class="name">{current.series.title}</p>
    <ol role="list">
      {#each parts as part, i (part.slugOriginal)}
        <li>
          <span class="part">{labels.part} {part.series?.part ?? i + 1}</span>
          {#if i === nav.index}
            <span class="here" aria-current="page">{part.title}</span>
          {:else}
            <a href={href(part)}>{part.title}</a>
          {/if}
        </li>
      {/each}
    </ol>
    {#if nav.prev || nav.next}
      <div class="steps">
        {#if nav.prev}
          <a class="step" href={href(nav.prev)}>
            <span class="t-caption"><Icon name="arrow-left" size={12} /> {labels.previous}</span>
            <span class="clamp">{nav.prev.title}</span>
          </a>
        {:else}<span></span>{/if}
        {#if nav.next}
          <a class="step next" href={href(nav.next)}>
            <span class="t-caption">{labels.next} <Icon name="arrow-right" size={12} /></span>
            <span class="clamp">{nav.next.title}</span>
          </a>
        {/if}
      </div>
    {/if}
  </aside>
{/if}

<style>
  .series {
    margin-bottom: 24px;
    padding: 20px;
    border-radius: var(--r-card);
    border: 1px solid var(--divider);
    background: var(--surface-2);
  }

  .kicker {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--text-2);
  }

  .name {
    margin-top: 6px;
    font-weight: 600;
    color: var(--text);
  }

  ol {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 12px 0 0;
    font-size: 14px;
    line-height: 22px;
  }

  li {
    display: flex;
    gap: 12px;
  }

  .part {
    flex: none;
    width: 64px;
    font-size: 12px;
    color: var(--text-2);
  }

  .here {
    font-weight: 500;
    color: var(--primary-text);
  }

  li a {
    color: var(--text);
  }

  li a:hover {
    color: var(--primary-text);
  }

  .steps {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-top: 16px;
  }

  .step {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    border-radius: var(--r-card);
    font-size: 14px;
    line-height: 22px;
    color: var(--text);
    transition: background-color var(--ease-in);
  }

  .step:hover {
    background: var(--menu-hover);
  }

  .step .t-caption {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--text-2);
  }

  .step.next {
    align-items: flex-end;
    text-align: right;
  }

  .clamp {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
