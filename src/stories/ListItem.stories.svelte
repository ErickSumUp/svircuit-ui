<script lang="ts" module>
  import ListItem, {
    type ListItemMenuAction,
    type ListItemMenuDivider
  } from '$lib/components/ListItem.svelte';
  import SumUpCard from '$lib/icons/SumUpCard.svelte';
  import Badge from '$lib/components/Badge.svelte';
  import Body from '$lib/components/Body.svelte';
  import Stack from '$lib/components/Stack.svelte';
  import Confirm from '$lib/icons/Confirm.svelte';
  import { defineMeta } from '@storybook/addon-svelte-csf';
  import type { ComponentProps } from 'svelte';

  const { Story } = defineMeta({
    title: 'Components/ListItem',
    component: ListItem,
    argTypes: {
      variant: {
        control: { type: 'radio', defaultValue: 'navigation' },
        options: ['action', 'navigation', 'menu']
      },
      selected: {
        control: { type: 'boolean' }
      }
    },
    parameters: {
      layout: 'centered'
    }
  });

  type Args = Omit<
    ComponentProps<typeof ListItem>,
    'children' | 'leading' | 'details' | 'trailingLabel' | 'trailingDetails' | 'trailingComponent'
  >;

  const menu: {
    label: string;
    actions: (ListItemMenuAction | ListItemMenuDivider)[];
  } = {
    label: 'Actions',
    actions: [
      { label: 'View Details', icon: viewIcon, onclick: () => console.log('View Details') },
      { label: 'Edit', icon: editIcon, onclick: () => console.log('Edit') },
      { type: 'divider' },
      { label: 'Delete', icon: deleteIcon, destructive: true, onclick: () => console.log('Delete') }
    ]
  };
</script>

{#snippet viewIcon()}
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      fill="currentColor"
      d="M12 4.5c2.202 0 4.352.65 6.177 1.864a11 11 0 0 1 4.074 4.942q.008.015.013.032c.16.427.16.897 0 1.324l-.013.032a11 11 0 0 1-4.074 4.942A11.16 11.16 0 0 1 12 19.5c-2.203 0-4.353-.65-6.179-1.864a11 11 0 0 1-4.073-4.942q-.008-.015-.013-.032a1.9 1.9 0 0 1 0-1.324l.013-.032A11 11 0 0 1 5.82 6.364 11.16 11.16 0 0 1 12 4.5m0 2a9.03 9.03 0 0 0-4.998 1.51A9 9 0 0 0 3.696 12a9 9 0 0 0 3.306 3.99 9.025 9.025 0 0 0 9.995 0A9 9 0 0 0 20.302 12a9 9 0 0 0-3.305-3.99A9.03 9.03 0 0 0 12 6.5m1.765 5.5A1.776 1.776 0 0 0 12 10.214c-.944 0-1.765.77-1.765 1.786s.821 1.786 1.765 1.786c.945 0 1.766-.77 1.766-1.786m2.077 0c0 2.061-1.69 3.786-3.843 3.786S8.157 14.061 8.157 12s1.69-3.786 3.842-3.786S15.843 9.939 15.843 12"
    />
  </svg>
{/snippet}

{#snippet editIcon()}
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      fill="currentColor"
      d="M13 5H5v14h14v-7a1 1 0 1 1 2 0v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8zm6.104-2.998a2.898 2.898 0 0 1 2.048 4.948l-8.065 8.067c-.331.33-.741.574-1.19.705l-.002-.001-2.569.752a1.45 1.45 0 0 1-1.808-1.03 1.45 1.45 0 0 1 .012-.764v-.001l.752-2.572h.001c.116-.393.315-.755.585-1.061l.12-.128 8.066-8.066a2.9 2.9 0 0 1 2.05-.85m0 2a.9.9 0 0 0-.636.263l-8.066 8.067a.8.8 0 0 0-.2.337l-.469 1.6 1.603-.467.094-.034a.8.8 0 0 0 .243-.166l8.065-8.067a.899.899 0 0 0-.634-1.533"
    />
  </svg>
{/snippet}

{#snippet deleteIcon()}
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      fill="currentColor"
      d="M17.223 7.6H6.777v11.6c0 .216.086.422.233.57.147.15.343.23.546.23h8.888c.203 0 .4-.08.546-.23a.8.8 0 0 0 .233-.57zm-8 8.9v-5.4a1 1 0 0 1 2 0v5.4a1 1 0 0 1-2 0m3.554 0v-5.4a1 1 0 0 1 2 0v5.4a1 1 0 1 1-2 0m1.779-11.7a.81.81 0 0 0-.233-.57.77.77 0 0 0-.546-.23h-3.554c-.203 0-.4.081-.546.23a.81.81 0 0 0-.233.57v.8h5.112zm2 .8H21v2h-1.777v11.6c0 .739-.29 1.45-.81 1.976a2.77 2.77 0 0 1-1.969.824H7.556c-.741 0-1.45-.298-1.97-.824a2.81 2.81 0 0 1-.809-1.976V7.6H3v-2h4.444v-.8c0-.739.29-1.45.81-1.976A2.77 2.77 0 0 1 10.223 2h3.554c.741 0 1.45.298 1.97.824.519.526.809 1.237.809 1.976z"
    />
  </svg>
{/snippet}

<Story name="Base">
  {#snippet template({ ...args }: Args)}
    <ListItem {...args} onclick={() => console.log('clicked')}>
      {#snippet leading()}
        <SumUpCard />
      {/snippet}
      <Body>Mastercard **** 4494</Body>
      {#snippet details()}
        <div
          style="display: flex; flex-direction: row; align-items: center; gap: var(--cui-spacings-bit); "
        >
          <Confirm size="16" style="color: var(--cui-fg-success)" />
          <Body variant="highlight" size="m">Successful</Body>
          <Body size="m" variant="subtle">&middot; 17:21</Body>
        </div>
      {/snippet}
      {#snippet trailingLabel()}
        <Body variant="highlight">€24.00</Body>
      {/snippet}
      {#snippet trailingDetails()}
        <Body variant="subtle" size="m">€0.46 fee</Body>
      {/snippet}
    </ListItem>
  {/snippet}
</Story>

<Story name="Variants">
  {#snippet template()}
    <Stack vertical>
      <ListItem variant="action">
        <Body>MasterCard •••• 4494</Body>
      </ListItem>
      <ListItem variant="navigation">
        <Body>MasterCard •••• 4494</Body>
      </ListItem>
      <ListItem variant="menu" {menu}>
        <Body>MasterCard •••• 4494</Body>
      </ListItem>
    </Stack>
  {/snippet}
</Story>

<Story name="WithLeadingContent">
  {#snippet template()}
    <Stack vertical>
      <ListItem variant="action">
        {#snippet leading()}
          <SumUpCard />
        {/snippet}
        <Body>MasterCard •••• 4494</Body>
      </ListItem>
      <ListItem>
        {#snippet leading()}
          <Badge variant="danger" circle={true}>3</Badge>
        {/snippet}
        <Body>MasterCard •••• 4494</Body>
      </ListItem>
    </Stack>
  {/snippet}
</Story>

<Story name="WithCustomLabel">
  {#snippet template()}
    <Stack vertical>
      <ListItem variant="navigation">
        {#snippet leading()}
          <SumUpCard />
        {/snippet}
        <Body>Default truncated label: Kraftfahrzeug-Haftpflichtversicherung</Body>
      </ListItem>
      <ListItem variant="navigation">
        {#snippet leading()}
          <SumUpCard />
        {/snippet}
        <Body>Custom multiline label: Kraftfahrzeug-Haftpflichtversicherung</Body>
      </ListItem>
    </Stack>
  {/snippet}
</Story>

<Story name="WithDetails">
  {#snippet template()}
    <Stack vertical>
      <ListItem variant="action">
        <Body>MasterCard •••• 4494</Body>
        {#snippet details()}
          <Body variant="subtle" size="m">17:21</Body>
        {/snippet}
      </ListItem>
      <ListItem variant="action">
        <Body>MasterCard •••• 4494</Body>
        {#snippet details()}
          <div
            style="display: flex; flex-direction: row; align-items: center; gap: var(--cui-spacings-bit); "
          >
            <Confirm size="16" style="color: var(--cui-fg-success)" />
            <Body variant="highlight" size="m">Successful</Body>
            <Body size="m" variant="subtle">&middot; 17:21</Body>
          </div>
        {/snippet}
      </ListItem>
    </Stack>
  {/snippet}
</Story>

<Story name="WithTrailingContent">
  {#snippet template()}
    <Stack vertical>
      <ListItem variant="action">
        <Body>MasterCard •••• 4494</Body>
        {#snippet trailingLabel()}
          <Body variant="highlight">€24.00</Body>
        {/snippet}
      </ListItem>
      <ListItem variant="action">
        <Body>MasterCard •••• 4494</Body>
        {#snippet trailingLabel()}
          <Body variant="subtle" size="m">€24.00</Body>
        {/snippet}
        {#snippet trailingDetails()}
          <Body variant="subtle" size="m">€0.46 fee</Body>
        {/snippet}
      </ListItem>
      <ListItem variant="action">
        <Body>MasterCard •••• 4494</Body>
        {#snippet trailingLabel()}
          <Body variant="subtle" size="m"><s>€24.00</s></Body>
        {/snippet}
        {#snippet trailingDetails()}
          <Body variant="subtle" size="m"><s>€0.46 fee</s></Body>
        {/snippet}
      </ListItem>
      <ListItem variant="action">
        <Body>MasterCard •••• 4494</Body>
        {#snippet trailingComponent()}
          <Badge variant="promo">Promo</Badge>
        {/snippet}
      </ListItem>
    </Stack>
  {/snippet}
</Story>

<Story name="Interactive">
  {#snippet template()}
    <Stack vertical>
      <ListItem variant="action" onclick={() => console.log('clicked')}>
        <Body>MasterCard •••• 4494</Body>
      </ListItem>
      <ListItem variant="navigation" href="https://sumup.com" target="_blank">
        <Body>MasterCard •••• 4494</Body>
      </ListItem>
    </Stack>
  {/snippet}
</Story>

<Story name="Selected">
  {#snippet template()}
    <ListItem variant="action" onclick={() => console.log('clicked')} selected>
      <Body>MasterCard •••• 4494</Body>
    </ListItem>
  {/snippet}
</Story>

<Story name="Disabled">
  {#snippet template()}
    <ListItem variant="action" disabled>
      <Body>MasterCard •••• 4494</Body>
    </ListItem>
  {/snippet}
</Story>
