<script lang="ts" module>
  export type StepDuration = number | ((step?: number) => number);

  export interface StepState {
    step: number;
    previousStep: number;
    paused: boolean;
    stepDuration: number;
    animationDuration: number;
  }

  export interface StepActions {
    play: () => void;
    pause: () => void;
    next: () => void;
    previous: () => void;
  }

  type ControlProps = { onclick?: (event: MouseEvent) => void; [key: string]: unknown };
  type PropGetter = <Props extends ControlProps = ControlProps>(
    props?: Props
  ) => Props & { onclick: (event: MouseEvent) => void };

  export interface StepStateAndHelpers {
    state: StepState;
    actions: StepActions;
    getPlayControlProps: PropGetter;
    getPauseControlProps: PropGetter;
    getNextControlProps: PropGetter;
    getPreviousControlProps: PropGetter;
  }

  type StepData = {
    step?: number;
    firstStep?: number;
    stepInterval?: number;
    totalSteps?: number;
    cycle?: boolean;
  };

  export function calculateNextStep(data: StepData = {}): number {
    const { step, stepInterval = 1, firstStep = 0, totalSteps, cycle } = data;
    const nextStep = (step || firstStep) + stepInterval;

    if (totalSteps) {
      const lastStep = totalSteps - 1;
      const isOutOfRange = nextStep > lastStep;

      if (cycle && isOutOfRange) {
        return firstStep;
      }

      if (isOutOfRange) {
        return lastStep;
      }
    }

    return nextStep;
  }

  export function calculatePreviousStep(data: StepData = {}): number {
    const { step, stepInterval = 1, firstStep = 0, totalSteps, cycle } = data;
    const previousStep = (step || firstStep) - stepInterval;
    const isOutOfRange = previousStep < firstStep;

    if (totalSteps && cycle && isOutOfRange) {
      return totalSteps - 1;
    }

    if (isOutOfRange) {
      return firstStep;
    }

    return previousStep;
  }

  function withAction(action: () => void): PropGetter {
    return (props = {} as never) => ({
      ...props,
      onclick: (event: MouseEvent) => {
        props.onclick?.(event);
        action();
      }
    });
  }
</script>

<script lang="ts">
  import { onMount, untrack, type Snippet } from 'svelte';

  interface Props {
    /**
     * The total number of steps. Default: `0`.
     */
    totalSteps?: number;
    /**
     * The initial step. Default: `0`.
     */
    initialStep?: number;
    /**
     * Restart after the last step. Requires `totalSteps`. Default: `false`.
     */
    cycle?: boolean;
    /**
     * Start playing immediately. Requires `stepDuration`. Default: `false`.
     */
    autoPlay?: boolean;
    /**
     * The number of steps to move when navigating. Default: `1`.
     */
    stepInterval?: number;
    /**
     * How long each step stays visible while playing, in milliseconds.
     * Required for play and pause. A function receives the current step.
     * Default: `0`.
     */
    stepDuration?: StepDuration;
    /**
     * How long the animation between steps takes, in milliseconds. The step
     * changes once it has elapsed. A function receives the current step.
     * Default: `0`.
     */
    animationDuration?: StepDuration;
    /**
     * Called when the play action is triggered.
     */
    onplay?: (stateAndHelpers: StepStateAndHelpers) => void;
    /**
     * Called when the pause action is triggered.
     */
    onpause?: (stateAndHelpers: StepStateAndHelpers) => void;
    /**
     * Called when the step moved forward.
     */
    onnext?: (stateAndHelpers: StepStateAndHelpers) => void;
    /**
     * Called when the step moved back.
     */
    onprevious?: (stateAndHelpers: StepStateAndHelpers) => void;
    /**
     * Rendered with the current state, the actions and prop getters for
     * control elements.
     */
    children: Snippet<[StepStateAndHelpers]>;
  }

  let {
    totalSteps = 0,
    initialStep = 0,
    cycle = false,
    autoPlay = false,
    stepInterval = 1,
    stepDuration = 0,
    animationDuration = 0,
    onplay,
    onpause,
    onnext,
    onprevious,
    children
  }: Props = $props();

  let step = $state(untrack(() => initialStep));
  let previousStep = $state(
    untrack(() => calculatePreviousStep({ step: initialStep, totalSteps, stepInterval, cycle }))
  );
  let paused = $state(untrack(() => !autoPlay));

  let playTimer: ReturnType<typeof setTimeout> | undefined;
  let animationTimer: ReturnType<typeof setTimeout> | undefined;

  const getDuration = (duration: StepDuration) =>
    typeof duration === 'function' ? duration(step) : duration;

  function startPlaying() {
    const duration = getDuration(stepDuration);
    const isLastStep = step === totalSteps - 1;

    if (!playTimer && duration && !paused && (cycle || !isLastStep)) {
      playTimer = setTimeout(() => {
        playTimer = undefined;
        next();
      }, duration);
    }
  }

  function stopPlaying() {
    clearTimeout(playTimer);
    playTimer = undefined;
  }

  function updateStep(newStep: number, callback?: (helpers: StepStateAndHelpers) => void) {
    const update = () => {
      clearTimeout(animationTimer);
      animationTimer = undefined;
      stopPlaying();
      previousStep = step;
      step = newStep;
      startPlaying();
      callback?.(snapshot());
    };
    const duration = getDuration(animationDuration);

    if (duration) {
      animationTimer = setTimeout(update, duration);
    } else {
      update();
    }
  }

  function updatePaused(newPaused: boolean) {
    if (!getDuration(stepDuration)) {
      return;
    }

    paused = newPaused;

    if (paused) {
      stopPlaying();
    } else {
      startPlaying();
    }
  }

  function next() {
    updateStep(calculateNextStep({ step, stepInterval, totalSteps, cycle }), onnext);
  }

  function previous() {
    updateStep(calculatePreviousStep({ step, stepInterval, totalSteps, cycle }), onprevious);
  }

  function play() {
    updatePaused(false);
    onplay?.(snapshot());
  }

  function pause() {
    updatePaused(true);
    onpause?.(snapshot());
  }

  const actions: StepActions = { play, pause, next, previous };

  const helpers: StepStateAndHelpers = {
    get state() {
      return {
        step,
        previousStep,
        paused,
        stepDuration: getDuration(stepDuration),
        animationDuration: getDuration(animationDuration)
      };
    },
    actions,
    getPlayControlProps: withAction(play),
    getPauseControlProps: withAction(pause),
    getNextControlProps: withAction(next),
    getPreviousControlProps: withAction(previous)
  };

  const snapshot = (): StepStateAndHelpers => ({ ...helpers, state: helpers.state });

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
  Renderless step logic for carousels, sliders and multi-step flows. Renders
  `children` with the state, the actions and prop getters for controls.
-->
{@render children(helpers)}
