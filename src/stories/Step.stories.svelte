<script lang="ts" module>
  import Step from '$lib/components/Step.svelte';
  import { defineMeta } from '@storybook/addon-svelte-csf';
  import type { ComponentProps } from 'svelte';
  import coffeeTransaction from './assets/sumup-coffee-transaction.jpg';
  import productCatalog from './assets/sumup-product-catalog.jpg';
  import tabletInsights from './assets/sumup-tablet-insights.jpg';
  import soloCradle from './assets/sumup-solo-cradle.jpg';
  import soloPrinter from './assets/sumup-solo-printer.jpg';

  const { Story } = defineMeta({
    title: 'Components/Step',
    component: Step,
    parameters: {
      layout: 'centered'
    },
    argTypes: {
      children: { control: false }
    }
  });

  type Args = Omit<ComponentProps<typeof Step>, 'children'>;

  const images = [
    {
      src: coffeeTransaction,
      alt: 'Next to a cup of coffee lays a phone showing a card transaction in the SumUp app'
    },
    {
      src: productCatalog,
      alt: 'A person holds a tablet showing a grid of products in the SumUp POS app. In the background, cakes and pastries sit on a table'
    },
    {
      src: tabletInsights,
      alt: 'A tablet shows sales insights in the SumUp POS app. On the table next to it are a SumUp Solo card reader with printer and two bowls with fruits'
    },
    {
      src: soloCradle,
      alt: 'A SumUp Solo card reader sits in its charging cradle next to a tray of red, green and dark-brown mini tarts'
    },
    {
      src: soloPrinter,
      alt: 'A person taps their phone onto a SumUp Solo card reader, perhaps to pay for the assortment of food around it on the table'
    }
  ];

  const SWIPE_ANIMATION_DURATION = 200;

  type Swipe = {
    dir: 'Left' | 'Right' | 'Up' | 'Down';
    deltaX: number;
    deltaY: number;
    velocity: number;
  };

  function calculateRotationAngle(direction: Swipe['dir'], velocity: number) {
    return Math.min(30, Math.max(-30, -1 * (direction === 'Left' ? -1 : 1) * velocity * 100));
  }
</script>

<script lang="ts">
  import Button from '$lib/components/Button.svelte';
  import ButtonGroup from '$lib/stories/ButtonGroup.svelte';
  import Headline from '$lib/components/Headline.svelte';
  import Image from '$lib/components/Image.svelte';
  import Input from '$lib/components/Input.svelte';
  import ProgressBar from '$lib/components/ProgressBar.svelte';
  import Select from '$lib/components/Select.svelte';

  let swipe = $state<Swipe | null>(null);
  let swipeStart: { x: number; y: number; time: number } | undefined;

  function startSwipe(event: PointerEvent) {
    swipeStart = { x: event.clientX, y: event.clientY, time: event.timeStamp };
  }

  function endSwipe(event: PointerEvent, next: () => void, previous: () => void) {
    if (!swipeStart) return;

    const deltaX = event.clientX - swipeStart.x;
    const deltaY = event.clientY - swipeStart.y;
    const time = event.timeStamp - swipeStart.time || 1;
    swipeStart = undefined;

    if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < 10) return;

    const dir =
      Math.abs(deltaX) > Math.abs(deltaY)
        ? deltaX > 0
          ? 'Right'
          : 'Left'
        : deltaY > 0
          ? 'Down'
          : 'Up';
    swipe = { dir, deltaX, deltaY, velocity: Math.hypot(deltaX, deltaY) / time };

    if (dir === 'Left') previous();
    if (dir === 'Right') next();

    setTimeout(() => (swipe = null), SWIPE_ANIMATION_DURATION);
  }
</script>

<Story
  name="Slider"
  args={{ totalSteps: images.length, cycle: true, stepDuration: 2000, animationDuration: 300 }}
>
  {#snippet template(args: Args)}
    <Step {...args}>
      {#snippet children({
        state,
        getNextControlProps,
        getPreviousControlProps,
        getPauseControlProps,
        getPlayControlProps
      })}
        <div
          class="slider"
          style:--slide-width="400px"
          style:--slide-step={state.step}
          style:--slide-animation-duration="{state.animationDuration}ms"
        >
          <div class="slider-inner">
            {#each images as image (image.src)}
              <Image src={image.src} alt={image.alt} class="slider-image" />
            {/each}
          </div>
          <div class="controls">
            <Button {...getPreviousControlProps()}>&larr; Prev</Button>
            <Button
              variant="primary"
              {...state.paused ? getPlayControlProps() : getPauseControlProps()}
            >
              {state.paused ? 'Play' : 'Pause'}
            </Button>
            <Button {...getNextControlProps()}>Next &rarr;</Button>
          </div>
        </div>
      {/snippet}
    </Step>
  {/snippet}
</Story>

<Story name="Swiper" args={{ totalSteps: images.length, cycle: true }}>
  {#snippet template(args: Args)}
    <Step {...args}>
      {#snippet children({ state, actions, getPreviousControlProps, getNextControlProps })}
        <div
          class="swiper"
          style:--slide-animation-duration="{SWIPE_ANIMATION_DURATION}ms"
          style:--slide-translate-x="{swipe ? swipe.deltaX * -1 : 0}px"
          style:--slide-translate-y="{swipe ? swipe.deltaY * -1 : 0}px"
          style:--slide-rotation="{swipe
            ? calculateRotationAngle(swipe.dir, swipe.velocity)
            : 0}deg"
        >
          <div
            class="swipeable"
            role="presentation"
            onpointerdown={startSwipe}
            onpointerup={(event) => endSwipe(event, actions.next, actions.previous)}
            ondragstart={(event) => event.preventDefault()}
          >
            <Image
              src={images[state.step].src}
              alt={images[state.step].alt}
              class={['swiper-image', swipe && 'swipe']}
            />
          </div>
          <div class="controls swiper-controls">
            <Button
              variant={swipe?.dir === 'Left' ? 'primary' : 'secondary'}
              {...getPreviousControlProps()}
            >
              No
            </Button>
            <Button
              variant={swipe?.dir === 'Right' ? 'primary' : 'secondary'}
              {...getNextControlProps()}
            >
              Yes
            </Button>
          </div>
        </div>
      {/snippet}
    </Step>
  {/snippet}
</Story>

<Story
  name="Form"
  args={{ totalSteps: 3 }}
  parameters={{ layout: 'padded', controls: { disable: true } }}
>
  {#snippet template(args: Args)}
    <Step {...args}>
      {#snippet children({ state, actions })}
        {@const stepNumber = state.step + 1}
        <div class="form">
          <div class="spacing">
            <Headline as="h2" size="m">Step {stepNumber} of {args.totalSteps}</Headline>
          </div>
          <div class="spacing">
            <ProgressBar
              value={stepNumber}
              max={args.totalSteps}
              size="m"
              label="Step {stepNumber} of {args.totalSteps}"
              hideLabel
            />
          </div>
          {#if state.step === 0}
            <section>
              <Input label="First Name" placeholder="John" class="spacing" />
              <Input label="Second Name" placeholder="Doe" class="spacing" />
              <Button variant="primary" onclick={actions.next}>Next</Button>
            </section>
          {:else if state.step === 1}
            <section>
              <Input label="Street" placeholder="Madison Ave 5" class="spacing" />
              <Select
                label="State"
                class="spacing"
                options={[
                  { label: 'CA', value: 'CA' },
                  { label: 'TX', value: 'TX' },
                  { label: 'NY', value: 'NY' }
                ]}
              />
              <Input label="Postal Code" placeholder="10179" class="spacing" />
              <ButtonGroup align="left">
                <Button variant="primary" onclick={actions.next}>Submit</Button>
                <Button variant="secondary" onclick={actions.previous}>Back</Button>
              </ButtonGroup>
            </section>
          {:else}
            <section>
              <Headline as="h3">Thanks!</Headline>
            </section>
          {/if}
        </div>
      {/snippet}
    </Step>
  {/snippet}
</Story>

<style>
  .slider {
    width: var(--slide-width);
    margin: 0 auto;
    overflow: hidden;
  }

  .slider-inner {
    display: flex;
    width: 100%;
    transform: translate3d(calc(-1 * var(--slide-step) * var(--slide-width)), 0, 0);
    transition: all var(--slide-animation-duration) ease-in-out;
  }

  .slider :global(.slider-image) {
    box-sizing: border-box;
    flex: 0 0 var(--slide-width);
    width: 100%;
    height: 100%;
    padding: var(--cui-spacings-giga);
    transition: all var(--slide-animation-duration) ease-in-out;
  }

  .controls {
    display: flex;
    justify-content: center;
  }

  .slider .controls :global(button) {
    margin: var(--cui-spacings-byte);
  }

  .swiper {
    width: 400px;
    margin: 0 auto;
    overflow: hidden;
  }

  .swipeable {
    touch-action: pan-y;
  }

  .swiper :global(.swiper-image) {
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding: var(--cui-spacings-giga);
    transition: transform var(--slide-animation-duration) ease;
  }

  .swiper :global(.swipe) {
    transform: translate3d(var(--slide-translate-x), var(--slide-translate-y), 0)
      rotate(var(--slide-rotation));
  }

  .swiper-controls {
    gap: var(--cui-spacings-mega);
  }

  .form {
    width: 90%;
    max-width: 300px;
    margin: 0 auto;
  }

  .spacing,
  .form :global(.spacing) {
    margin-bottom: var(--cui-spacings-mega);
  }
</style>
