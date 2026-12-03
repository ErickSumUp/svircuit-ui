<script lang="ts" module>
  export interface CarouselSlide {
    image: { src: string; alt: string };
  }

  export interface CarouselState {
    step: number;
    previousStep: number;
    paused: boolean;
    stepDuration: number;
    animationDuration: number;
  }

  export interface CarouselActions {
    play: () => void;
    pause: () => void;
    next: () => void;
    previous: () => void;
  }

  type SlideDirection = 'forward' | 'back';

  export function getStackOrder(
    slideIndex: number,
    step: number,
    previousStep?: number,
    slideDirection?: SlideDirection
  ) {
    const isActive = step === slideIndex;
    const wasActive = previousStep === slideIndex;

    if (
      (slideDirection === 'forward' && isActive) ||
      (slideDirection === 'back' && wasActive)
    ) {
      return 2;
    }

    if (
      (slideDirection === 'forward' && wasActive) ||
      (slideDirection === 'back' && isActive)
    ) {
      return 1;
    }

    return slideIndex ? -slideIndex : 0;
  }

  export function shouldAnimate(
    slideIndex: number,
    step: number,
    previousStep?: number,
    slideDirection?: SlideDirection
  ) {
    if (slideDirection === 'forward') {
      return step === slideIndex;
    }

    if (slideDirection === 'back') {
      return previousStep === slideIndex;
    }

    return false;
  }
</script>

<script lang="ts">
  import { onMount, untrack, type Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
    /**
     * The slides to render.
     */
    slides: CarouselSlide[];
    /**
     * How long the animation between slides takes, in milliseconds.
     * Default: `640`.
     */
    animationDuration?: number;
    /**
     * How long each slide stays visible while playing, in milliseconds.
     * Default: `5000`.
     */
    slideDuration?: number;
    /**
     * The width to height ratio of the slide images. Default: `1.8`.
     */
    aspectRatio?: number;
    /**
     * Start again after the last slide. Default: `true`.
     */
    cycle?: boolean;
    /**
     * Start playing immediately. Default: `true`.
     */
    autoPlay?: boolean;
    /**
     * Remove the controls bar below the slides. Default: `false`.
     */
    hideControls?: boolean;
    /**
     * Returns the id of the element that labels a slide image.
     */
    getAriaLabelledBy?: (slide: CarouselSlide, index: number) => string;
    /**
     * Label for the play action. Default: `'Play'`.
     */
    playButtonLabel?: string;
    /**
     * Label for the pause action. Default: `'Pause'`.
     */
    pauseButtonLabel?: string;
    /**
     * Label for the previous action. Default: `'Previous'`.
     */
    prevButtonLabel?: string;
    /**
     * Label for the next action. Default: `'Next'`.
     */
    nextButtonLabel?: string;
    /**
     * Additional content inside the carousel. Receives the state and the
     * actions.
     */
    children?: Snippet<[{ state: CarouselState; actions: CarouselActions }]>;
  }

  let {
    slides,
    slideDuration = 5000,
    animationDuration = 640,
    aspectRatio = 1.8,
    cycle = true,
    autoPlay = true,
    hideControls = false,
    getAriaLabelledBy,
    playButtonLabel = 'Play',
    pauseButtonLabel = 'Pause',
    prevButtonLabel = 'Previous',
    nextButtonLabel = 'Next',
    children,
    class: className,
    ...rest
  }: Props = $props();

  const totalSteps = $derived(slides.length);

  let step = $state(0);
  let previousStep = $state(untrack(() => (cycle ? Math.max(slides.length - 1, 0) : 0)));
  let paused = $state(untrack(() => !autoPlay));
  let slideDirection = $state<SlideDirection>();

  let playTimer: ReturnType<typeof setTimeout> | undefined;
  let animationTimer: ReturnType<typeof setTimeout> | undefined;

  function startPlaying() {
    const isLastStep = step === totalSteps - 1;

    if (!playTimer && slideDuration && !paused && (cycle || !isLastStep)) {
      playTimer = setTimeout(() => {
        playTimer = undefined;
        next();
      }, slideDuration);
    }
  }

  function stopPlaying() {
    clearTimeout(playTimer);
    playTimer = undefined;
  }

  function updateStep(newStep: number, direction: SlideDirection) {
    const update = () => {
      clearTimeout(animationTimer);
      animationTimer = undefined;
      stopPlaying();
      previousStep = step;
      step = newStep;
      slideDirection = direction;
      startPlaying();
    };

    if (animationDuration) {
      animationTimer = setTimeout(update, animationDuration);
    } else {
      update();
    }
  }

  function next() {
    const lastStep = totalSteps - 1;
    const nextStep = step + 1;
    updateStep(nextStep > lastStep ? (cycle ? 0 : lastStep) : nextStep, 'forward');
  }

  function previous() {
    const previousIndex = step - 1;
    updateStep(previousIndex < 0 ? (cycle ? totalSteps - 1 : 0) : previousIndex, 'back');
  }

  function updatePaused(newPaused: boolean) {
    if (!slideDuration) {
      return;
    }

    paused = newPaused;

    if (paused) {
      stopPlaying();
    } else {
      startPlaying();
    }
  }

  const actions: CarouselActions = {
    play: () => updatePaused(false),
    pause: () => updatePaused(true),
    next,
    previous
  };

  const state: CarouselState = {
    get step() {
      return step;
    },
    get previousStep() {
      return previousStep;
    },
    get paused() {
      return paused;
    },
    get stepDuration() {
      return slideDuration;
    },
    get animationDuration() {
      return animationDuration;
    }
  };

  onMount(() => {
    startPlaying();

    return () => {
      stopPlaying();
      clearTimeout(animationTimer);
    };
  });
</script>

<!--
  @component
  A slideshow of images with play, pause, previous and next controls.
-->
{#if totalSteps}
  <div aria-label="gallery" {...rest} class={['container', className]}>
    <div class="slides">
      {#each slides as slide, index (slide.image.src)}
        {@const animating = shouldAnimate(index, step, previousStep, slideDirection)}
        <div
          class="slide"
          style:--slide-stack-order={getStackOrder(index, step, previousStep, slideDirection)}
          style:--slide-transform-x="{-index * 100}%"
          style:--slide-animation-duration="{animationDuration}ms"
        >
          <div
            class={[
              'inner',
              animating && slideDirection === 'forward' && 'animate-in',
              animating && slideDirection === 'back' && 'animate-out'
            ]}
          >
            <div class="content">
              <div class="aspect-ratio" style:--aspect-ratio={aspectRatio}>
                <img
                  src={slide.image.src}
                  alt={slide.image.alt}
                  aria-labelledby={getAriaLabelledBy?.(slide, index)}
                />
              </div>
            </div>
          </div>
        </div>
      {/each}
    </div>

    {#if !hideControls}
      <div class="controls">
        <p class="status">{step + 1} / {totalSteps}</p>

        <div class="progress" aria-hidden="true">
          {#key step}
            <span
              role="progressbar"
              class="progress-bar"
              style:--progress-duration="{Math.round(slideDuration + animationDuration)}ms"
              style:--progress-play-state={paused ? 'paused' : 'running'}
            ></span>
          {/key}
          <span class="hide-visually">{step + 1} / {totalSteps}</span>
        </div>

        <div class="buttons">
          <button
            type="button"
            class="button"
            title={paused ? playButtonLabel : pauseButtonLabel}
            onclick={paused ? actions.play : actions.pause}
          >
            <span class="button-content">
              <svg width="16" height="16" fill="none" viewBox="0 0 16 16" aria-hidden="true">
                {#if paused}
                  <path
                    fill="currentColor"
                    d="M3.08 13.028V2.972a.92.92 0 0 1 .292-.693.95.95 0 0 1 .935-.243q.134.037.255.11l7.919 5.028a.94.94 0 0 1 .328.364 1.02 1.02 0 0 1 0 .924.94.94 0 0 1-.328.364l-7.92 5.028a1 1 0 0 1-.51.146.95.95 0 0 1-.68-.28.92.92 0 0 1-.29-.692m1.943-1.773L10.125 8 5.023 4.745z"
                  />
                {:else}
                  <path
                    fill="currentColor"
                    d="M10.571 14a1.65 1.65 0 0 1-1.21-.504 1.65 1.65 0 0 1-.504-1.21V3.714q0-.707.504-1.21A1.65 1.65 0 0 1 10.57 2h1.715q.707 0 1.21.504.504.503.504 1.21v8.572q0 .707-.504 1.21a1.65 1.65 0 0 1-1.21.504zm-6.857 0a1.65 1.65 0 0 1-1.21-.504A1.65 1.65 0 0 1 2 12.286V3.714q0-.707.504-1.21A1.65 1.65 0 0 1 3.714 2H5.43q.707 0 1.21.504.504.503.504 1.21v8.572q0 .707-.504 1.21A1.65 1.65 0 0 1 5.43 14zm6.857-1.714h1.715V3.714H10.57zm-6.857 0H5.43V3.714H3.714z"
                  />
                {/if}
              </svg>
              <span class="hide-visually">{paused ? playButtonLabel : pauseButtonLabel}</span>
            </span>
          </button>
          <button type="button" class="button" title={prevButtonLabel} onclick={actions.previous}>
            <span class="button-content">
              <svg width="16" height="16" fill="none" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M9.528 3.528a.667.667 0 0 1 .944.944L6.943 8l3.529 3.528a.667.667 0 0 1-.944.944l-4-4a.667.667 0 0 1 0-.944z"
                />
              </svg>
              <span class="hide-visually">{prevButtonLabel}</span>
            </span>
          </button>
          <button type="button" class="button" title={nextButtonLabel} onclick={actions.next}>
            <span class="button-content">
              <svg width="16" height="16" fill="none" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M5.528 3.528c.26-.26.683-.26.944 0l4 4c.26.26.26.683 0 .944l-4 4a.667.667 0 0 1-.944-.944L9.057 8 5.528 4.472a.667.667 0 0 1 0-.944"
                />
              </svg>
              <span class="hide-visually">{nextButtonLabel}</span>
            </span>
          </button>
        </div>
      </div>
    {/if}

    {@render children?.({ state, actions })}
  </div>
{/if}

<style>
  .container {
    position: relative;
    width: 100%;
    height: auto;
  }

  /* Slides — circuit's Slides and Slide. The slide content is as wide as the
     slides, so it doesn't squash while the slide's width animates. */
  .slides {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    height: auto;
    overflow: hidden;
    container-type: inline-size;
  }

  .slide {
    position: relative;
    z-index: var(--slide-stack-order);
    flex: 0 0 100%;
    width: 100%;
    transform: translate3d(var(--slide-transform-x), 0, 0);
    backface-visibility: hidden;
  }

  .inner {
    overflow: hidden;
    will-change: width;
  }

  @keyframes slide-in {
    from {
      width: 0%;
    }

    to {
      width: 100%;
    }
  }

  @keyframes slide-out {
    from {
      width: 100%;
    }

    to {
      width: 0%;
    }
  }

  .animate-in,
  .animate-out {
    animation-duration: var(--slide-animation-duration);
    animation-timing-function: var(--cui-transitions-slow);
    animation-fill-mode: forwards;
  }

  .animate-in {
    animation-name: slide-in;
  }

  .animate-out {
    animation-name: slide-out;
  }

  @media (prefers-reduced-motion: reduce) {
    .animate-in,
    .animate-out {
      animation: none;
    }

    .animate-out {
      width: 0%;
    }
  }

  .content {
    width: 100cqi;
  }

  /* SlideImage — circuit's AspectRatio and Image */
  .aspect-ratio {
    position: relative;
    display: block;
    width: 100%;
    aspect-ratio: var(--aspect-ratio);
    overflow: hidden;
    background: var(--cui-bg-subtle);
  }

  .aspect-ratio img {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* Controls */
  .controls {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    margin-top: var(--cui-spacings-mega);
  }

  /* Status — circuit's Body, bold */
  .status {
    flex: none;
    margin: 0 var(--cui-spacings-exa) 0 0;
    font-size: var(--cui-body-m-font-size);
    font-weight: var(--cui-font-weight-bold);
    line-height: var(--cui-body-m-line-height);
    color: var(--cui-fg-normal);
  }

  /* ProgressBar — size s, timed and looping */
  .progress {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
  }

  .progress-bar {
    position: relative;
    width: 100%;
    height: var(--cui-spacings-bit);
    overflow: hidden;
    background-color: var(--cui-bg-highlight);
    border-radius: var(--cui-border-radius-pill);
  }

  @keyframes loop {
    0% {
      width: 0;
      transform: translateX(0%);
    }

    90% {
      width: 100%;
      transform: translateX(0%);
    }

    100% {
      width: 100%;
      transform: translateX(100%);
    }
  }

  .progress-bar::after {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    display: block;
    width: 1px;
    height: 100%;
    content: '';
    background-color: var(--cui-bg-strong);
    border-radius: var(--cui-border-radius-pill);
    animation-name: loop;
    animation-duration: var(--progress-duration);
    animation-play-state: var(--progress-play-state);
    animation-iteration-count: infinite;
    animation-fill-mode: forwards;
  }

  /* Buttons — circuit's IconButton, secondary and size s */
  .buttons {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: var(--cui-spacings-exa);
  }

  .button {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: calc(var(--cui-spacings-bit) - var(--cui-border-width-kilo));
    margin: 0 0 0 var(--cui-spacings-byte);
    font-size: var(--cui-body-s-font-size);
    font-weight: var(--cui-font-weight-semibold);
    line-height: var(--cui-body-s-line-height);
    color: var(--cui-fg-normal);
    cursor: pointer;
    background-color: var(--cui-bg-normal);
    border: var(--cui-border-width-kilo) solid var(--cui-border-normal);
    border-radius: var(--cui-border-radius-byte);
    transition:
      color var(--cui-transitions-default),
      background-color var(--cui-transitions-default),
      border-color var(--cui-transitions-default);
  }

  .button:first-of-type {
    margin-left: 0;
  }

  .button:hover {
    color: var(--cui-fg-normal-hovered);
    background-color: var(--cui-bg-subtle-hovered);
    border-color: var(--cui-border-normal-hovered);
  }

  .button:active {
    color: var(--cui-fg-normal-pressed);
    background-color: var(--cui-bg-subtle-pressed);
    border-color: var(--cui-border-normal-pressed);
  }

  .button:focus-visible {
    outline: 0;
    box-shadow:
      0 0 0 2px var(--cui-bg-normal),
      0 0 0 4px var(--cui-border-focus);
  }

  .button-content {
    display: flex;
    place-content: center;
    align-items: center;
    min-width: 24px;
    min-height: 24px;
  }

  .button:active .button-content {
    transform: translate(0, 1px);
  }

  @media (max-width: 479px) {
    .status {
      margin-right: var(--cui-spacings-kilo);
      font-size: var(--cui-body-s-font-size);
      line-height: var(--cui-body-s-line-height);
    }

    .buttons {
      margin-left: var(--cui-spacings-kilo);
    }
  }

  .hide-visually {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    white-space: nowrap;
    border: 0;
    clip-path: rect(0 0 0 0);
  }
</style>
