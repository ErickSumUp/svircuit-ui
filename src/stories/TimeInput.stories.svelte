<script lang="ts" module>
  import TimeInput from '$lib/components/TimeInput.svelte';
  import { defineMeta } from '@storybook/addon-svelte-csf';
  import type { ComponentProps } from 'svelte';

  const { Story } = defineMeta({
    title: 'Forms/TimeInput',
    component: TimeInput,
    parameters: {
      layout: 'padded'
    },
    argTypes: {
      disabled: { control: 'boolean' },
      required: { control: 'boolean' },
      size: { control: 'select', options: ['s', 'm'] }
    }
  });

  type Args = ComponentProps<typeof TimeInput>;

  const baseArgs = {
    label: 'Time of event',
    locale: 'en-US'
  };
</script>

<script lang="ts">
  import Stack from '$lib/components/Stack.svelte';

  let value = $state('');
</script>

<Story name="Base" args={baseArgs}>
  {#snippet template(args: Args)}
    <TimeInput {...args} bind:value />
  {/snippet}
</Story>

<Story name="Validations" args={baseArgs}>
  {#snippet template(args: Args)}
    <Stack vertical>
      <Stack>
        <TimeInput {...args} validationHint="Please enter a time" required invalid />
        <TimeInput {...args} value="03:28" validationHint="That's a bit early" hasWarning />
        <TimeInput
          {...args}
          value="21:40"
          validationHint="Please choose a time within our opening hours"
          showValid
        />
      </Stack>
      <Stack>
        <TimeInput
          {...args}
          min="12:00"
          max="18:00"
          validationHint="Enter a time in the afternoon"
        />
        <TimeInput
          {...args}
          min="09:45"
          max="10:00"
          step={1}
          validationHint="Enter a time with seconds"
        />
      </Stack>
    </Stack>
  {/snippet}
</Story>

<Story name="Optional" args={{ ...baseArgs, optionalLabel: 'optional', value: '20:28' }}>
  {#snippet template(args: Args)}
    <TimeInput {...args} />
  {/snippet}
</Story>

<Story
  name="Readonly"
  args={{ ...baseArgs, label: 'Appointment date', value: '08:28', readonly: true }}
>
  {#snippet template(args: Args)}
    <TimeInput {...args} />
  {/snippet}
</Story>

<Story name="Disabled" args={{ ...baseArgs, value: '08:28', disabled: true }}>
  {#snippet template(args: Args)}
    <TimeInput {...args} />
  {/snippet}
</Story>

<Story name="Locales" args={baseArgs}>
  {#snippet template(args: Args)}
    <Stack>
      <TimeInput {...args} locale="de-DE" label="Veranstaltungszeit" />
      <TimeInput {...args} locale="es-CL" label="Hora del evento" />
      <TimeInput {...args} locale="pt-BR" label="Horário do evento" />
    </Stack>
  {/snippet}
</Story>

<Story name="Sizes" args={baseArgs}>
  {#snippet template(args: Args)}
    <Stack>
      <TimeInput {...args} size="s" />
      <TimeInput {...args} size="m" />
    </Stack>
  {/snippet}
</Story>
