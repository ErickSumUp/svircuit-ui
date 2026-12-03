import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';

import TimeInput from './TimeInput.svelte';

const baseProps = { label: 'Time of event' };

const getInput = () => screen.getByLabelText(/time of event/i);

test('should match story case', async () => {
  const { container } = render(TimeInput, {
    ...baseProps,
    id: 'time-of-event',
    value: '13:15',
    validationHint: 'During opening hours'
  });

  expect(container).toMatchSnapshot();
});

test('should render a time input named by its label', async () => {
  render(TimeInput, baseProps);

  const input = getInput();
  expect(input).toHaveAttribute('type', 'time');
  expect(input.id).toBeTruthy();
});

test('should merge a custom class name with the default ones', async () => {
  const { container } = render(TimeInput, { ...baseProps, class: 'foo' });

  expect(container.firstElementChild).toHaveClass('field', 'm', 'foo');
});

test('should apply the size', async () => {
  const { container } = render(TimeInput, { ...baseProps, size: 's' });

  expect(container.firstElementChild).toHaveClass('s');
});

test('should pass the step through', async () => {
  const { rerender } = render(TimeInput, baseProps);

  expect(getInput()).not.toHaveAttribute('step');

  await rerender({ ...baseProps, step: 1 });
  expect(getInput()).toHaveAttribute('step', '1');
});

test('should set the language from the locale', async () => {
  const { rerender } = render(TimeInput, baseProps);

  expect(getInput()).not.toHaveAttribute('lang');

  await rerender({ ...baseProps, locale: 'de-DE' });
  expect(getInput()).toHaveAttribute('lang', 'de-DE');

  await rerender({ ...baseProps, locale: ['pt-BR', 'en-US'] });
  expect(getInput()).toHaveAttribute('lang', 'pt-BR');
});

test('should show the optional label when not required', async () => {
  const { rerender } = render(TimeInput, { ...baseProps, optionalLabel: 'optional' });

  expect(screen.getByLabelText('Time of event (optional)')).toBeInTheDocument();

  await rerender({ ...baseProps, optionalLabel: 'optional', required: true });
  expect(screen.getByLabelText('Time of event')).toBeRequired();
});

test('should hide the label visually', async () => {
  render(TimeInput, { ...baseProps, hideLabel: true });

  expect(screen.getByText('Time of event')).toHaveClass('hide-visually');
});

describe('semantics', () => {
  test('should optionally have an accessible description', async () => {
    render(TimeInput, { ...baseProps, validationHint: 'Description' });

    expect(getInput()).toHaveAccessibleDescription('Description');
  });

  test('should accept a custom description in addition to a validationHint', async () => {
    const description = document.createElement('span');
    description.id = 'custom-description';
    description.textContent = 'Custom description';
    document.body.append(description);

    render(TimeInput, {
      ...baseProps,
      validationHint: 'Description',
      'aria-describedby': 'custom-description'
    });

    expect(getInput()).toHaveAccessibleDescription('Custom description Description');
    description.remove();
  });

  test('should render as disabled', async () => {
    render(TimeInput, { ...baseProps, disabled: true });

    expect(getInput()).toBeDisabled();
  });

  test('should render as read-only', async () => {
    render(TimeInput, { ...baseProps, readonly: true });

    expect(getInput()).toHaveAttribute('readonly');
  });

  test('should render as invalid', async () => {
    render(TimeInput, { ...baseProps, invalid: true });

    expect(getInput()).toBeInvalid();
  });

  test('should render as required', async () => {
    render(TimeInput, { ...baseProps, required: true });

    expect(getInput()).toBeRequired();
  });

  test('should have relevant minimum and maximum input values', async () => {
    render(TimeInput, { ...baseProps, min: '09:00', max: '18:00' });

    expect(getInput()).toHaveAttribute('min', '09:00');
    expect(getInput()).toHaveAttribute('max', '18:00');
  });
});

describe('state', () => {
  test('should display an initial value', async () => {
    render(TimeInput, { ...baseProps, value: '13:15' });

    expect(getInput()).toHaveValue('13:15');
  });

  test('should ignore an invalid value', async () => {
    render(TimeInput, { ...baseProps, value: '48:00' });

    expect(getInput()).toHaveValue('');
  });

  test('should update the displayed value', async () => {
    const { rerender } = render(TimeInput, { ...baseProps, value: '09:00' });

    await rerender({ ...baseProps, value: '10:15' });

    expect(getInput()).toHaveValue('10:15');
  });
});

describe('user interactions', () => {
  test('should allow users to type a time', async () => {
    const onchange = vi.fn();
    render(TimeInput, { ...baseProps, onchange });

    await userEvent.type(getInput(), '9:00');

    expect(onchange).toHaveBeenCalled();
    expect(getInput()).toHaveValue('09:00');
  });
});

describe('status messages', () => {
  test('should render an empty live region on mount', async () => {
    render(TimeInput, baseProps);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  test('should render status messages in a live region', async () => {
    render(TimeInput, { ...baseProps, invalid: true, validationHint: 'This field is required' });

    expect(screen.getByRole('status')).toHaveTextContent('This field is required');
  });

  test('should not render descriptions in a live region', async () => {
    render(TimeInput, { ...baseProps, validationHint: 'This field is required' });

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  test('should not show validity styles when disabled', async () => {
    render(TimeInput, {
      ...baseProps,
      disabled: true,
      hasWarning: true,
      validationHint: 'That is a bit early'
    });

    expect(getInput()).not.toHaveClass('warning');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
