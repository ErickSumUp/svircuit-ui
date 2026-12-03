<script lang="ts" module>
  import type { Snippet } from 'svelte';

  export type ListItemMenuAction = {
    label: string;
    /**
     * Called when the action is clicked, before the menu closes.
     */
    onclick?: (event: MouseEvent) => void;
    /**
     * A leading 24px icon.
     */
    icon?: Snippet;
    /**
     * Signals that the action is irreversible or otherwise dangerous.
     */
    destructive?: boolean;
    disabled?: boolean;
  };

  export type ListItemMenuDivider = { type: 'divider' };

  function isDivider(
    action: ListItemMenuAction | ListItemMenuDivider
  ): action is ListItemMenuDivider {
    return 'type' in action && action.type === 'divider';
  }
</script>

<script lang="ts">
  import type {
    HTMLAnchorAttributes,
    HTMLAttributes,
    HTMLButtonAttributes
  } from 'svelte/elements';

  type Props = HTMLAttributes<HTMLDivElement> &
    HTMLAnchorAttributes &
    HTMLButtonAttributes & {
      /**
       * Choose between the 'action', 'navigation' and 'menu' variants.
       * Default: 'action'. The `navigation` variant renders a chevron in the
       * trailing section, the `menu` variant a button that opens `menu`. A
       * `menu` item can't be interactive: `href`, `onclick` and `selected`
       * are ignored.
       */
      variant?: 'action' | 'navigation' | 'menu';
      /**
       * The actions of the `menu` variant, and the accessible label of the
       * button that opens them.
       */
      menu?: {
        label: string;
        actions: (ListItemMenuAction | ListItemMenuDivider)[];
      };
      /**
       * Visually mark the list item as selected.
       * @type {boolean}
       */
      selected?: boolean;
      /**
       * Function that is called when the list item is clicked.
       */
      disabled?: boolean;
      /**
       * Link to another part of the application or external page.
       * @type {string}
       */
      href?: string;
      /**
       * @type {() => void | undefined}
       */
      onclick?: () => void | undefined;
      /**
       * Display a leading component.
       * Pass an icon or a custom component.
       */
      leading?: Snippet;
      /**
       * Display a details line below the main label.
       */
      details?: Snippet;
      /**
       * Display a trailing label.
       * If using the `navigation` variant, the chevron icon will be center aligned with this label.
       */
      trailingLabel?: Snippet;
      /**
       * Display a trailing details label.
       */
      trailingDetails?: Snippet;
      /**
       * Display a custom trailing component.
       * If using the `navigation` variant, the chevron icon will be center aligned with this component.
       */
      trailingComponent?: Snippet;
      children: Snippet;
      [key: string]: unknown;
    };

  let {
    variant = 'action',
    menu,
    selected = false,
    disabled,
    href: hrefProp,
    onclick: onclickProp,
    leading,
    details,
    trailingLabel,
    trailingDetails,
    trailingComponent,
    children,
    ...rest
  }: Props = $props();

  const isMenu = $derived(variant === 'menu');
  const href = $derived(isMenu ? undefined : hrefProp);
  const onclick = $derived(isMenu ? undefined : onclickProp);
  const hasMenu = $derived(isMenu && !!menu?.label && menu.actions.length > 0);

  let as: 'a' | 'button' | 'div' = $derived.by(() => {
    if (href) {
      return 'a';
    } else if (onclick) {
      return 'button';
    } else {
      return 'div';
    }
  });

  const uid = $props.id();
  const menuId = `list-item-${uid}-menu`;
  let isMenuOpen = $state(false);
  let focusLastItem = false;

  function getMenuItems(popover: HTMLElement) {
    return [...popover.querySelectorAll<HTMLElement>('.menu-item:not(:disabled)')];
  }

  /* Like circuit's ActionMenu, the first action receives focus when the menu
     opens, or the last one when it was opened with the up arrow. */
  function handleMenuToggle(event: ToggleEvent & { currentTarget: HTMLElement }) {
    isMenuOpen = event.newState === 'open';
    if (!isMenuOpen) return;
    const items = getMenuItems(event.currentTarget);
    (focusLastItem ? items.at(-1) : items[0])?.focus();
    focusLastItem = false;
  }

  function handleMenuTriggerKeyDown(event: KeyboardEvent) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    focusLastItem = event.key === 'ArrowUp';
    document.getElementById(menuId)?.showPopover?.();
  }

  function handleMenuKeyDown(event: KeyboardEvent & { currentTarget: HTMLElement }) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = getMenuItems(event.currentTarget);
    const index = items.indexOf(event.target as HTMLElement);
    const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
    items.at(next % items.length)?.focus();
  }
</script>

<svelte:element
  this={as}
  class="base"
  class:navigation={variant === 'navigation'}
  class:menu={hasMenu}
  aria-current={onclick || href ? selected : undefined}
  {onclick}
  {href}
  disabled={as === 'button' ? disabled : undefined}
  aria-disabled={disabled}
  {...rest}
>
  {#if leading}
    <div class="leading">
      {@render leading?.()}
    </div>
  {/if}
  <div class="content">
    <div class="main">
      <div class="label">
        {@render children()}
      </div>
      {#if details}
        <div class="details">
          {@render details()}
        </div>
      {/if}
    </div>
    {#if trailingLabel || trailingComponent || variant === 'navigation' || hasMenu}
      <div class="trailing" class:has-label={trailingLabel} data-variant={variant}>
        <div class="trailing-content">
          <div class="trailing-label">
            {#if trailingLabel}
              <div class="trailing-label-text">{@render trailingLabel()}</div>
            {/if}
            {@render trailingComponent?.()}
          </div>
          {#if trailingDetails}
            <div class="details">
              {@render trailingDetails?.()}
            </div>
          {/if}
        </div>
        {#if variant !== 'action'}
          <div class="trailing-detail">
            {#if variant === 'navigation'}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M11 8c0 .266-.104.52-.29.71l-4 4c-.19.186-.444.29-.71.29a1 1 0 0 1-1-1c0-.265.104-.52.29-.71L8.58 8 5.29 4.71A1.013 1.013 0 0 1 5 4a1 1 0 0 1 1-1c.266 0 .52.104.71.29l4 4c.186.19.29.444.29.71z"
                  fill="currentColor"
                />
              </svg>
            {/if}
            {#if hasMenu && menu}
              {@render actionMenu(menu)}
            {/if}
          </div>
        {/if}
      </div>
    {/if}
  </div>
</svelte:element>

{#snippet actionMenu({ label, actions }: NonNullable<Props['menu']>)}
  <!-- Inlined from circuit's IconButton, tertiary in size s -->
  <button
    type="button"
    class="menu-button"
    title={label}
    style="anchor-name: --{menuId};"
    popovertarget={menuId}
    aria-controls={menuId}
    aria-expanded={isMenuOpen}
    {disabled}
    onkeydown={handleMenuTriggerKeyDown}
  >
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        fill="currentColor"
        d="M6.753 14.333a1.5 1.5 0 1 1 2.494-1.666 1.5 1.5 0 0 1-2.494 1.666M8 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3M8 1a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3"
      />
    </svg>
    <span class="hide-visually">{label}</span>
  </button>
  <!-- Inlined from circuit's ActionMenu and Popover, placed bottom-start -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    id={menuId}
    popover="auto"
    class="menu-popover"
    style="position-anchor: --{menuId};"
    ontoggle={handleMenuToggle}
    onkeydown={handleMenuKeyDown}
  >
    {#each actions as action, index (index)}
      {#if isDivider(action)}
        <hr class="menu-divider" aria-hidden="true" />
      {:else}
        <button
          type="button"
          class={['menu-item', action.destructive && 'destructive']}
          disabled={action.disabled}
          onclick={(event) => {
            action.onclick?.(event);
            document.getElementById(menuId)?.hidePopover?.();
          }}
        >
          {#if action.icon}
            <span class="menu-item-icon" aria-hidden="true">{@render action.icon()}</span>
          {/if}
          {action.label}
        </button>
      {/if}
    {/each}
    <!-- Inlined from circuit's CloseButton, only shown on the mobile sheet -->
    <button
      type="button"
      class="menu-close"
      popovertarget={menuId}
      popovertargetaction="hide"
      title="Close"
      aria-label="Close"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          fill="currentColor"
          d="M17.293 5.293a1 1 0 1 1 1.414 1.414L13.414 12l5.293 5.293a1 1 0 0 1-1.414 1.414L12 13.414l-5.293 5.293a1 1 0 1 1-1.414-1.414L10.586 12 5.293 6.707a1 1 0 1 1 1.414-1.414L12 10.586z"
        />
      </svg>
    </button>
  </div>
{/snippet}

<style>
  .base {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    padding: var(--cui-spacings-kilo) var(--cui-spacings-mega);
    margin: 0;
    color: var(--cui-fg-normal);
    text-align: left;
    text-decoration: none;
    background-color: var(--cui-bg-normal);
    border: var(--cui-border-width-mega) solid var(--cui-border-subtle);
    border-radius: var(--cui-border-radius-mega);
  }

  .base:disabled,
  .base[disabled],
  .base[aria-disabled='true'] {
    color: var(--cui-fg-normal-disabled);
    pointer-events: none;
    background-color: var(--cui-bg-normal-disabled);
    border-color: var(--cui-border-subtle-disabled);
  }

  .base:disabled :global(*),
  .base[disabled] :global(*),
  .base[aria-disabled='true'] :global(*) {
    color: var(--cui-fg-normal-disabled);
  }

  /* Interactive */

  a.base,
  button.base {
    cursor: pointer;
  }

  a.base:hover,
  button.base:hover {
    color: var(--cui-fg-normal-hovered);
    background-color: var(--cui-bg-normal-hovered);
    border-color: var(--cui-border-subtle-hovered);
  }

  a.base:focus,
  button.base:focus {
    z-index: 2;
    border-color: transparent;
    outline: 0;
    box-shadow:
      0 0 0 4px var(--cui-bg-normal),
      0 0 0 6px var(--cui-border-focus);
  }

  a.base:focus::-moz-focus-inner,
  button.base:focus::-moz-focus-inner {
    border: 0;
  }

  a.base:focus:not(:focus-visible),
  button.base:focus:not(:focus-visible) {
    z-index: auto;
    border-color: var(--cui-border-subtle);
    box-shadow: none;
  }

  a.base:active,
  button.base:active {
    color: var(--cui-fg-normal-pressed);
    background-color: var(--cui-bg-normal-pressed);
    border-color: var(--cui-border-subtle-pressed);
  }

  .base[aria-current='true'] {
    background-color: var(--cui-bg-accent);
  }

  .base[aria-current='true']:hover,
  .base[aria-current='true']:active {
    background-color: var(--cui-bg-accent);
  }

  .base[aria-current='true']::after {
    position: absolute;
    top: calc(-1 * var(--cui-border-width-mega));
    right: calc(-1 * var(--cui-border-width-mega));
    bottom: calc(-1 * var(--cui-border-width-mega));
    left: calc(-1 * var(--cui-border-width-mega));
    z-index: 1;
    pointer-events: none;
    content: '';
    border: var(--cui-border-width-mega) solid var(--cui-border-accent);
    border-radius: var(--cui-border-radius-mega);
  }

  .leading {
    display: flex;
    flex: none;
    margin-right: var(--cui-spacings-mega);
  }

  .content {
    display: flex;
    flex: auto;
    align-items: center;
    min-width: 0;
  }

  .main {
    display: flex;
    flex: auto;
    flex-direction: column;
    gap: var(--cui-spacings-bit);
    align-items: flex-start;
    min-width: 0;
  }

  /* Circuit wraps this content in Body components; an atomic component
     applies the same type styles to the containers instead. */
  .label {
    max-width: 100%;
    overflow: hidden;
    font-size: var(--cui-body-m-font-size);
    line-height: var(--cui-body-m-line-height);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .trailing-label-text {
    font-size: var(--cui-body-m-font-size);
    font-weight: var(--cui-font-weight-semibold);
    line-height: var(--cui-body-m-line-height);
  }

  .details {
    display: flex;
    align-items: center;
    max-width: 100%;
    min-height: var(--cui-body-m-line-height);
    font-size: var(--cui-body-s-font-size);
    line-height: var(--cui-body-s-line-height);
    color: var(--cui-fg-subtle);
  }

  .trailing {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    align-self: stretch;
    justify-content: center;
    margin-left: var(--cui-spacings-mega);
  }

  .trailing.has-label {
    justify-content: flex-start;
  }

  .trailing-content {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--cui-spacings-bit);
    align-items: flex-end;
  }

  .trailing-detail {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--cui-icon-sizes-mega);
    height: var(--cui-icon-sizes-mega);
    margin-right: calc(-1 * var(--cui-spacings-byte));
  }

  .trailing-label {
    display: flex;
    align-items: center;
  }

  /* When the trailing label is preceded by other content */
  .navigation .trailing-label :global(svg:not(:first-child)) {
    margin-left: var(--cui-spacings-bit);
  }

  .navigation .trailing .details,
  .menu .trailing .details {
    height: var(--cui-body-m-line-height);
  }

  /* Menu button — inlined from circuit's IconButton, tertiary in size s */
  .menu-button {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    padding: calc(var(--cui-spacings-bit) - var(--cui-border-width-kilo));
    margin: 0;
    color: var(--cui-fg-accent);
    cursor: pointer;
    background-color: transparent;
    border: var(--cui-border-width-kilo) solid transparent;
    border-radius: var(--cui-border-radius-byte);
    transition: color var(--cui-transitions-default);
  }

  .menu-button svg {
    box-sizing: content-box;
    padding: 4px;
  }

  .menu-button:hover {
    color: var(--cui-fg-accent-hovered);
  }

  .menu-button:active,
  .menu-button[aria-expanded='true'] {
    color: var(--cui-fg-accent-pressed);
  }

  .menu-button:active svg,
  .menu-button[aria-expanded='true'] svg {
    transform: translate(0, 1px);
  }

  .menu-button:disabled {
    color: var(--cui-fg-normal-disabled);
    cursor: not-allowed;
  }

  .menu-button:focus,
  .menu-close:focus {
    outline: 0;
    box-shadow:
      0 0 0 2px var(--cui-bg-normal),
      0 0 0 4px var(--cui-border-focus);
  }

  .menu-button:focus:not(:focus-visible),
  .menu-close:focus:not(:focus-visible) {
    box-shadow: none;
  }

  /* Menu — inlined from circuit's ActionMenu and Popover */
  .menu-popover {
    --cui-bg-normal: var(--cui-bg-elevated);

    position: fixed;
    inset: auto;
    box-sizing: border-box;
    width: max-content;
    max-width: calc(100vw - 2 * var(--cui-spacings-byte));
    max-height: 100%;
    padding: var(--cui-spacings-byte) 0;
    margin: 0;
    overflow-y: auto;
    color: var(--cui-fg-normal);
    text-align: left;
    background-color: var(--cui-bg-elevated);
    border: var(--cui-border-width-kilo) solid var(--cui-border-subtle);
    border-radius: var(--cui-border-radius-byte);
    box-shadow: 0 3px 8px 0 rgb(0 0 0 / 20%);
    opacity: 0;
    transform: scale(0.95);
    transition:
      opacity var(--cui-transitions-default),
      transform var(--cui-transitions-default),
      overlay var(--cui-transitions-default) allow-discrete,
      display var(--cui-transitions-default) allow-discrete;
    position-area: block-end span-inline-end;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }

  .menu-popover:popover-open {
    opacity: 1;
    transform: scale(1);
  }

  @starting-style {
    .menu-popover:popover-open {
      opacity: 0;
      transform: scale(0.95);
    }
  }

  .menu-item {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    padding: var(--cui-spacings-byte) var(--cui-spacings-giga) var(--cui-spacings-byte)
      var(--cui-spacings-kilo);
    margin: 0;
    font-family: inherit;
    font-size: var(--cui-body-m-font-size);
    font-weight: var(--cui-font-weight-regular);
    line-height: var(--cui-body-m-line-height);
    color: var(--cui-fg-normal);
    text-align: left;
    cursor: pointer;
    background-color: var(--cui-bg-normal);
    border: 0;
  }

  .menu-item:hover {
    background-color: var(--cui-bg-normal-hovered);
  }

  .menu-item:active {
    background-color: var(--cui-bg-normal-pressed);
  }

  .menu-item:focus {
    outline: var(--cui-border-width-mega) solid var(--cui-border-focus);
    outline-offset: calc(-1 * var(--cui-border-width-mega));
  }

  .menu-item:focus:not(:focus-visible) {
    outline-color: transparent;
  }

  .menu-item:disabled {
    color: var(--cui-fg-normal-disabled);
    pointer-events: none;
    background-color: var(--cui-bg-normal-disabled);
  }

  .menu-item.destructive {
    color: var(--cui-fg-danger);
  }

  .menu-item.destructive:disabled {
    color: var(--cui-fg-danger-disabled);
  }

  .menu-item-icon {
    display: flex;
    flex-shrink: 0;
    margin-right: var(--cui-spacings-byte);
  }

  .menu-item-icon :global(svg) {
    width: var(--cui-icon-sizes-mega);
    height: var(--cui-icon-sizes-mega);
  }

  .menu-divider {
    display: block;
    margin: var(--cui-spacings-bit) var(--cui-spacings-kilo);
    border: 0;
    border-top: var(--cui-border-width-kilo) solid var(--cui-border-divider);
  }

  .menu-close {
    position: absolute;
    top: var(--cui-spacings-bit);
    right: var(--cui-spacings-bit);
    display: none;
    align-items: center;
    justify-content: center;
    padding: calc(var(--cui-spacings-kilo) - var(--cui-border-width-kilo));
    margin: 0;
    color: var(--cui-fg-accent);
    cursor: pointer;
    background-color: transparent;
    border: var(--cui-border-width-kilo) solid transparent;
    border-radius: var(--cui-border-radius-kilo);
    transition: color var(--cui-transitions-default);
  }

  .menu-close:hover {
    color: var(--cui-fg-accent-hovered);
  }

  .menu-close:active {
    color: var(--cui-fg-accent-pressed);
    transform: translate(0, 1px);
  }

  /* On narrow screens the menu covers the full width at the bottom of the
     viewport instead of hugging its trigger. */
  @media (max-width: 479px) {
    .menu-popover {
      position-area: none;
      position-try-fallbacks: none;
      inset: auto 0 0;
      width: auto;
      max-width: 100%;
      max-height: 90dvh;
      padding-bottom: calc(env(safe-area-inset-bottom) + var(--cui-spacings-byte));
      border-radius: var(--cui-border-radius-byte) var(--cui-border-radius-byte) 0 0;
      transform: translateY(100%);
    }

    .menu-popover:popover-open {
      transform: translateY(0);
    }

    @starting-style {
      .menu-popover:popover-open {
        transform: translateY(100%);
      }
    }

    .menu-popover::backdrop {
      background-color: var(--cui-bg-overlay);
    }

    .menu-close {
      display: inline-flex;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu-popover {
      transition-duration: 0s;
      transform: none;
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
