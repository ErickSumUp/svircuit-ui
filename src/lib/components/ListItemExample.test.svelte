<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import ListItem from './ListItem.svelte';

  let props: Omit<ComponentProps<typeof ListItem>, 'children'> = $props();
</script>

<ListItem {...props}>
  Mastercard •••• 4494
  {#snippet trailingLabel()}€24.00{/snippet}
</ListItem>
