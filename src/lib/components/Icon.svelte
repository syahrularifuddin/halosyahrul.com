<script lang="ts">
  import { type IconName, ICONS_URL } from '#lib/icons.ts';

  interface Props {
    name: IconName;
    size?: number;
    label?: string;
    class?: string;
  }

  let { name, size = 16, label, class: className = '' }: Props = $props();
</script>

<svg
  class={['icon', className]}
  width={size}
  height={size}
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
  focusable="false"
>
  <use href="{ICONS_URL}#{name}" />
</svg>

<style>
  .icon {
    flex: none;
  }
</style>
