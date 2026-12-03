import { render, screen, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';

import ListItemExample from './ListItemExample.test.svelte';

const menu = {
  label: 'Actions',
  actions: [
    { label: 'View', onclick: vi.fn() },
    { type: 'divider' as const },
    { label: 'Delete', destructive: true, onclick: vi.fn() }
  ]
};

test('should render a div without click handler or link', () => {
  const { container } = render(ListItemExample);

  expect(container.firstElementChild?.tagName).toBe('DIV');
});

test('should render a button with a click handler', async () => {
  const onclick = vi.fn();
  render(ListItemExample, { onclick });

  await userEvent.click(screen.getByRole('button'));

  expect(onclick).toHaveBeenCalledTimes(1);
});

test('should render a link with an href', () => {
  render(ListItemExample, { href: 'https://sumup.com' });

  expect(screen.getByRole('link')).toHaveAttribute('href', 'https://sumup.com');
});

test('should render a chevron with the navigation variant', () => {
  const { container } = render(ListItemExample, { variant: 'navigation' });

  expect(container.querySelector('.trailing-detail svg')).toBeInTheDocument();
});

describe('menu variant', () => {
  test('should render a menu button labelled with the menu label', () => {
    render(ListItemExample, { variant: 'menu', menu });

    expect(screen.getByRole('button', { name: 'Actions' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
  });

  test('should list the actions, with dividers, in the menu', () => {
    render(ListItemExample, { variant: 'menu', menu });

    const trigger = screen.getByRole('button', { name: 'Actions' });
    const popover = document.getElementById(trigger.getAttribute('popovertarget') as string);
    const actions = within(popover as HTMLElement).getAllByRole('button', { hidden: true });

    expect(actions.map((action) => action.textContent?.trim())).toEqual(['View', 'Delete', '']);
    expect(popover?.querySelector('hr')).toBeInTheDocument();
  });

  test('should call the action and close the menu', async () => {
    render(ListItemExample, { variant: 'menu', menu });
    const trigger = screen.getByRole('button', { name: 'Actions' });
    const popover = document.getElementById(trigger.getAttribute('popovertarget') as string)!;
    popover.hidePopover = vi.fn();

    await userEvent.click(screen.getByRole('button', { name: 'View' }));

    expect((menu.actions[0] as { onclick: () => void }).onclick).toHaveBeenCalledTimes(1);
    expect(popover.hidePopover).toHaveBeenCalled();
  });

  test('should ignore href, onclick and selected', () => {
    const { container } = render(ListItemExample, {
      variant: 'menu',
      menu,
      href: 'https://sumup.com',
      onclick: vi.fn(),
      selected: true
    });

    const base = container.firstElementChild as HTMLElement;
    expect(base.tagName).toBe('DIV');
    expect(base).not.toHaveAttribute('href');
    expect(base).not.toHaveAttribute('aria-current');
  });

  test('should disable the menu button when the item is disabled', () => {
    render(ListItemExample, { variant: 'menu', menu, disabled: true });

    expect(screen.getByRole('button', { name: 'Actions' })).toBeDisabled();
  });

  test('should not render a menu button without actions', () => {
    render(ListItemExample, { variant: 'menu', menu: { label: 'Actions', actions: [] } });

    expect(screen.queryByRole('button', { name: 'Actions' })).not.toBeInTheDocument();
  });
});
