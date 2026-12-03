<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import Step from './Step.svelte';

  let props: Omit<ComponentProps<typeof Step>, 'children'> & { oncopy?: () => void } = $props();
  const { oncopy, ...stepProps } = $derived(props);
</script>

<Step {...stepProps}>
  {#snippet children({
    state,
    getPlayControlProps,
    getPauseControlProps,
    getNextControlProps,
    getPreviousControlProps
  })}
    <output data-testid="state">{JSON.stringify(state)}</output>
    <button {...getPreviousControlProps()}>Previous</button>
    <button {...getPlayControlProps({ oncopy })}>Play</button>
    <button {...getPauseControlProps()}>Pause</button>
    <button {...getNextControlProps()}>Next</button>
  {/snippet}
</Step>
