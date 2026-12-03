import { act, fireEvent, render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { calculateNextStep, calculatePreviousStep } from './Step.svelte';
import StepExample from './StepExample.test.svelte';

const getState = () => JSON.parse(screen.getByTestId('state').textContent ?? '{}');
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('calculateNextStep', () => {
  test('should return next step based on the first step by default', () => {
    expect(calculateNextStep()).toBe(1);
    expect(calculateNextStep({ firstStep: 2 })).toBe(3);
  });

  test('should support custom step interval', () => {
    expect(calculateNextStep({ step: 1, stepInterval: 3 })).toBe(4);
  });

  test('should increment step when total steps are not specified', () => {
    expect(calculateNextStep({ step: 1 })).toBe(2);
    expect(calculateNextStep({ step: 2 })).toBe(3);
  });

  test('should return first step in the end when total steps and cycle are specified', () => {
    const options = { firstStep: 0, totalSteps: 2, cycle: true };

    expect(calculateNextStep({ step: 0, ...options })).toBe(1);
    expect(calculateNextStep({ step: 1, ...options })).toBe(0);
  });

  test('should return last step in the end when total steps without cycle are specified', () => {
    const options = { firstStep: 0, totalSteps: 2, cycle: false };

    expect(calculateNextStep({ step: 0, ...options })).toBe(1);
    expect(calculateNextStep({ step: 1, ...options })).toBe(1);
  });
});

describe('calculatePreviousStep', () => {
  test('should return first step by default', () => {
    expect(calculatePreviousStep()).toBe(0);
    expect(calculatePreviousStep({ firstStep: 2 })).toBe(2);
  });

  test('should support custom step interval', () => {
    expect(calculatePreviousStep({ step: 2, stepInterval: 2 })).toBe(0);
  });

  test('should decrement step when total steps are not specified', () => {
    expect(calculatePreviousStep({ step: 3 })).toBe(2);
    expect(calculatePreviousStep({ step: 2 })).toBe(1);
  });

  test('should return to last step when total steps and cycle are specified', () => {
    const options = { firstStep: 0, totalSteps: 2, cycle: true };

    expect(calculatePreviousStep({ step: 1, ...options })).toBe(0);
    expect(calculatePreviousStep({ step: 0, ...options })).toBe(1);
  });

  test('should stop at the first step without cycle', () => {
    const options = { firstStep: 0, totalSteps: 2, cycle: false };

    expect(calculatePreviousStep({ step: 1, ...options })).toBe(0);
    expect(calculatePreviousStep({ step: 0, ...options })).toBe(0);
  });
});

describe('prop getters', () => {
  test('should add the actions to the click handler', async () => {
    render(StepExample, { stepDuration: 3000 });

    await click('Next');
    expect(getState().step).toBe(1);
    await click('Previous');
    expect(getState().step).toBe(0);
    await click('Play');
    expect(getState().paused).toBe(false);
    await click('Pause');
    expect(getState().paused).toBe(true);
  });

  test('should pass custom props through', async () => {
    const oncopy = vi.fn();
    render(StepExample, { oncopy });

    await fireEvent.copy(screen.getByRole('button', { name: 'Play' }));
    expect(oncopy).toHaveBeenCalledTimes(1);
  });
});

describe('state', () => {
  test('should start from the defaults', () => {
    render(StepExample, { totalSteps: 2, cycle: true });

    expect(getState()).toEqual({
      step: 0,
      previousStep: 1,
      paused: true,
      stepDuration: 0,
      animationDuration: 0
    });
  });

  test('should update paused state when paused and played', async () => {
    render(StepExample, { autoPlay: true, stepDuration: 3000 });

    expect(getState().paused).toBe(false);
    await click('Pause');
    expect(getState().paused).toBe(true);
    await click('Play');
    await click('Play');
    expect(getState().paused).toBe(false);
  });

  test('should not play without a step duration', async () => {
    render(StepExample);

    await click('Play');
    expect(getState().paused).toBe(true);
  });

  test('should move by the step interval', async () => {
    render(StepExample, { initialStep: 1, stepInterval: 3 });

    expect(getState()).toMatchObject({ step: 1, previousStep: 0 });
    await click('Next');
    expect(getState()).toMatchObject({ step: 4, previousStep: 1 });
    await click('Previous');
    expect(getState()).toMatchObject({ step: 1, previousStep: 4 });
  });

  test('should restart if cycle and totalSteps are specified', async () => {
    render(StepExample, { totalSteps: 2, cycle: true });

    await click('Next');
    expect(getState()).toMatchObject({ step: 1, previousStep: 0 });
    await click('Next');
    expect(getState()).toMatchObject({ step: 0, previousStep: 1 });
  });
});

describe('timing', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  test('should change steps based on step and animation duration', async () => {
    render(StepExample, {
      initialStep: 1,
      autoPlay: true,
      stepDuration: 100,
      animationDuration: 100
    });

    expect(getState()).toMatchObject({ step: 1, previousStep: 0, paused: false });

    await act(() => vi.advanceTimersByTime(150));
    expect(getState().step).toBe(1);
    await act(() => vi.advanceTimersByTime(50));
    expect(getState()).toMatchObject({ step: 2, previousStep: 1, paused: false });

    await click('Pause');
    await act(() => vi.advanceTimersByTime(1000));
    expect(getState()).toMatchObject({ step: 2, previousStep: 1, paused: true });
  });

  test('should accept functions for step and animation duration', async () => {
    const stepDuration = vi.fn(() => 100);
    render(StepExample, {
      autoPlay: true,
      stepDuration,
      animationDuration: () => 50
    });

    expect(getState()).toMatchObject({ stepDuration: 100, animationDuration: 50 });
    await act(() => vi.advanceTimersByTime(150));
    expect(getState().step).toBe(1);
    expect(stepDuration).toHaveBeenCalledWith(1);
  });

  test('should stop at the last step without cycle', async () => {
    render(StepExample, { totalSteps: 2, autoPlay: true, stepDuration: 100 });

    await act(() => vi.advanceTimersByTime(1000));
    expect(getState()).toMatchObject({ step: 1, paused: false });
  });

  test('should keep playing with cycle', async () => {
    render(StepExample, { totalSteps: 2, cycle: true, autoPlay: true, stepDuration: 100 });

    await act(() => vi.advanceTimersByTime(100));
    expect(getState().step).toBe(1);
    await act(() => vi.advanceTimersByTime(100));
    expect(getState().step).toBe(0);
  });

  test('should stop the timers when unmounted', async () => {
    const onnext = vi.fn();
    const { unmount } = render(StepExample, { autoPlay: true, stepDuration: 100, onnext });

    unmount();
    await vi.advanceTimersByTimeAsync(1000);
    expect(onnext).not.toHaveBeenCalled();
  });
});

test('should call the action handlers', async () => {
  const onplay = vi.fn();
  const onpause = vi.fn();
  const onnext = vi.fn();
  const onprevious = vi.fn();
  render(StepExample, { onplay, onpause, onnext, onprevious });

  await click('Play');
  await click('Pause');
  await click('Next');
  await click('Previous');

  expect(onplay).toHaveBeenCalledTimes(1);
  expect(onpause).toHaveBeenCalledTimes(1);
  expect(onnext).toHaveBeenCalledTimes(1);
  expect(onnext.mock.calls[0][0].state.step).toBe(1);
  expect(onprevious).toHaveBeenCalledTimes(1);
});
