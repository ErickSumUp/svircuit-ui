# Migration plan: circuit-ui → svircuit-ui

Working document for bringing svircuit-ui up to date with circuit-ui. We complete the steps one by
one and tick them off here.

Reference library: `../experimental/circuit-ui/packages/circuit-ui/components/<Name>/`
Design tokens: `../experimental/circuit-ui/packages/design-tokens/themes/`

## Progress log

Newest first. Each entry records what was completed and anything the next session needs to know.

### 2026-11-26 — Step ✅

- **Step** (Phase 9) is circuit's renderless Step and `useStep` in one component: it renders its
  `children` snippet with `state` (`step`, `previousStep`, `paused`, current `stepDuration` and
  `animationDuration`), `actions` (`next`, `previous`, `play`, `pause`) and the four prop getters,
  which chain the control's `onclick` before the action. `calculateNextStep` and
  `calculatePreviousStep` are module exports (circuit's StepService), so they're tested directly.
  The state types are exported from `index.ts`; Carousel will need the same logic but, being
  atomic, will inline it.
- No `$effect`: circuit restarts a `setInterval` after every render; here playing is a chained
  `setTimeout` scheduled by the actions themselves (`onMount` starts autoplay and clears both
  timers). The cadence is the same: `stepDuration`, then `animationDuration` before the change.
- Differences: lowercase callbacks (`onnext`, `onprevious`, `onplay`, `onpause`) receive a snapshot
  of the state after the action (circuit's get the pre-update state); circuit's development errors
  for `cycle` without `totalSteps` and `autoPlay` without `stepDuration` are dropped (no effect
  instead).
- Stories: Slider, Swiper and Form, with circuit's five fixture photos copied to
  `src/stories/assets/`. Swiper uses pointer events instead of `react-swipeable`, so mouse drags
  swipe too (circuit's only react to touch). 23 tests ported from the three circuit specs.
- Chrome check against circuit.sumup.com (`components-step--*`): same image box and position,
  same slide transforms after Next, autoplay advances, No cycles back to the last photo, and the
  form walks to "Thanks!". Form is padded rather than centered, since circuit's centered layout
  squeezes it to a narrow column.

### 2026-11-26 — TimeInput ✅

- **TimeInput** (Phase 9) is circuit's experimental TimeInput: a native `type="time"` input with
  Input's label, optional label, validation hint and live region inlined (no prefix, suffix,
  `textAlign` or `passwordManagerIgnore`). Circuit's `.base` color and the fixed height for both
  sizes come along, since browsers size the native time field differently. `value` is bindable
  and always `HH:mm` or `HH:mm:ss`; `min`, `max` and `step` pass through, and `step` is only set
  when given, as circuit does (the browser default is 60 seconds).
- Differences: `locale` becomes the input's `lang` attribute (first entry of an array); circuit
  spreads it as a `locale` attribute that browsers ignore. Circuit's development-only error for a
  malformed `min` or `max` is dropped; the browser ignores such values.
- Tests ported from circuit's spec, minus the axe check (23). Stories match circuit's (Base,
  Validations, Optional, Readonly, Disabled, Locales, Sizes); exported from `index.ts`.
- Chrome check against circuit.sumup.com (`forms-timeinput--*`): heights (48px m, 32px s),
  padding, borders, validity colors, readonly and disabled backgrounds match. Only the Phase 0.1
  token drift shows (fonts 1px smaller, small radius 8px vs 10px).

### 2026-11-24 — Upstream sync: ListItem menu variant, SidePanel, NotificationBanner

Circuit's `origin/main` had four component changes since our clone; three touch components we
had ported.

- **ListItem** ([#3989](https://github.com/sumup-oss/circuit-ui/pull/3989)) gets the `menu`
  variant: `menu: { label, actions }` renders a tertiary icon button with the v2 `more_16` icon
  that opens an action menu, placed bottom-start. The menu is the same inlined native `popover`
  as FileInput's (anchor positioning, a sheet below 480px, first-item focus, arrow keys, escape).
  A `menu` item is always a `div`: `href`, `onclick` and `selected` are ignored, and `disabled`
  disables the button. The trailing area is restructured as upstream: `.trailing` is a row of
  `.trailing-content` (label and details) and a 24px `.trailing-detail` slot for the chevron or
  the menu button, so trailing details no longer need a hand-tuned margin. Our trailing label's
  text wrapper is now `.trailing-label-text`, since circuit's `.trailing-label` is the row.
  Actions take our ActionMenu's shape (`label`, `onclick`, `icon` snippet). Circuit's IconButton
  shows its label as a Tooltip; ours uses `title`, as SearchInput's clear button does, and
  FileInput's icon buttons now do the same. First ListItem tests (10).
- **ListItemGroup**: when any item is `navigation` or `menu`, action items get a right margin on
  their trailing content so the trailing labels line up. New ItemVariants story. Both labels use
  `overflow: hidden` instead of `overflow-x` (#4048, a vertical scrollbar bug).
- **SidePanel**: the headline uses `overflow: hidden` (#4048).
- **NotificationBanner** ([#4003](https://github.com/sumup-oss/circuit-ui/pull/4003)) now passes
  any Button variant through, defaulting to `primary`, and drops the `tertiary` deprecation. Ours
  already did; nothing to change.
- Chrome check against circuit.sumup.com: ListItem Variants with the menu open, and ListItemGroup
  with mixed variants (trailing labels aligned).

### 2026-11-19 — FileInput ✅

- **FileInput** (Phase 6) is circuit's experimental FileInput, added upstream on 2026-11-17
  ([#4024](https://github.com/sumup-oss/circuit-ui/pull/4024)) after our local clone; it was read from
  `origin/main` without moving the clone's checkout. It is atomic: circuit's Field parts, the
  secondary Button (size s) in the dropzone, ListItem for the file rows, the tertiary IconButton and
  ActionMenu with Popover for the row menu are inlined. The menu is a native `popover` anchored to its
  button with CSS anchor positioning, a sheet with a close button below 480px, with circuit's
  focus-first-item, arrow-key and escape behavior. All 15 icons, including the new `pdf_file_24`,
  `csv_file_24` and `file_spreadsheet_24`, are copied verbatim from `@sumup-oss/icons`.
- `formatFileSize` and `setInputFiles` (circuit's FileInputService) are module exports of the
  component. Circuit keeps the native input in sync with the list in a `useEffect`; ours does it in
  the handlers that change the list, and pending uploads are aborted from an attachment's teardown.
  No `$effect`.
- Differences: `onchange`/`onremove` naming; `trailingActions` returns our ActionMenu's action
  shape (`label`, `onclick`, `icon` snippet); `buttonLabel` and `dropLabel` default to circuit's
  English texts instead of its 40 translations, and `locale` only formats sizes. When the menu
  doesn't fit beside the viewport edge, it flips to end-align with its button, where circuit
  slides it.
- 53 tests port circuit's spec (minus the axe and `ref` cases), plus the locale size format and an
  uploading file with trailing actions only offering to cancel. Stories match circuit's; States and
  File types select files into a real FileInput instead of rendering circuit's internal row.
- Chrome check against circuit.sumup.com: all stories, the open menu at desktop and mobile widths,
  keyboard focus in the menu, the focus ring and the drag-over state. The native input holds the
  listed files minus failed ones, and drops a removed file.

### 2026-11-16 — SearchInput exported

- `SearchInput` was ported on 2026-11-03 but missing from `src/lib/index.ts`; it is now exported.
  Every component in `src/lib/components/` and `src/lib/stories/` is exported, except
  `TestText.svelte`, which is a test helper. `npm run package` and publint pass.

### 2026-11-16 — No `$effect` left in the library

- **Every `$effect` is gone** from `src/lib`, following the rule: CSS, then event handlers, then
  attachments.
  - **Popover, Toggletip, NotificationModal:** syncing `open` to the element is an `{@attach}` on
    it, like SidePanel.
  - **Tooltip:** the module-level "active tooltip" is released in an attachment's teardown.
  - **Timestamp:** the refresh timer is an attachment keyed on the unit's interval, so it only
    restarts when the interval changes rather than on every tick. The `onMount` that sets the first
    "now" after hydration stays.
  - **ActionMenu:** focusing the first (or, after ArrowUp, the last) action on open is an
    attachment on the menu.
  - **Calendar:** `onmonthschange` is called where the visible months change (navigation, swipes,
    keyboard focus), and once on mount from an attachment, as circuit's effect does.
  - **ColorInput and DateInput:** a value set from outside is shown by comparing it with the last
    value the component reported, like CurrencyInput.
- **Fix:** that "last reported value" must be `$state`. As a plain variable, the derived that
  compares it can keep showing the outside value: DateInput stopped reporting changes after an
  outside value was set (the segments changed without the value changing). CurrencyInput,
  PercentageInput, ColorInput and PhoneNumberInput use `$state` for it too now. New tests cover
  editing after an outside value in DateInput, ColorInput and CurrencyInput.
- Checked in Chrome: ActionMenu focuses the first action on click and the last on ArrowUp, and the
  controlled Popover opens and closes.

### 2026-11-15 — PhoneNumberInput ✅

- **PhoneNumberInput** (Phase 6) is new and atomic: circuit's FieldSet parts, Input and the
  parsing and normalizing service (`parsePhoneNumber`, `normalizePhoneNumber`, both exported) are
  inlined. The number is reported in the E.164 format through a bindable `value` and
  `onchange(value)`; other attributes such as `name` go to a hidden input, as in circuit. A value
  set from outside replaces the fields without an `$effect`, like CurrencyInput.
- **Decision (agreed with the user):** the country code is a **native `select`**, not circuit's
  AutocompleteInput ([#3624](https://github.com/sumup-oss/circuit-ui/pull/3624)). Its list shows
  "Country (+code)" sorted by name (`Intl.DisplayNames`), like circuit's select before #3624. To
  look like circuit's current field, the select's own text is transparent and the code is laid over
  it, so the closed field shows only "+1"; screen readers still get the country name. No chevron,
  as in circuit. **Flags** are opt-in: `countryCode.prefix` is a snippet receiving the selected
  `country`; nothing is loaded from circuit's CDN by default. The stories pass circuit's CDN flag
  images through it.
- **API:** circuit's `countryCode` and `subscriberNumber` objects are kept. Dropped: the top-level
  and `subscriberNumber.defaultValue` (use `value`) and the refs. `countryCode.onChange` and
  `subscriberNumber.onChange` are `countryCode.onchange` (the select's `change` event) and
  `subscriberNumber.oninput`. Pasting a full number calls only the top-level `onchange`, once
  (circuit calls each field's handler too). The fieldset has no `aria-invalid`/`aria-required`,
  which aren't valid on a group; the select and input carry them. A read-only country code is a
  read-only input showing the code, as in circuit's select version.
- Stories follow circuit's (Base, Validations, Readonly, Optional, Disabled, Sizes; "With prefix"
  is "Without prefix", since ours has none by default), with a docs page and 29 tests (including
  the service). Compared in Chrome with circuit.sumup.com at 800px and 390px: the 40% country box,
  48px height, flag and code offsets, the shared 1px border, the stacked mobile layout and the
  radii match; fonts differ by the Phase 0.1 drift. Selecting, typing mid-number (caret kept),
  pasting `+1 202 555 0132` and the focus ring work in Chrome.

### 2026-11-15 — SidePanel ✅

- **SidePanel** (Phase 8) is new and atomic: circuit's Header, its tertiary back IconButton and
  CloseButton are inlined, with the v2 24px `arrow_left` and `close` icons. It's a native `dialog`,
  non-modal (`show()`) from 768px and a full-screen modal (`showModal()`) below. An attachment opens
  and closes it from `bind:open`, and reopens it in the other mode when the viewport crosses 768px,
  with no `$effect`. The slide in and out is CSS (`@starting-style`, `display`/`overlay`
  `allow-discrete`), like Dialog, instead of circuit's timeouts.
- **API:** circuit's `useSidePanel` hook (`setSidePanel`, `updateSidePanel`, `removeSidePanel`,
  `group`, the `onBack`/`onClose` render props) is replaced by a declarative component:
  `<SidePanel bind:open headline onclose onback backButtonLabel closeButtonLabel>`. A stacked panel
  is a second SidePanel rendered inside the first. `onclose` runs on the close button and Escape;
  a rejected promise keeps the panel open, as in circuit. Escape only reaches the topmost open
  panel, and goes back when it has `onback`, as circuit's does.
- **SidePanelProvider** keeps circuit's name but holds no state: a wrapper that narrows by
  `--side-panel-width` (440px) while it `:has()` an open panel, from 768px. Both fall back to 440px
  when the property isn't set.
- **Deviations:** the sticky header's z-index is 1 rather than `--cui-z-index-header`, so a stacked
  panel inside the content isn't covered by its parent's header. The open panel has `transform:
none` rather than `translateX(0)`, so the stacked panel stays positioned against the viewport.
  As with SecondaryNavigation, the panel is offset by `--top-navigation-height` only when an
  ancestor sets it (see the TopNavigation entry).
- Stories follow circuit's (Base with a stacked panel, Update and remove), with a docs page and 11
  tests. Compared in Chrome with circuit.sumup.com at 1280px and 390px: the narrowed content
  (840px), the panel's position, border, padding and fade, the header, buttons and headline offsets
  (including circuit's 56px headline margin next to the back button), modality and Escape on a
  stack all match; the headline is 18px instead of 19px (Phase 0.1 drift). Focus returns to the
  opener on close.

### 2026-11-15 — ImageInput ✅, PhoneNumberInput waiting for a decision (since resolved)

- **ImageInput** (Phase 6) is new and atomic: circuit's FieldWrapper parts, IconButton (secondary,
  size `s`, with the v2 16px `plus` and `delete` icons), Spinner and the clear button's Tooltip are
  inlined. Users pick, drop or paste an image; the input previews it and shows the loading state
  until the promise `onchange(file)` returns settles. **API:** circuit's `component` is the `image`
  snippet, which receives `{ src, 'aria-hidden' }`; `onChange`/`onClear` are `onchange`/`onclear`,
  as with Calendar's `onselect`. `hideLabel` defaults to `true`, as in circuit.
- **Deviations:** the keyboard focus is visible, an outline around the image like the dragging
  state; circuit's focus outline is transparent, so its focus can't be seen. The tooltip is a
  CSS-only copy of Tooltip's look, fixed above the button and dismissable with Escape, instead of a
  positioned popover. The preview's object URL is revoked when it's replaced or cleared. Circuit's
  `::before` fallback for browsers without `filter` isn't ported.
- Stories follow circuit's (Base, With image, Invalid, Disabled, Stateful, the two custom
  components), with a docs page and 19 tests. Compared in Chrome with circuit.sumup.com: the
  image, the 32px button and its offset, the spinner, the hover and invalid states, the disabled
  opacity and the tooltip's position match; radii and fonts differ by the Phase 0.1 drift. Picking,
  pasting and dropping a file in Chrome previews it, sets the input's files and shows the spinner.
- **PhoneNumberInput is on hold:** circuit replaced its country code select with AutocompleteInput
  in [#3624](https://github.com/sumup-oss/circuit-ui/pull/3624), about 2,000 lines with a popover,
  a mobile modal and CDN flag images. It needs a decision between a native `<select>`, an inlined
  combobox, or porting AutocompleteInput first.

### 2026-11-15 — PercentageInput ✅, CurrencyInput fixes

- **PercentageInput** (Phase 6) is new and atomic, built like CurrencyInput: the delimiters come
  from `Intl.NumberFormat` with `style: 'percent'`, the `%` is always a suffix, as in circuit, and
  `value` is a bindable `number` (`12.5` for 12.5 %). Circuit's `decimalScale` (default `0`, so a
  typed separator is ignored) and `fixedDecimalScale` are ported: a fixed scale pads the decimals
  with zeros while typing, and backspacing over the decimal separator only moves the caret past it.
  The placeholder defaults to `'0'` and a number placeholder is formatted with the scale.
- **CurrencyInput fixes**, found in `react-number-format`'s source: the reported `value` is now cut
  off at the currency's precision too (typing `1,999` showed `1,99` but reported `1.999`), and only
  the first decimal separator counts: one typed before the existing separator replaces it, one
  typed after it is ignored (it used to replace it). PercentageInput shares both rules.
- Stories follow circuit's (Base, Locales, Decimals, Sizes), with a docs page and 21 tests (2 new
  for CurrencyInput). Compared in Chrome with circuit.sumup.com: paddings, the `%` box,
  placeholders and alignment match, apart from the Phase 0.1 font drift. The same typing sequences
  (scale 0, 2 and fixed: grouping, minus, backspace over a delimiter and over the fixed decimal,
  second separators before, at and after the existing one, blur) give identical text and caret
  positions on both components.

### 2026-11-15 — CurrencyInput ✅

- **CurrencyInput** (Phase 6) is new and atomic, with circuit's Field parts and Input's base CSS
  inlined. The symbol, its position (prefix or suffix), the delimiters and the decimal places come
  from native `Intl.NumberFormat(…).formatToParts()` instead of `@sumup-oss/intl`, and a small
  formatter replaces `react-number-format`: grouping as you type, `.` or `,` both accepted as the
  decimal, extra decimals cut off, letters ignored, backspacing a group delimiter deletes the
  digit next to it, a second `-` removes the minus, leading zeros are fixed on blur.
- **API differences:** `value` is a bindable `number` (`undefined` when empty) instead of
  circuit's formatted string, so there's no `onValueChange` (use `bind:value` or `oninput`);
  `formattingLocale` defaults to the user's locale; a `number` placeholder is formatted. The text
  is always right-aligned. An unknown currency throws, as `Intl` does; circuit's fallback format
  isn't ported. No `$effect`: the typed text lives in state and is re-derived from `value` only
  when `value` was set from outside.
- **Caret gotcha:** with a `{...rest}` spread, Svelte writes `input.value` whenever the text
  changes, even when the DOM already holds it, and Chrome then moves the caret to the end (jsdom
  doesn't). The input handler calls `flushSync()` and then restores the caret.
- Stories Base, Currencies, Locales and Sizes, a docs page, and 22 tests. Compared in Chrome with
  circuit.sumup.com: paddings, the 48px and 32px symbol boxes, prefix and suffix positions and
  placeholders match; widths and font sizes differ by the Phase 0.1 drift. The same typing
  sequence (grouping, backspace over a delimiter, inserting mid-number, minus, select-all and
  retype, blur) gives identical text and caret positions on both.

### 2026-11-19 — SideNavigation `contained` reverted ✅

- **Removed the `contained` prop, its styles, story, docs section and tests, and the
  `SIDE_NAVIGATION_WIDTH` export.** Its premise was wrong: the Backoffice Hive shell has no side
  navigation, only circuit's TopNavigation and a slide-out drawer. Our navigation covered that
  drawer because the consumer gave the shell's `#navigation` mount point a `z-index` on a flex
  item, which created a stacking context that capped the drawer at 800. The fix belongs in the
  consumer: don't give `#navigation` a z-index.
- Kept from that entry: `--side-navigation-width` set from CSS, now `:global(html):has(.desktop)`,
  and the modal sync as an `{@attach}`. Both replace circuit's effects with the same behaviour.

### 2026-11-15 — SideNavigation `contained` ✅

- **New `contained` prop (ours only).** Consumers run inside a reverse-proxied shell with circuit's
  SideNavigation, and the two overlapped: both are fixed to the viewport's left edge, both set
  `--side-navigation-width` on the document (ours also removed the host's value on unmount), and
  our bottom fade was fixed to the viewport. With `contained`, the desktop navigation is
  `position: relative` at the full height of its container and scrolls on its own, defines
  `--side-navigation-width` on itself instead of the document, and its bottom fade is
  `position: sticky` inside its own scroll area. Breakpoints stay viewport-based, matching the
  host, and the mobile modal is unchanged. `SIDE_NAVIGATION_WIDTH` is exported for the
  container's column, like `TOP_NAVIGATION_HEIGHT`.
- **No `$effect` left.** The document's `--side-navigation-width` is now CSS,
  `:global(html):has(.desktop:not(.contained))`, instead of circuit's effect that writes and removes
  an inline style: it applies while a non-contained navigation is mounted and never touches a
  value the host set inline. Opening and closing the modal (`showModal()` has no declarative
  form) is an `{@attach}` on the dialog that re-runs when `open` or the viewport changes. Keep
  effects out of components: prefer CSS, then event handlers, then attachments.
- New Contained story (a regular SideNavigation plays the host), a docs section and 3 tests.
  Checked in Chrome at 1280px and 390px: the host at 0–240px and ours at 240–480px, the document
  variable untouched, ours scrolling on its own with a sticky logo and fade, the modal on mobile,
  and the Base story unchanged.

### 2026-11-15 — SideNavigation is atomic ✅

- **SideNavigation moved to `src/lib/components/`** (with its test and snapshot). It imports no
  other component: the skip link, the loading placeholders, the close button and the icons stay
  inlined, although circuit composes SkipLink, Skeleton and SkeletonContainer. **Decision:** keep
  components as independent as possible; compose only where a component can't reasonably inline
  its parts. The public export and its types are unchanged.
- Synced the inlined parts with circuit, which hasn't changed SideNavigation since the port: the
  skip link now has SkipLink's link styles (`body-m`, `fg-accent`, underline, focus ring) instead of
  `fg-normal` text; the content is `inert` while loading, as circuit's SkeletonContainer makes it;
  the group label sits in an inline-block placeholder wrapper, as circuit's Skeleton does, so the
  placeholder covers the label and its margin (27px against circuit's 28px). `hideLabel` hides the
  wrapper.
- Compared the Loading story in Chrome with circuit.sumup.com at 1280px and 390px: every
  placeholder's position matches, sizes are 1px to 9px smaller and radii 8px against 10px (Phase 0.1).

### 2026-11-03 — ColorInput ✅

- **ColorInput** (Phase 6) is new, circuit's ColorInput with the Field parts and Input's base CSS
  inlined: a `fieldset` whose legend names a native color picker and a hex text field. Bind
  `value` (`#rrggbb`). Typing or pasting a valid 3- or 6-digit code (with or without `#`) updates
  the picker and fires its `input` and `change` events, as circuit does; other attributes go on the
  picker, `class` and `style` on the fieldset. `readonly` makes the text read-only and disables the
  picker. Full validity (`invalid`, `hasWarning`, `showValid`). The color helpers
  (`isValidColor`, `normalizeColor`, `isSameColor`) are module exports.
- Stories follow circuit's (Base, Optional, Readonly, Disabled, Validations, Sizes), with tests.
- **Global CSS fix:** `--cui-font-stack-mono` was one quoted string, so it named a single
  non-existent font and fell back to the default; it's now circuit's unquoted list. ColorInput is
  the first user.
- Compared in Chrome with circuit.sumup.com: picker 48px and swatch 24px at size `m`, the `#`
  symbol, the monospace text, radii, the readonly, disabled and validation states, and the layout
  of every story. Font sizes are 1px smaller, the Phase 0.1 token drift.

### 2026-11-03 — Select ✅

- **Select** (Phase 2.2) is circuit's Select with the Field parts inlined. **Breaking:** `label` is
  required and `id` optional (generated with `$props.id()`); `name` no longer defaults to
  `'select'`; `ariaDescribedBy` is the native `aria-describedby`, merged with the hint's `id`; the
  duplicated `aria-label` is dropped; the `prefix` snippet receives `{ class, value }`, as Input's
  does; the never-rendered `suffix` is gone (circuit has none). **New:** `options` (exported
  `SelectOption` type), with `<option>` children still supported, and `placeholder`, the text of an
  empty option. **Deviation:** circuit drops the empty option once a controlled `value` is set, so
  it stays in uncontrolled use and vanishes in controlled use; ours always tracks its value, so it
  follows `required` instead: optional selects keep it, so the choice can be cleared, and required
  selects drop it once an option is chosen. Fixed: `size` drives circuit's
  `--field-input-*` variables, so font size, padding and radius scale; label and hint are `body-s`
  (compact-s at size `s`); the chevron is centred with `translateY(-50%)` and keeps it when
  pressed, so it no longer jumps; `min-width: max-content` is gone; the disabled hint is
  `fg-subtle-disabled` and the disabled chevron dims; the border and inset focus shadow are
  circuit's; v2 chevron and alert icons.
- Stories follow circuit's (Base, Invalid, Optional, With prefix, Hidden label, Sizes), plus
  Required, Disabled and With option elements. With prefix inlines circuit's v2 16px US, DE and FR flags.
  The Pagination and Placeholder stories are dropped: Pagination has its own, and the placeholder
  is a prop now. First unit tests for Select.
- Compared in Chrome with circuit.sumup.com: height at both sizes, padding, chevron box and colour,
  prefix box, border and radius, the invalid state and the placeholder option. Font sizes are 1px
  smaller and size `s` has an 8px radius against 10px, the Phase 0.1 token drift.

### 2026-11-03 — SearchInput ✅

- **SearchInput** (Phase 2.3) is circuit's SearchInput. Circuit wraps its Input; ours inlines the
  new Input (markup and CSS, copied from 2026-11-03's Input) under the no-reuse rule, with the
  search icon as a fixed prefix and the clear button as a fixed suffix, so their CSS is scoped
  rather than `:global`. **Breaking:** `onClearClick` is now `onClear`, and the component no
  longer clears `value` itself: clear it in `onClear`, as in circuit. `id` is optional,
  `textAlignRight` is `textAlign`, and `ariaDescribedBy` is the native `aria-describedby`, as in
  Input. **Gained from Input:** `validationHint`, `invalid`, `hasWarning`, `showValid`,
  `optionalLabel`, `required`, `readonly`, `size` and `passwordManagerIgnore`. Fixed: the clear
  button has an accessible name (`clearLabel`, default "Clear", circuit's English translation)
  and `type="button"`; it only shows with a value and `onClear`, hides when disabled or read only,
  and returns the focus to the input. The input is `type="search"` with circuit's
  `::-webkit-search-*` reset, so browsers no longer draw a second clear button; the icon is the v2
  24px search icon. The clear button is CloseButton's tertiary `s` CSS, inlined; as in circuit, the
  suffix rules set its size, padding and resting colour.
- `src/lib/dev/` (an older SearchInput, a search icon and two close buttons) is imported by nothing
  and not exported. Left in place; candidate for deletion.
- Stories follow circuit's (Base, Sizes), with clearing wired in both. The Icons overview passes
  `onClear`. First unit tests for SearchInput.
- Compared in Chrome with circuit.sumup.com: the input, prefix and clear button geometry at both
  sizes, padding with and without the button, the icon and button colours (resting and hover), and
  the clear-and-refocus behaviour. Circuit's clear button shows a "Clear" tooltip on focus; ours
  uses `title`, as our CloseButton does.

### 2026-11-03 — Input ✅

- **Input** (Phase 2.1) is circuit's Input with the Field parts inlined, in TextArea's layout.
  **Breaking:** `id` is optional (generated with `$props.id()`); `textAlignRight` is now
  `textAlign: 'left' | 'right'`; `ariaDescribedBy` is the native `aria-describedby`, merged with
  the hint's `id`; the duplicated `aria-label` is dropped, the label element names the input; the
  `prefix` and `suffix` snippets now receive `{ class }` (the prefix also `value`), which the
  consumer puts on its root element, as with circuit's `renderPrefix`/`renderSuffix`. Their CSS is
  `.wrapper :global(.input-prefix)`, scoped under the Input's wrapper because the snippet markup is
  the consumer's; buttons inside stay clickable. **New:** `size` (`s` | `m`) through circuit's
  `--field-input-*` variables, `passwordManagerIgnore` and `readonly` typed through
  `HTMLInputAttributes`. Fixed: input text is `body-m` and label and hint `body-s` (compact-s at
  size `s`); `aria-invalid` is omitted unless `invalid`, where it was always `"false"`; the border and
  inset focus shadow are circuit's, not our box-shadow outline; the `<style>` block has no
  duplicates. `as: 'textarea'` isn't ported: TextArea is its own component (2026-11-02).
- Stories follow circuit's (Base, Validations, Optional, Readonly, Disabled, Inline, Hidden label,
  Password, Sizes) plus Prefix and suffix, with circuit's v2 search icon. The Date story is
  dropped: DateInput covers dates. First unit tests for Input.
- Compared in Chrome with circuit.sumup.com: height (48px and 32px), padding, line heights,
  borders, radius, backgrounds and every state colour match. Font sizes are 1px smaller, size `s`
  has an 8px radius against 10px and its label a 15px line height against 16px, all from the
  token drift recorded under Phase 0.1.

### 2026-11-02 — Selector and SelectorGroup ✅

- **Selector** (Phase 6) is circuit's Selector with the FieldWrapper inlined: a card-style radio,
  or a checkbox when `multiple`. **API:** `label`, `description`, `icon` (a snippet, as in
  Callout), `value`, `size` (`s` | `m` | `flexible`; the deprecated `kilo`/`mega` aren't ported),
  `invalid`, `multiple` and a bindable `group`: the checked value, or the array of checked values
  when `multiple`. Other attributes go on the input, `class` and `style` on the wrapper; the `id`
  is generated unless passed, and the description's `id` is merged into `aria-describedby`.
  `required` only reaches the radio, as in circuit. **Svelte note:** `bind:group` on checkboxes
  only collects the inputs within one component instance, so each Selector would overwrite a
  shared array with its own value. The checkbox branch derives `checked` from `group` and updates
  the array by hand; radios use `bind:group`.
- **SelectorGroup** is a story component in `src/lib/stories/`, because it renders Selectors.
  **API:** circuit's `options`, `name` (generated unless passed), `label`, `hideLabel`,
  `optionalLabel`, `required`, `multiple`, `size`, `stretch`, `validationHint`, `invalid`,
  `disabled` and `onchange`. A `radiogroup` with horizontal orientation, or a plain fieldset when
  `multiple`. The hint only has the invalid state, as in circuit; it has an `id` merged into
  `aria-describedby` and sits in a `role="status"` live region. `disabled`, `required` and
  `invalid` cascade to every option; it renders nothing without options. **Deviation:** circuit's
  `value` and `defaultValue` are one bindable `value`, updated before `onchange` is called.
  Exported with the `SelectorGroupOption` type.
- Stories follow circuit's: Base, Multiple, Sizes, With descriptions, With icons (circuit's v2
  card reader and phone icons, injected from the SVG sources), an interactive Validations and
  Disabled. Compared in Chrome with circuit.sumup.com: padding per size, radius, borders, the
  checked, invalid and disabled fills, the title weight and the icon spacing all match. Options are
  2px taller and a few px narrower, from the global `body` line height and the 1px-smaller tokens
  recorded under Phase 0.1.

### 2026-11-02 — InputRadio and InputRadioGroup ✅

- **InputRadio** (Phase 2.6) is circuit's RadioButton with its RadioButtonInput and Field parts
  inlined, aligned to the start as circuit's RadioButton forces. **Breaking:** `id` is optional
  (generated with `$props.id()`), and the invented `invalid` and `ariaDescribedBy` props are gone:
  invalid styles come from an ancestor's `aria-invalid="true"`, as in circuit, and
  `aria-describedby` is the native attribute, merged with the description's `id`. The duplicated
  `aria-label` is dropped; the label element names the input. `group` stays bindable; other
  attributes go on the input, `class` and `style` on the wrapper. The geometry is circuit's: 1.25rem
  circle and label padding, a dot computed from the size, an 8px gap to the text and the outline
  focus ring. `align` isn't ported: circuit's RadioButton doesn't expose it either.
- **InputRadioGroup** (Phase 2.4) moved to `src/lib/stories/`, because it now renders InputRadios.
  **Breaking:** it takes circuit's `options` array instead of InputRadio children. `name` is
  generated unless passed; `disabled` and `required` cascade to every option; `aria-invalid` and
  `aria-required` are omitted when falsy; the hint has an `id` merged into `aria-describedby` and
  sits in a `role="status"` live region, with circuit's v2 16px icons; the options are a flex
  column with a `bit` gap; it renders nothing without options. **Deviation:** circuit's `value` and
  `defaultValue` are one bindable `value`, updated before `onchange` is called. Exported with the
  `InputRadioGroupOption` type. First unit tests for both; the stories follow circuit's.
- Compared in Chrome with circuit.sumup.com: circle size, position and border, dot size and
  position, label padding, option gap, the focus ring and the invalid, warning, valid and disabled
  states. Rows are 3px taller for the global `body` line height recorded under Phase 0.1.

### 2026-11-02 — Checkbox rewrite and CheckboxGroup ✅

- **Checkbox** (Phase 2.5) is circuit's Checkbox with its CheckboxInput and Field parts inlined.
  **Breaking:** `label` is now required and `id` optional (generated with `$props.id()`); it was
  the other way round. `checked` and `indeterminate` stay bindable; other attributes go on the
  input, `class` and `style` on the wrapper. Fixed: the validation hint has an `id` and is merged
  into `aria-describedby`; both symbols are always rendered, so the checkmark shows when disabled
  and checked, and animates in; nothing leaks onto the SVGs; the focus ring is circuit's outline,
  not our old double box-shadow; the box aligns to the first line of the label, as circuit's does;
  the tokens are circuit's (`bg-strong`, `border-radius-bit`, `border-width-kilo`, `1.25rem`). The
  checkmark is circuit's v2 16px icon and the alert icon the v2 16px one, injected from the SVG
  sources. First unit tests for Checkbox; the stories follow circuit's, with the Indeterminate
  options written out.
- **CheckboxGroup** is a story component in `src/lib/stories/`, because, like circuit's, it renders
  Checkboxes; its fieldset, legend, optional label and validation hint are inlined from circuit's
  Field. **API:** `name`, `options` (Checkbox props plus a `value`), `label`, `hideLabel`,
  `optionalLabel`, `required`, `validationHint`, `invalid`, `hasWarning`, `showValid`, `disabled`,
  and `onchange`, as in circuit. **Deviation:** circuit's controlled `value` and uncontrolled
  `defaultValue` are one bindable `value` array, updated before `onchange` is called. The hint
  describes the fieldset; `invalid` and `disabled` cascade to every option. Renders nothing without
  options. Exported with the `CheckboxGroupOption` type.
- Compared in Chrome with circuit.sumup.com: the box size, radius, border and fill in every state
  (unchecked, checked, indeterminate, invalid, invalid checked, disabled, disabled checked), the
  symbols, the label padding, the hint colours (invalid, warning, valid, disabled) and the legend;
  checked the parent/child indeterminate flow, keyboard toggling and the focus ring. Rows are 2px
  taller (28px against 26px) because our global `body` line height is 24px against circuit's 22px,
  a global drift now recorded under Phase 0.1.

### 2026-11-02 — Toggle and TextArea, and the field decision ✅

**Phase 0.2 is decided: no shared field module.** Each form component inlines the parts of
circuit's Field it uses, as every atomic component does. Toggle and TextArea are the first two, both
atomic in `src/lib/components/`, with tests, stories (as circuit's), an `*.mdx` page and an index
export.

- **Toggle:** `label` (required), `description` and a bindable `checked`, on a native
  `<input type="checkbox" role="switch">`; other attributes go on the input, `class` and `style` on
  the wrapper, as in circuit. Inlines circuit's FieldWrapper (`data-disabled`, no pointer events)
  and FieldDescription (`body-s`, subtle). The description is the accessible description, merged
  with a passed `aria-describedby`. Below 480px the switch moves to the end of the row.
- **TextArea:** `label`, `hideLabel`, `optionalLabel`, `validationHint`, `invalid`, `hasWarning`,
  `showValid`, `textAlign`, `rows` (a number or `auto`), `minRows`, `passwordManagerIgnore` and a
  bindable `value`, as in circuit. Inlines circuit's Input styles (real 1px borders with an inset
  focus shadow, not our Input's rings) and Field's label, optional label and validation hint, with
  the v2 16px alert, notify and confirm icons injected from the SVG sources. Validity precedence is
  circuit's (`disabled > invalid > hasWarning > showValid`). **The three Phase 0.2 a11y defects are
  fixed here:** the hint has an `id`, it is merged into `aria-describedby`, and there is no
  `aria-label` overriding the visible label. **Deviations:** no `size` (circuit's TextArea omits it
  too) and no prefix or suffix (circuit inherits them from Input; they make little sense on a
  textarea).
- **Native over JavaScript:** `rows="auto"` uses CSS `field-sizing: content` with a `min-height`
  of `minRows` lines, instead of circuit's `useAutoExpand` hook, which measures `scrollHeight` on
  every input and on resize. Without `field-sizing` (Firefox, for now) it is a resizable textarea
  of `minRows` lines. Circuit sets the height to `scrollHeight` under `border-box`, which crops
  its 2px border (178px for seven lines); ours includes it (180px).
- Compared in Chrome with circuit.sumup.com: the Toggle's track, knob position and colour in every
  state (off, on, disabled, disabled on), the label and description, and the mobile layout; the
  TextArea's padding, radius, borders and backgrounds (default, invalid, warning, readonly,
  disabled), the label gap, the hint colours and icon position, the auto-expand behaviour, and the
  dark mode text colour. Text is 1px smaller (Phase 0.1).

### 2026-11-02 — Tabs trailing component, Toggletip loading action and Stack attributes ✅

- **Tabs:** a tab item takes a `trailingComponent` snippet after the label, wrapped in circuit's
  `content` span (flex, `bit` gap). **Deviation:** circuit's is a component that Tab renders as
  `<TrailingComponent variant="plus" size="s" />`; Tabs is atomic and can't import TierIndicator,
  so the snippet renders it. New With TierIndicator story (as circuit's), a docs section and a
  test. Compared in Chrome with circuit at 1280px: the badge's size (32×16), its 4px gap and 2px
  vertical offset, and the tab height match; the tabs are 3–4px narrower (Phase 0.1).
- **Toggletip action:** added `isLoading` and `loadingLabel` (default `Loading`), with the small
  Button's three-dot loader inlined (scoped keyframes, no global names). A loading action is a
  disabled button with `aria-busy` and keeps its width; a loading link renders as a disabled
  button, like a disabled one. Checked in Chrome, together with `destructive` and `disabled`.
- **Stack:** passes attributes through and merges `class`. Its responsive default is unchanged.
- **SideNavigation `tier`:** not ported. Circuit's navigation revamp (#3821) removed it from the
  secondary links, so the follow-up was stale.

### 2026-11-02 — Callout, ButtonGroup size and Toggletip action ✅

`Callout` is a new atomic component (experimental upstream), with tests, stories (Base, Colors and
With rich content), an `*.mdx` page and an index export.

- **Callout API:** `color` (`confirm`, `neutral`, `notify`, `alert`, `promo`; default `neutral`),
  `body`, `icon` and `iconLabel`, as in circuit; other attributes go on the `div`.
  **Deviations:** `body` is a string or a snippet (circuit's is a ReactNode), `icon` is a snippet
  with circuit's v2 info icon inlined as the default, and the visually hidden icon label is only
  rendered when `iconLabel` is set (circuit always renders an empty span). The story's sparkles
  icon is circuit's v2 24px icon, injected from the SVG source and verified.
- Compared in Chrome with circuit.sumup.com at 1280px: height, padding, radius, the icon position
  and colour, the content padding, the background in light and dark mode, and the rich content's
  link match. The text is 1px smaller (Phase 0.1).
- **ButtonGroup:** added `size` (`s` | `m`, default `m`), which sets circuit's gap on wide
  viewports (`kilo` for small, `mega` for medium). The stacked gap is now `--cui-spacings-kilo`
  instead of `1rem`, the extra `margin-top` and the dead `.base .secondary` rule are gone, and a
  custom `class` is merged instead of being overwritten. Because the buttons are our children,
  the group can't size them as circuit's does: pass the same `size` to each Button. New Sizes story
  and tests. Compared with circuit at 1280px and 360px: the gaps, the stacked layout and the
  position match.
- **Toggletip action:** added `rel`, `destructive` and `disabled`, with the secondary Button's
  destructive and disabled styles inlined. A disabled link renders as a disabled button, as in
  ActionMenu. (`isLoading` followed in the next entry.)

### 2026-11-02 — TopNavigation ✅

`TopNavigation` is a story component in `src/lib/stories/`: it composes Hamburger,
SkeletonContainer, SkipLink and Tooltip, as circuit's composes Hamburger, SkeletonContainer,
SkipLink and IconButton (which wraps itself in a Tooltip). Tests, stories (Base and With
SideNavigation), an `*.mdx` page and an index export (plus `TOP_NAVIGATION_HEIGHT` and the
`UtilityLink` and `CustomLink` types).

- **API:** `logo`, `links`, `hamburger` (the Hamburger's props), `isLoading`,
  `skipNavigationHref` and `skipNavigationLabel`, as in circuit; other attributes go on the
  `header`. A utility link is `{ label, icon, href?, target?, rel?, onclick?, isActive? }`, a link
  with an `href` and a button without; a custom item is `{ key, children }`. **Deviations:**
  `logo`, `icon` and `children` are snippets. Circuit's `activeIcon` is left out, because circuit's
  NavigationButton never renders it. The utility links' markup and styles are inlined from circuit's
  NavigationButton (a 46px tertiary IconButton on `bg-subtle`); the label is a label-type Tooltip,
  as in circuit.
- **No global custom property.** Circuit sets `--top-navigation-height` on the document from an
  effect, so that SidePanel and ComparisonTable can offset themselves. Ours only defines it on the
  navigation, and exports `TOP_NAVIGATION_HEIGHT`. An app that needs the offset sets the property on
  a shared ancestor itself. (SideNavigation does set `--side-navigation-width` on the document, as
  circuit's does; that predates this entry.)
- **Native over JavaScript:** the line under the navigation once the page is scrolled is a
  scroll-driven animation (`animation-timeline: scroll(root block)` over the first pixel) instead of
  circuit's sentinel element and IntersectionObserver. Without support for scroll-driven animations
  (Firefox, for now) there is no line.
- 11 unit tests. Compared in Chrome with circuit.sumup.com at 1280px and 375px, for both stories:
  height, padding, position, z-index, the logo, the link sizes, background and radius, the icon
  position and the hamburger match. The custom item's text is 1px smaller (Phase 0.1). Checked the
  tooltip, the hover colour, the skip link, the scrolled line, the hamburger opening the side
  navigation, dark mode and the docs page.

### 2026-11-02 — ActionMenu ✅

`ActionMenu` is a story component in `src/lib/stories/`, because, like circuit's, it is a Popover
with a list of actions: it composes our Popover rather than inlining its positioning. Tests,
stories, an `*.mdx` page and an index export (plus the `ActionMenuAction` and `ActionMenuDivider`
types).

- **API:** `actions` of `{ label, onclick?, href?, target?, rel?, icon?, destructive?, disabled? }`
  or `{ type: 'divider' }`, and Popover's `open` (bindable), `placement`, `fallbackPlacements`,
  `offset`, `sheetOnMobile` and `closeButtonLabel`. **Deviations:** the label is `label` instead of
  `children`, `icon` is a snippet (as in Toggletip) instead of an icon component, and the trigger
  is a `trigger` snippet instead of circuit's `component`. An action with an `href` is a link
  unless it is disabled, then it is a disabled button.
- **Behaviour as in circuit:** focus moves to the first action when the menu opens (to the last
  one when opened with the up arrow), the arrow keys open it from the trigger and move between the
  actions, wrapping and skipping disabled ones, and clicking an action calls it and closes the menu.
  Escape and outside clicks are the Popover's native light dismiss, and focus returns to the
  trigger. The close button only shows in the mobile sheet. `offset` defaults to 0, as in circuit.
- **Popover change:** its content padding can be overridden with `--popover-padding-block` and
  `--popover-padding-inline`, which ActionMenu sets to 0 in its inline `style`. They are per-element
  custom properties, not global ones. ActionMenu's list carries circuit's `byte` vertical padding,
  1px subtle border and `byte` radius.
- The story icons are circuit's v2 `add`, `edit` and `delete` 24px icons, inlined in the story with
  their paths injected from the SVG sources and verified.
- 9 unit tests (jsdom has no Popover API, so `togglePopover` is stubbed). Compared in Chrome with
  circuit.sumup.com at 1280px and 375px: the offset, the 1px inset, item padding, height and icon
  position, the divider, colours and the mobile sheet with its close button match. The menu is 3px
  narrower because the text is 1px smaller, and the radius is 8px against 10px (Phase 0.1). Checked
  the keyboard flow, outside click, the Offset story, dark mode and the docs page.
- **Dark mode fix:** Popover and Toggletip had the elevated background but not circuit's elevated
  surface, which also sets `--cui-bg-normal: var(--cui-bg-elevated)`. In dark mode, the actions
  (and Toggletip's action button) were filled with the darker page background (`#141211` against
  `#191716`). Both now set the variable, and the colours match circuit's. Light mode was
  unaffected, because the two tokens are equal there.
- **Found on the way:** our Popover defaults `offset` to 8, while circuit's Popover has no default
  offset (0). Listed under Smaller follow-ups.

### 2026-11-02 — Modal is our Dialog ✅

**Decision: circuit's `Modal` is not ported as its own component.** Our `Dialog` is the port of
circuit's Modal. Circuit's Modal is built on circuit's `Dialog`, which does use the native `dialog`
(`showModal()`), but wraps it in React state and re-implements in JavaScript what the browser
already provides: a polyfill, Escape and outside-click hooks, focus saving and restoring, a scroll
lock hook, swipe-to-close and timers that wait for the closing animation. Ours extends the native
element instead, so its API is the native one: bind `dialog`, open it with `dialog.showModal()`,
close it with `dialog.close()` or a `<form method="dialog">`, listen to `onclose`, and pass any
other attribute through. The decision is documented in the component's `@component` comment and on
its docs page ("Why there is no Modal"). Future migrations of circuit's Modal, or of its `Dialog`,
apply to `src/lib/components/Dialog.svelte`. No placeholder `Modal` component was added, because it
would ship in the package and show up in imports and autocompletion.

- **Added from circuit's Modal:** `variant` (`contextual` | `immersive`, fullscreen below 480px),
  `closeButtonLabel` (default `Close`) and circuit's styles: centred, 480px up to 50vw wide, at
  most 90dvh tall, the elevated surface, the box-shadow backdrop, a 300ms fade (a slide-up bottom
  sheet below 480px) with `@starting-style`, the scroll fade, and the tertiary close button.
- **`preventClose` now does what it says**, as in circuit: it hides the close button and stops
  Escape and backdrop clicks (`closedby="none"`, plus `cancel` prevented for browsers without
  `closedby`). Before, it only hid the button. Light dismiss is `closedby="any"`, with a click
  handler as the fallback.
- Page scroll is locked while open as a modal, with `:global(html):has(.base:modal)` (scoped to the
  dialog's class, like NotificationModal's). A dialog opened with `show()` doesn't lock it.
- Consumer `oncancel` and `onclick` handlers are still called. Content stays mounted while closed,
  as native `dialog` content does; circuit only renders it while open. `useModal`/`ModalProvider`
  and circuit's `hideCloseButton` (separate from `preventClose`) aren't ported.
- **Breaking:** the dialog's zoom animation and translucent `::backdrop` are replaced by circuit's,
  the close button is circuit's tertiary one, and `[key: string]: unknown` is gone from the props
  (they are the dialog's attributes now).
- Stories: Immersive and Prevent close added; the deprecated `size="four"` headlines are `s`. 12
  unit tests (Dialog had none). Compared in Chrome with circuit.sumup.com's Modal at 1280px and
  375px for both variants: position, size, radius, background, backdrop, padding and close button
  match exactly. Checked Escape, backdrop click, focus returning to the opener, `preventClose`
  surviving two Escape presses, `<form method="dialog">`, dark mode and the docs page.

### 2026-11-02 — Tooltip ✅

`Tooltip` is atomic in `src/lib/components/`, with tests, stories, an `*.mdx` page and an index
export.

- **API:** `label`, `type` (`label` | `description`) and `placement` (12 placements, default
  `top`), as in circuit; other props are spread onto the tooltip element. **Deviation:** instead of
  circuit's `component` prop, the trigger is a `trigger` snippet that receives the
  `aria-labelledby` or `aria-describedby` attribute to spread onto the focusable element. A
  wrapping `span` handles hover and focus, so any trigger works without forwarding handlers.
- **Native over libraries:** a `popover="manual"` element positioned with CSS anchor positioning
  (`position-area` per placement, flipping through `position-try-fallbacks`) replaces Floating UI.
  After opening, the side it landed on and the trigger's centre are measured once, so the arrow
  follows a flip and points at the trigger, as circuit's arrow middleware does. Only one tooltip is
  open at a time through a module-level variable instead of circuit's nanostores atom.
- **Behaviour as in circuit:** it opens on hover and on `:focus-visible` focus (not on a mouse
  click), becomes visible after circuit's 1s `transition-delay`, stays open while the pointer
  moves onto it, and closes on Escape, blur and pointer leave. Circuit's own tooltips currently
  show instantly once JavaScript has loaded, because its popover skips the transition; we follow
  the delay its CSS specifies, using `@starting-style`. The gap between trigger and tooltip is bridged with a
  `::before` area rather than circuit's padding. Circuit's CSS-only initial state (for before
  hydration) is left out, because the tooltip is rendered into the top layer by the component.
- 11 unit tests. Compared in Chrome with circuit.sumup.com: the 12px offset, centring, the left
  placement flipping right, bottom-start alignment, the padding and the arrow match; the text is
  1px smaller and the radius 8px against circuit's 10px (Phase 0.1). Checked hovering onto the
  tooltip, Escape, the label type's accessible name, dark mode and the docs page.

### 2026-11-02 — Avatar, TierIndicator and SumUpLogo ✅

All three are atomic in `src/lib/components/`, with tests, stories, an `*.mdx` page and an index
export. Their icons and logo paths were copied programmatically from circuit's SVG sources and
verified byte for byte.

- **Avatar is back.** It was ported and removed on request on 2026-10-27 (no reason was recorded);
  this is a fresh port of circuit's `origin/main`. `src`, `alt` (required), `variant` (`object` |
  `business` | `person`), `size` (`s` 48px | `m` 96px) and `initials` (person only, at most two,
  uppercased), as in circuit. The v2 `image`, `company` and `profile` 24px icons are the
  placeholders; a placeholder without `alt` is `aria-hidden`. Circuit's deprecated `identity`,
  `giga` and `yotta` aliases are left out, as are its dev-only errors for misused `initials` (they
  are ignored instead). 11 unit tests. Compared in Chrome with circuit.sumup.com: sizes, colours, the
  1px ring, icon placement and the round person variant match; size `s` has an 8px radius against
  circuit's 10px, because `--cui-border-radius-byte` is still 8px (Phase 0.1). The story image is
  circuit's `illustration-coffee.jpg`, copied to `src/stories/assets/`.
- **TierIndicator:** `variant: 'plus'` and `size` (`s` 32×16 | `m` 48×24 | `l` 64×32) with the
  three `plus_tier` icons and a visually hidden tier name, as in circuit. The wrapper is a `span`
  rather than circuit's `div`, so it can sit inside a heading, button or tab label. 6 unit tests;
  sizes, colour and the hidden label match circuit. Tabs' `trailingComponent` (see the Tabs entry)
  can now be built on it.
- **SumUpLogo:** `variant` (`full` | `short`), `size` (`s` 24px | `m` 32px | `l` 48px tall, the
  width from `aspect-ratio`) and `label` (default `SumUp`) as the SVG `title`, as in circuit; adds
  `role="img"` so the title is reliably announced. 8 unit tests; all six size/variant dimensions
  and the colour match circuit.
- Checked dark mode and the docs pages of all three.

### 2026-11-01 — NotificationFullscreen ✅

`NotificationFullscreen` is atomic in `src/lib/components/`, inlining the Image, Headline (size `m`),
Body, ButtonGroup and Button (size `m`) styles, with tests, stories, an `*.mdx` page and an index
export.

- **API:** `image`, `headline`, `body` and optional `actions`, as in circuit. **Deviations:** like
  NotificationInline, the heading level is `headlineAs` (`h1` | `h2`, default `h2`) instead of
  circuit's string-or-`{ label, as }` `headline`. `body` is a string. `image` is `{ src, alt }`
  (no `illustration` or `svg` options). Actions are `{ label, href?, onclick?, destructive? }` and
  render as links with `href`, since this notification often ends a flow with a navigation.
- 8 unit tests. Compared in Chrome with circuit.sumup.com at 1000px and 375px: the 420px column, the
  280×160 image, headline, body and button positions match, including the full-width stacked buttons
  on mobile; text is 1px smaller (the v12 tokens, see Phase 0.1), which at 1000px fits the body copy
  on one line. Checked the two-action layout, the `h1` story in dark mode and the docs page.

### 2026-11-01 — NotificationModal ✅

`NotificationModal` is atomic in `src/lib/components/`, inlining what circuit takes from `Modal`,
`Dialog`, `ButtonGroup`, `Button`, `CloseButton`, `Headline`, `Body` and `Image`. Tests, stories, an
`*.mdx` page and an index export.

- **API:** `open` is bindable; closing the modal (close button, Escape, backdrop click or an action)
  sets it to `false` and then calls `onClose`, like circuit's `onClose` after the close animation.
  `headline` (an `h2` that labels the dialog), `body`, `closeButtonLabel` (default `Close`) and
  `preventClose` as in circuit. **Deviations:** `body` is a string, not a ReactNode. `actions` is
  `{ primary, secondary? }` of `{ label, onclick?, destructive? }` rather than Button props. `image` is
  `{ src, alt }`; circuit's `illustration` (needs `@sumup-oss/illustrations`) and `svg` component
  options are left out. `useNotificationModal`/`ModalProvider` aren't ported.
- **Native `<dialog>` instead of circuit's machinery.** `showModal()` provides the focus trap, the
  inert page and focus restore to the trigger, so circuit's dialog polyfill, `useEscapeKey`,
  `useClickOutside` and focus bookkeeping aren't needed. `preventClose` cancels the native `cancel`
  event. The secondary action gets the native `autofocus`, as in circuit.
- **Animations in CSS.** Circuit times the exit with `setTimeout` and swaps animation classes from a
  `useMedia` hook. Here `@starting-style` plus `display`/`overlay` transitions with `allow-discrete`
  fade the modal (and its box-shadow backdrop, circuit's Firefox workaround) in and out over 300ms,
  sliding up instead below 480px.
- **Scroll lock** is a scoped `:global(html):has(.base[open]) { overflow: hidden }` instead of
  circuit's `useScrollLock`, which fixes the body in place. It only applies while this component's
  dialog is open. Swipe-down-to-close isn't ported.
- 14 unit tests (jsdom has no `showModal`, so it is stubbed). Compared in Chrome with
  circuit.sumup.com at 1000px and 375px: the 420px width (viewport minus 80px on mobile), 16px radius,
  24px/16px padding, the 48px close button 8px/4px from the corner, the centred headline, the
  side-by-side buttons with a 16px gap and the stacked full-width ones with 12px, and focus on the
  secondary action match. Text is 1px smaller (the v12 tokens, see Phase 0.1). Checked the exit fade,
  the mobile slide, Escape, backdrop clicks, `preventClose`, focus return, dark mode and the docs page.

### 2026-11-01 — NotificationBanner ✅

`NotificationBanner` is atomic in `src/lib/components/`, with tests, stories, an `*.mdx` page and an
index export. Migrated against circuit's `origin/main` (the local checkout is 16 commits behind),
which includes #4003: the action takes any Button variant and defaults to `primary`.

- **API:** `variant` (`system` | `promotional`), `headline` (an `h2`), `body`, `isVisible`, and
  `onClose` plus `closeButtonLabel`, as in circuit. **Deviations:** the `action` is
  `{ label, variant?, href?, target?, rel?, onclick? }` instead of Button props, and renders a link or
  a button styled as circuit's size `s` Button. The `image` is `{ src, alt, width?, align? }`;
  circuit's `illustration` option needs `@sumup-oss/illustrations` and is left out.
- **No measuring in JavaScript.** Circuit measures the height to animate dismissing; here the
  wrapper transitions `grid-template-rows` (200ms, as in circuit) with opacity and `visibility`. The
  image's width and alignment are inline styles rather than custom properties.
- The banner switches to its single-row layout with a container query above 960px, as in circuit.
  The story image is circuit's `illustration-update.svg`, copied to `src/stories/assets/`.
- 13 unit tests. Compared in Chrome with circuit.sumup.com at 700px and 1200px wide: the box, the 16px
  radius, background, headline, body, action, image and close button positions match in both
  layouts, as do the secondary and tertiary actions; the text is 1px smaller (the v12 tokens, see
  Phase 0.1). Checked dark mode and that dismissing collapses to 0 and showing again restores it.
- **Follow-up:** the same upstream range changes `ListItem` and `ListItemGroup`, which are marked in
  sync below.

### 2026-11-01 — NotificationInline ✅

`NotificationInline` is atomic in `src/lib/components/`, with tests, stories, an `*.mdx` page and an
index export.

- **API:** `variant`, `body`, `isVisible`, `iconLabel`, and `onClose` plus `closeButtonLabel` (the
  close button shows only when both are set), as in circuit. **Deviations:** circuit's `headline`
  takes a string or `{ label, as }`; here `headline` is a string and `headlineAs` picks h2–h6
  (default h3). The `action` is `{ label, href?, target?, rel?, onclick? }` and renders a link or a
  button, both styled as circuit's tertiary size `s` Button. The `TIMEOUT` static isn't exported.
- **No measuring in JavaScript.** Circuit's `useCollapsible` measures the content height to animate
  dismissing. Here the wrapper transitions `grid-template-rows` from `1fr` to `0fr` together with
  opacity and `visibility`, so a hidden notification is out of the tab order.
- The v2 24px `info`, `confirm`, `notify` and `alert` icons and the 16px `close` icon are inlined.
  The close button keeps the button content's 24px minimum, so like circuit's it is 32×32.
- 15 unit tests. Compared in Chrome with circuit.sumup.com: padding, the 12px radius, backgrounds,
  icon and text positions and the close button match; the text is 16px against circuit's 17px (the
  v12 tokens, see Phase 0.1). Checked the variants in dark mode, and that dismissing collapses the
  height to 0 and showing again restores it.

### 2026-11-01 — Tabs ✅

Circuit's `Tabs`, `TabList`, `Tab`, `TabPanel` and `useTabState` are one atomic `Tabs` in
`src/lib/components/`, with tests, stories, an `*.mdx` page, and `Tabs` plus the `TabItem` type
exported.

- **API:** `items` of `{ id, tab, panel?, href? }`, `stretched`, `as` (`tablist` | `navigation`),
  `onTabChange`, and rest props on the element with the `tablist`/`list` role (for `aria-label`).
  **Deviation:** circuit's `initialSelectedIndex` is a bindable `selectedId`, which also covers the
  controlled case circuit needs the subcomponents for. The subcomponents and `useTabState` aren't
  exported; `tab` is a string, and `trailingComponent` waits for TierIndicator (Phase 9).
- **No measuring in JavaScript.** Circuit positions its sliding underline from `offsetLeft` and
  `offsetWidth` (with a retry loop until the list has a width) and sets `--tab-list-width` for
  stretched tabs. Here the underline is anchored to the selected tab with CSS anchor positioning (a
  per-instance `anchor-name`, so two tab lists don't share an anchor) and transitions `left`/`right`;
  browsers without anchor positioning get circuit's static `::after` underline. Stretched tabs are
  `flex: 1 1 0`. JavaScript remains for the scroll fades and for scrolling the selected tab into view
  on mount, as in circuit.
- **Keyboard:** left and right arrows select and focus the neighbouring tab without wrapping, down
  moves focus into the panel (circuit's behaviour). `Home` and `End` were added; circuit's docs
  mention them but its hook doesn't implement them.
- **Navigation:** `as="navigation"` renders a `nav` with `role="list"`/`listitem`, `aria-current` on
  the selected link and no panels. Stretching applies to these too; circuit's stretch rules only
  target `[role="tab"]`, so its navigation tabs never stretch.
- 12 unit tests. Compared in Chrome with circuit.sumup.com: tab positions, the 24px gap, the 3px
  underline 11px below the tab and its width match at rest and after selecting a tab; the text is 14px
  against circuit's 15px (the v12 tokens again, see Phase 0.1). Checked the scroll fade, the
  auto-stretch of three tabs below 480px, the navigation variant in dark mode, and that the underline
  animates.

### 2026-11-01 — Skeleton, Timestamp and SkipLink ✅

Three new atomic components in `src/lib/components/`, each with tests, stories, an `*.mdx` page and
an export.

- **Skeleton + SkeletonContainer.** Same contract as circuit: the container sets `aria-busy` and
  `inert` while `isLoading`, and every `Skeleton` inside turns into a pulsing placeholder the size of
  its content (`circle`, `as`). Circuit's React context is Svelte context under the string key
  `svircuit:skeleton`, so neither file imports the other. `inert` is passed as `isLoading ||
undefined`, because without a DOM `inert` property (jsdom) Svelte writes `inert="false"`, which
  still makes the section inert.
- **Timestamp, native instead of Temporal.** Circuit depends on `temporal-polyfill` and
  `@sumup-oss/intl`; ours uses `Date`, `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat`. Same
  props (`datetime`, `variant`, `formatStyle`, `includeTime`, `formattingLocale`), same unit
  intervals, the server renders the absolute value and the relative one takes over on mount.
  **Deviations:** `datetime` must include an offset (`…+01:00[Europe/Berlin]`); circuit also accepts
  a bare wall time with a zone. The zone is optional here, and the `datetime` attribute is the input
  without the bracket rather than Temporal's normalized form. Months and years are fixed 30 and 365
  days, so the `auto` cut-off and month rounding can differ from circuit by a day or two near the
  boundary. `formattingLocale` defaults to the user's locale (we have no I18nProvider).
- **SkipLink** inlines Anchor's link styles plus circuit's visually-hidden-until-focus CSS. Verified
  in Chrome: off-screen at rest, at the top left with the `bg-accent` background after one Tab.
  SideNavigation still inlines its own copy; keep the two in step.
- 25 unit tests. Checked in Chrome in light and dark mode, including the docs pages.

### 2026-10-27 — Hamburger added ✅

New atomic `Hamburger` in `src/lib/components/`, exported from the index, ported from v12 and
measured against circuit.sumup.com: 46×46px at size `m` (11px padding around a 24px icon), `bg-subtle`
circle, `fg-normal` lines at 22px, 14px and 18px, focus outline 2px offset by 2px.

- **Props:** `isActive`, `activeLabel`, `inactiveLabel`, `size` (`s` | `m`), plus any button
  attribute. The label is the accessible name and a `title`, like CloseButton (circuit shows a
  Tooltip, which we don't have). The `aria-current`, `aria-pressed` and `aria-expanded` highlight from
  circuit's NavigationButton is kept.
- **Deliberate deviation:** the morph into a close icon is driven by `isActive`. In v12 it only
  triggers on `aria-pressed="true"`, which the component no longer sets, so on circuit.sumup.com it
  never morphs and only the label changes. We follow the documented behavior ("Morphs into a close
  icon when active") without adding `aria-pressed`, since the changing label already conveys the
  state.
- Circuit's legacy `kilo`/`mega` sizes and its dev-time label errors are left out; the labels are
  required props.
- The SideNavigation story now opens the modal with a Hamburger, as circuit's does.
- 6 unit tests. Verified in Chrome: identical computed styles at rest, the X after a click, and in
  the SideNavigation story it opens the drawer, resets after Escape, and hides from 1024px.

### 2026-10-27 — SideNavigation migrated to the v12 design ✅, SecondaryNavigation deprecated

Circuit v12 rebuilt its navigation ([#3821](https://github.com/sumup-oss/circuit-ui/pull/3821),
"Revamp navigation components"). The first pass today ported the pre-v12 icon rail plus secondary
panel; it was replaced with the v12 design after a side-by-side check against circuit.sumup.com.

One `SideNavigation` in `src/lib/stories/` replaces the Svelte 4 duplicate at
`src/lib/SideNavigation.svelte` (deleted, with its old story), an unused Svelte 5 draft at the same
path, and `SecondaryNavigation` (kept, marked `@deprecated`). Everything is inlined.

- **API** follows v12: `groups` of `{ id, label, hideLabel?, items }`, `label` (the modal's name),
  `closeButtonLabel` (default `Close`), `isLoading`, `skipNavigationHref`/`skipNavigationLabel` and a
  `logo` snippet. Circuit's `isOpen`/`onClose` is a bindable `open` plus `onclose`, like Popover.
  Exported types: `NavigationGroup`, `PrimaryNavigationItem`, `NavigationItem`.
- **Items:** a primary item needs `icon` and `activeIcon` and has either an `href` or
  `secondaryItems` (encoded as a union, as in circuit). Secondary items open in a collapsible list,
  expanded initially when the item is active. Active items are bold; external links get a 16px icon
  and `externalLabel` as their description. Items without `href` render as buttons.
- **Desktop (from 1024px):** a fixed 240px panel with a sticky logo and fade-outs at the top and
  bottom. It sets `--side-navigation-width` on the document for the page to offset its content.
- **Mobile (below 1024px):** a native modal `<dialog>`, 80vw up to 300px, translucent with a blur,
  sliding in from the left. Escape, the round close button (top left), a click outside, and any link
  close it. Toggling an accordion doesn't. Page scroll is locked with `html:has(...)`. The modal only
  opens below 1024px, so a stale `open` on desktop never makes the page inert.
- **Inlined instead of composed:** the skip link (SkipLink isn't ported) and the loading
  placeholders (Skeleton isn't ported; `isLoading` sets `aria-busy`).
- **Arrow keys** move focus between the primary items across groups, and within each secondary
  list, wrapping around like circuit's `useFocusList`.
- **Deviations:** no ComponentsContext for a router link (SvelteKit handles plain anchors); the
  external description is a sibling of the link rather than inside it, so it isn't read twice; the
  logo wrapper isn't rendered without a `logo`.
- **Icons:** Payouts, Invoice, Items, Bookings, Profile and Settings (plus filled variants) were
  added to `src/lib/icons/` for the story, 24px only, written with runes.
- **Lint:** `svelte/no-navigation-without-resolve` is off for `src/lib/**/*.svelte`, as library
  components render hrefs that consumers resolve.
- 15 unit tests (jsdom has no `showModal`, so it is stubbed). Compared in Chrome against
  circuit.sumup.com at 1440px and 390px with the same content: row heights (36px), indents, icon
  sizes and positions match. **Text is about 1px smaller and corners 2px tighter because our tokens
  predate v12** (see the Phase 0.1 note).

### 2026-10-27 — Popover migrated ✅

Still built on the Popover API and CSS anchor positioning, not Floating UI. The four gaps from the
follow-up list are closed, plus a few that turned up on the way.

- **Close button**, as circuit inherits from Dialog: top right, `closeButtonLabel` (default `Close`,
  circuit's Dialog default) and `hideCloseButton`. Its markup and CSS are inlined from CloseButton
  (tertiary, size `m`), the same as CardHeader and Tag.
- **Placements** `left-start`, `left-end`, `right-start` and `right-end`. The union is exported from
  the module script as `Placement`.
- **`fallbackPlacements`** maps each placement to a `@position-try --popover-<placement>` rule and
  passes the list through `--popover-try-fallbacks`, so the mobile sheet can still set
  `position-try-fallbacks: none`. A fallback replaces every margin, so each rule restates its offset.
  **Deliberate deviation:** without the prop we keep flipping to the opposite side. Circuit's default
  is `['top', 'right', 'left']`, so its `placement="top"` popover can never fall back to the bottom.
- **`offset`** also takes `{ mainAxis, crossAxis }`. The cross offset is a `translate`, so it doesn't
  fight the animated `transform`. Limitation: it doesn't change axis when a fallback moves the popover
  from a vertical to a horizontal side.
- **Semantics:** the popover is `role="dialog"` (circuit renders a `<dialog>`), and the trigger
  snippet now also receives `aria-controls`.
- **The content scrolls instead of the popover**, so the close button stays in its corner. The open
  popover is a flex column; `display` is only set under `:popover-open`, or it would override the
  user agent rule that hides a closed popover.
- Content padding is `kilo` below 480px and `mega` above, like circuit's.
- **Bugs fixed:** a consumer `class` replaced the component's own classes, and `children` failed
  type-checking because the native type wasn't omitted.
- **DateInput** follows circuit: the close button only shows on mobile, labelled by the new
  `closeCalendarButtonLabel`, and the popover is named after the headline with `aria-labelledby`.
  Also removed a lint error there: a `children` snippet with no parameters.
- 13 unit tests cover the wiring, offsets, fallbacks, close button and class merging. jsdom has no
  Popover API, so opening, light dismiss and positioning were verified in Chrome: the close button
  and Escape close it and return focus to the trigger, `right-start` is 8px off and top-aligned, the
  cross offset is exact, the fallback lands on the left, all 12 `@position-try` rules survive Svelte's
  compiler, and DateInput has no close button on desktop and one on mobile that doesn't overlap
  "next month".

### 2026-10-27 — Calendar re-synced ✅, Avatar removed

- **Avatar was ported and then removed on request** before it was finished. Nothing of it is left in
  the code; the Phase 5 item stays open.
- **Calendar** was listed as in sync but had drifted in four places, now fixed:
  - The month buttons used the native `disabled` attribute, so pressing "previous" until the minimum
    month disabled the button under the user and dropped keyboard focus to the page. They now use
    `aria-disabled` and swallow the click, like circuit's buttons. Verified in the browser: focus
    stays on the button.
  - Clicks on disabled days now also call `stopImmediatePropagation`, as circuit does.
  - The month headline moved from the legacy `--cui-typography-headline-four-*` tokens and a literal
    `-0.03em` letter spacing to circuit's Headline `s` (18px / 22px, `--cui-letter-spacing`). This
    is a visible change: the line height drops from 24px to 22px.
  - The test went from one snapshot to a port of circuit's suite (23 tests): navigation, the keyboard
    grid, selection, ranges, min/max, modifiers, and the new focus behaviour. "Today" is pinned with
    `vi.useFakeTimers({ toFake: ['Date'] })`, which leaves `requestAnimationFrame` real.
- **Not ported, deliberately:**
  - Circuit throws in development when a `modifiers` key isn't an ISO date. With our string dates an
    invalid key simply never matches.
  - When `numberOfMonths` changes, circuit restarts the view at the focused date; we keep the first
    visible month.
- **Open decision — localized default labels.** Circuit translates the default `prevMonthButtonLabel`
  and `nextMonthButtonLabel` into 42 locales through a shared i18n layer, and does the same for other
  components. Ours are English-only, as are DateInput's. This is cross-cutting like 0.2, so it wasn't
  added to one component. If it is ported, note that circuit's `findSupportedLocale` checks
  `locale.length === 5` on the whole argument rather than on each entry, so an array of locales takes
  the prefix-match path.
- Testing note: Playwright refuses to click an `aria-disabled` element; use `click({ force: true })`.

### 2026-10-26 — Phase 5: Image ✅

- **Image** is in `src/lib/components/` with a unit test, stories, an `*.mdx` page and an export. A
  straight port: required `src` and `alt`, `width: 100%; height: auto`, native attributes such as
  `loading`, `srcset` and `width`/`height` passed through, and `alt=""` kept for decorative images.
- **The stories use an inline SVG data URI**, not circuit's `sumup-tablet-insights.jpg`. That photo
  is a 568KB SumUp brand asset with unclear licensing, and we have no Storybook static folder to put
  it in.
- **Fixed in AspectRatio on the way:** its child rule and Image's `.base` had equal specificity, so
  whether an image inside an AspectRatio filled the box depended on stylesheet order. The child rule
  is now `div.base > :global(*)`. Verified in the browser: Image alone renders at its intrinsic 3:2,
  inside `AspectRatio aspectRatio={1}` it fills a 600×600 box with `object-fit: cover`, and the
  AspectRatio stories still measure exactly.

**Next up: Avatar, then Skeleton and Timestamp.** _(Avatar was attempted and removed; see 2026-10-27.)_

### 2026-10-26 — Phase 5: AspectRatio ✅

- **AspectRatio** is in `src/lib/components/` with a unit test, stories, an `*.mdx` page and an
  export. Same contract as circuit: `aspectRatio` as a number, one child stretched to fill the box
  with `object-fit: cover`, nothing rendered without children, and a plain unconstrained wrapper
  without a ratio.
- **Deliberate deviation:** circuit reserves the height with the `height: 0; padding-top: N%` trick
  and rounds `1 / ratio` to a whole percent, so `16 / 9` comes out as 56% instead of 56.25%. We use
  the native `aspect-ratio` property, which is exact. Verified in the browser: 1.5, 1, 16/9 and 3/4
  measure exactly, and the child fills the box.
- Circuit clones the child to add a class; we reach it with `.base > :global(*)` instead.
- The one 404 that the first page load of a Storybook session logs is Chrome's automatic
  `/favicon.ico` request; Storybook only serves `favicon.svg`. Harmless, and unrelated to components.

### 2026-10-26 — Phase 5 started: Hr ✅

- **Hr** is in `src/lib/components/` with a unit test, a story, an `*.mdx` page and an export. It is a
  straight port: `as` renders any element, `aria-hidden` defaults to `"true"` and `"false"` restores
  the `separator` role, and the border uses `--cui-border-width-kilo` + `--cui-border-divider`.
  Verified in the browser: full width, 16px block margins, 1px divider in light (`#e7e6df`) and dark
  (`#2e2c29`).
- **Storybook's dark mode comes from the `colorScheme` global**, not `prefers-color-scheme` —
  `.storybook/preview.ts` defaults it to `light`, which sets `data-color-scheme`. To check a story in
  dark mode headlessly, append `&globals=colorScheme:dark` to the iframe URL.
- **Pre-existing, not fixed:** `svelte-check` reports every jest-dom matcher (`toHaveClass`,
  `toHaveAttribute`, …) as unknown in all test files. The matchers work at runtime via
  `vitest-setup.js`; only the types are missing from `tsconfig.json`.

**Next up: the rest of Phase 5** (AspectRatio, Image, Avatar, Skeleton, Timestamp), or Phase 0.2,
which still needs the decision.

### 2026-07-29 — Phase 4 attempted, only Pagination kept ⚠️

Pagination is done and stays. **The Table and NotificationToast rewrites were rolled back by
decision** — the code is back to the version that was there before. Read the two reasons below before
attempting either again, because a faithful port is what got reverted.

- **Pagination (4.3) ✅ with a deliberate deviation.** We took circuit's API — controlled
  `currentPage` + a required `onChange`, `ariaLabel` renamed to `label`, nothing rendered below two
  pages, `aria-current="page"` on the active page, `flex-shrink: 0` chevrons — but **not** its
  `<Select>` for large page counts. Circuit renders one `<option>` per page, which means a thousand
  pages is a thousand options and the browser stalls. We keep the windowed number list instead:
  `getPages(totalPages, currentPage)` is exported from the module script and always returns at most
  seven items (first page, a gap, the three around the current one, a gap, last page), so ten pages
  and ten million cost the same. The `totalLabel` prop is gone with the select. The old windowing bugs
  are fixed rather than deleted: the gap is now an `aria-hidden` `<span>` rather than a focusable
  `<Button>` with no handler, and the out-of-range and short-list branches are covered by tests up to
  ten million pages.
- **Table (4.1) reverted.** The data-driven `headers`/`rows` contract cost more than it bought. It
  cannot express `colspan`, `rowspan`, `tfoot`, `caption` or grouped headers at all, so a consumer
  with a non-rectangular table is stuck, and it takes markup authoring away from the consumer for no
  gain on the output — both versions emit the same native table elements. The port also came out at
  639 lines, because copying circuit's contract meant copying its dual shapes (a cell is a scalar
  _or_ an object, a row is an array _or_ `{ cells }`, a `sortLabel` is a string _or_ a function),
  each of which needs a normalization helper and pushes shape-checking into the markup.
- **NotificationToast (4.2) reverted** along with it.
- **Two principles came out of this, now in the ground rules:** the port has to be readable in one
  pass, and where a native element is already expressive the consumer should write the markup. Do not
  copy a circuit structure just because it is circuit's.

**Next up: Phase 0.2 (field foundation), which still needs the decision, or Phase 5 (new simple
components), which is independent.** Phase 2 is blocked on 0.2. Phases 4.1 and 4.2 are re-scoped
below and should not be re-attempted as originally written.

### 2026-07-29 — Phase 3 core components ✅

Every item in Phase 3 is done. 34 unit tests pass, and all the touched stories were checked in the
browser for console errors and computed values.

- **Button** now renders as an `a` when given `href` (or any element via `as`), sizes its icons again
  (the rules were commented out), uses `--cui-border-radius-kilo` at size `m`, switched the primary
  variant to the `--cui-bg-strong` family, gives tertiary flush padding, and applies the pressed
  nudge to `[aria-expanded]`/`[aria-pressed]`. Verified: size `s` 8px radius / 3px 11px padding, size
  `m` 12px / 11px 23px.
- **CloseButton** is a new atomic component, essentially circuit's IconButton with a fixed icon. It is
  exported and has stories, docs and a test.
- **Two deviations from the plan.** CardHeader and Tag were supposed to _use_ CloseButton; that would
  break the atomic rule, so their close buttons stay inlined and were synced instead. ListItemGroup
  renders ListItems, so it went to `src/lib/stories/` as a story component.
- **ListItemGroup** replaces circuit's `useState` focus tracking with `:has(:focus-visible)`. Its
  child styles need `:global()`, the same as List in Phase 1 — note the pattern
  `.item > :global(*)` for reaching into a child component's root.
- **CardHeader's API changed**: `showCloseButton` + `onClickCloseButton` → `onClose` +
  `closeButtonLabel`, both required to show the button. **Tag's `onclickRemove` is now `onRemove`**,
  with the old name kept as a deprecated alias. The Card and Tag stories were updated.
- **ProgressBar** ids come from `$props.id()`, so two bars on a page no longer collide.
- **Spinner** was rewritten for Svelte 5 and moved to `src/lib/components/`. It inherits
  `currentColor`, so a parent can recolor it. Sizes are `s`/`m`/`l` (24/32/48px verified) with the
  old `byte`/`kilo`/`giga` mapped and deprecated.
- Deleted `src/lib/CircleButton.svelte` and the old `src/lib/Spinner.svelte`. Nothing referenced
  either. `src/lib/dev/` is still there and still unreferenced.

**Next up: Phase 0.2 (field foundation), which still needs the decision, or Phase 4 (Table,
SideNavigation, NotificationToast), which is independent.** Phase 2 remains blocked on 0.2.

### 2026-07-29 — Phase 1 typography ✅

All four missing typography components ported, plus both deprecations. 30 unit tests pass, and every
size, weight and color was verified against circuit's computed values in the browser.

- **Compact**, **Display**, **List** and **Numeral** are in `src/lib/components/`, each with a unit
  test, a `*.stories.svelte` mirroring circuit's story set, an `*.mdx` page, and an export.
- Sizes verified against circuit: Compact 18/15/13px, Display 96/64/48/40px (64/48/40/40 below
  960px), Numeral 64/48/24/16px with `tabular-nums`, List on the Body scale.
- **List needed `:global()`.** Its `li`/`ul`/`ol` rules style children that the consumer passes in,
  which carry the consumer's scope, not the component's. Any future component that styles
  consumer-supplied markup (ListItemGroup, Table) will hit the same thing.
- Deprecated size aliases are implemented the same way as Body and Headline: a `deprecatedSizeMap`
  plus a `$derived`. Display maps one → l, two → m, three → m, four → s; List follows Body with
  one → m, two → s.
- `Badge` and `SubHeadline` now carry `@deprecated` JSDoc pointing at `Status` and
  `<Headline size="s">`. Neither is removed — `SubHeadline` in particular is a visible design change,
  so it needs sign-off before anything switches over.

**Next up: Phase 0.2 (field foundation, still needs the decision) or Phase 3, which is independent
of it.** Phase 2 is blocked on 0.2. _(Phase 3 was done next.)_

### 2026-07-29 — Phase 0.1 design tokens ✅

`src/lib/styles.css` only. All 16 missing shared tokens added, all 20 unit tests still pass, and the
values were verified as resolved in the browser.

- Added `--cui-icon-sizes-s/m/l/xl`, `--cui-border-radius-giga/tera/peta`,
  `--cui-spacings-yotta/ronna/quetta`, `--cui-display-xl-*`, `--cui-numeral-xl-*`,
  `--cui-letter-spacing-tight` and `--cui-z-index-side-panel`.
- **The legacy names are now `var()` aliases, not literals.** `--cui-typography-body-*` (including
  the `one`/`two`/`large` spellings) resolve to `--cui-body-*`, and both the singular
  `--cui-icon-size-*` and plural `--cui-icon-sizes-kilo/mega/giga/tera` resolve to the new t-shirt
  sizes. Components can keep using the old names; delete an alias when its last reference goes.
  Consequence: icon size tokens now compute to `rem`, not `px`.
- **Two values were synced to circuit and are visible changes.** `--cui-letter-spacing` went from
  `-0.01375rem` to `0rem` (circuit sets both letter-spacing tokens to zero), so all text is a hair
  wider. `--cui-z-index-popover` went from `30` to `1000`.
- Added a `@media (max-width: 959px)` block that scales the display sizes down, which is circuit's
  `sharedUntilGiga` set. Our stylesheet had no responsive tokens before; `Display` in Phase 1 needs
  this.
- `--cui-z-index-backdrop` and `--cui-z-index-modal` are kept but marked deprecated — circuit dropped
  both in favour of the top layer.
- Discovered on the way: there is a `src/lib/dev/` directory (`SearchInput.svelte`,
  `CloseButtonSecondary.svelte`, `CloseButtonSecondaryHiddenLabel.svelte`) that nothing exports.
  Probably scratch work; worth triaging alongside the other dead files in Phase 3.

**Next up: Phase 0.2, which is blocked on a decision about the field foundation.** If that decision
is deferred, Phase 1 (typography) is independent and can go first.

## Ground rules

- **Atomic components.** Every component in `src/lib/components/` is self-contained: it inlines the
  markup, logic and styles that circuit spreads across sub-components. Components never import other
  components.
- **Story components.** Compositions that are too large to be atomic (`ButtonGroup`, `Pagination`,
  `DateInput`) live in `src/lib/stories/` and may compose atomic components. Prefer atomic: a
  component that can inline its parts does, even where circuit composes them (SideNavigation,
  2026-11-15).
- **Native over libraries.** Popover API, CSS anchor positioning, `<dialog>`, `Intl`, container
  queries and `prefers-color-scheme` instead of JS dependencies.
- **Native authoring where the element is expressive.** Prefer letting the consumer write the markup
  through snippets over a data-driven props contract when the HTML element already says it better —
  tables being the case that settled this. A props array is right when the component has to own
  cross-cutting state, not merely to avoid children.
- **Readable in one pass.** Circuit's internals are not a target to copy. Where circuit carries
  dual-shaped props and normalization helpers for backwards compatibility, pick one shape: we have no
  consumers to keep happy. Normalize in the script and keep the markup dumb enough to read as HTML.
- **Icons are inlined** as SVG per component rather than pulled from `@sumup-oss/icons`.
- Each ported component ships with: the component, a unit test, a `*.stories.svelte`, an `*.mdx` doc
  page, an export in `src/lib/index.ts`, and a browser check of the rendered result.

## Status overview

Circuit has 74 components. We share 30 with it, 32 do not exist here yet, and 4 are our own
inventions (`Stack`, `Spacer`, `TestText`, plus the story components).

| Status         | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| In sync        | Step, TimeInput, FileInput, PhoneNumberInput, SidePanel, SidePanelProvider, ImageInput, PercentageInput, CurrencyInput, ColorInput, Select, Input, SearchInput, Selector, SelectorGroup, InputRadio, InputRadioGroup, Checkbox, CheckboxGroup, Toggle, TextArea, Toggletip, Callout, ButtonGroup, TopNavigation, ActionMenu, Dialog (circuit's Modal), Body, Headline, Hr, AspectRatio, Image, Skeleton, Timestamp, SkipLink, Tabs, NotificationInline, NotificationBanner, NotificationModal, NotificationFullscreen, Avatar, TierIndicator, SumUpLogo, Tooltip, Popover, SideNavigation, Hamburger, Anchor, Compact, Display, List, Numeral, Status, Calendar, Card, CardFooter, CardHeader, Button, CloseButton, Tag, ListItem, ListItemGroup, ProgressBar, Spinner, Pagination |
| Minor drift    | DateInput                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Major drift    | Table, NotificationToast                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Dead / removed | ~~CircleButton~~ (deleted), SubHeadline, SecondaryNavigation (deprecated), ~~the duplicate `src/lib/SideNavigation.svelte`~~ (deleted)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Ours only      | Stack, Spacer (no circuit equivalent; the closest relatives are in circuit's `legacy/` folder)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

Colors are fully in sync — every token in circuit's `light.ts` exists in our `styles.css`.

---

## Phase 0 — Foundations

Everything else depends on these two steps.

### 0.1 Design tokens ✅ done 2026-07-29

> **Needs a re-sync for v12 (found 2026-10-27).** About 30 shared tokens changed: body, headline,
> compact, numeral and display font sizes grew (e.g. `--cui-body-s-font-size` 0.875rem → 0.9375rem,
> `--cui-compact-s-font-size` 0.8125rem → 0.875rem), display line heights became percentages, and
> `--cui-border-radius-byte` is 10px instead of 8px. Color tokens weren't compared yet.
>
> **Global body style drifted too (found 2026-11-02).** Circuit's `base.css` sets `body` to
> `font-size: var(--cui-body-m-font-size); line-height: var(--cui-body-m-line-height)`. Ours sets
> `font-size: 1rem; line-height: 1.5rem`, so everything that inherits its text, such as the
> Checkbox label, sits 2px taller per line (24px against 22px). This is a global change, so it
> wasn't made in a component; it belongs with the token re-sync.

- [x] Add the 16 shared tokens we are missing:
      `--cui-icon-sizes-s/m/l/xl`, `--cui-display-xl-font-size`, `--cui-display-xl-line-height`,
      `--cui-numeral-xl-font-size`, `--cui-numeral-xl-line-height`, `--cui-border-radius-giga/tera/peta`,
      `--cui-spacings-yotta/ronna/quetta`, `--cui-letter-spacing-tight`, `--cui-z-index-side-panel`.
- [x] Keep the legacy names we still use as aliases of the new ones, so nothing breaks while
      components migrate: `--cui-typography-body-*` → `--cui-body-*`, `--cui-icon-size(s)-kilo/mega/giga/tera`
      → `--cui-icon-sizes-s/m/l/xl`.
- [x] Add the responsive display sizes (circuit's `sharedUntilGiga`, applied at `max-width: 959px`).
- [ ] `--cui-ty-headline-*`, `--cui-ty-sub-headline-*` and `--cui-typography-headline-*` were left as
      literals on purpose: circuit's new headline scale has different line heights, so they are not
      aliasable. They disappear when `SubHeadline` is deprecated (Phase 1) and when the last
      `--cui-typography-headline-four-*` references go (Toggletip, DateInput; Calendar is done).
- [ ] Note for later: circuit moved primary Button, selected Tag and the ProgressBar fill from
      `--cui-bg-accent-strong` to `--cui-bg-strong`. Both tokens exist here; the swap happens per
      component, not globally.

### 0.2 Field foundation ✅ decided 2026-11-02: inline, no shared module

**Decision:** no shared field module. Like every other atomic component, each form component
inlines the parts of circuit's Field it uses (wrapper, label, optional label, description,
validation hint and the `--field-input-*` size variables) in its own markup and `<style>`. The cost
is the copied CSS, kept in step by hand; the proposal below is rejected. Toggle and TextArea are
the first two built this way (see the 2026-11-02 entry).

Circuit routes every form field through `components/Field/`, which supplies one shared contract:
`label`, `optionalLabel`, `hideLabel`, `validationHint`, `invalid`, `hasWarning`, `showValid`,
`disabled`, `required`, plus a `size` (`s`/`m`) that publishes `--field-input-padding-block`,
`--field-input-padding-inline`, `--field-input-font-size`, `--field-input-line-height` and
`--field-input-border-radius` for the input to consume. It also owns validity precedence
(`disabled > invalid > hasWarning > showValid`) and merges the caller's `aria-describedby` with the
generated hint id.

We have no equivalent, so all six form components re-inline that markup and have drifted apart.

- [x] **Decide the shape.** ~~Proposal: a shared `src/lib/styles/field.css` plus a small
      `src/lib/utils/field.ts` (validity resolution, id merging).~~ Rejected: components don't
      reuse each other's code. Each field inlines what it needs.
- [ ] Fix the three a11y defects that every form component shares, as each one is migrated:
  - validation hints have no `id`, so nothing references them;
  - `ariaDescribedBy` replaces the hint id instead of merging with it;
  - a redundant `aria-label={label}` on the control overrides the visible label and drops
    `optionalLabel` from the accessible name.
- [ ] Also cross-cutting: circuit moved from ring-style `box-shadow: 0 0 0 1px` borders to real
      `border: 1px solid` plus an inset focus shadow. Our fields still use rings, so they sit ~2px
      smaller than circuit's.

---

## Phase 1 — Finish typography ✅ done 2026-07-29

- [x] **Compact** — like Body but denser, for tables and dense UI. Sizes `s`/`m`/`l`, weights
      `regular`/`semibold`/`bold`, same color set as Body.
- [x] **Display** — marketing title in the SumUp Black display typeface. Sizes `s`/`m`/`l`/`xl`,
      renders as any heading element. Defaults to the `black` weight at `xl` and `bold` elsewhere.
- [x] **List** — ordered and unordered lists, sizes inherited from Body, nesting supported.
- [x] **Numeral** — numbers with tabular figures, sizes `s`/`m`/`l`/`xl`, weight tied to the size.
- [x] **Deprecate Badge.** JSDoc `@deprecated` added pointing at `Status`, with the color mapping
      (success→confirm, warning→notify, danger→alert) recorded. The component still works as before.
- [x] **Deprecate SubHeadline.** JSDoc `@deprecated` added pointing at `<Headline size="s">`. Not a
      drop-in swap — ours is uppercase, Headline `s` is mixed case — so nothing has been switched over
      yet. Needs design sign-off, and the `--cui-ty-sub-headline-*` tokens go away with it.
- [ ] Follow-up: `Compact` should replace the hand-rolled dense typography in `Table`, `ListItem` and
      the form field labels when those are migrated (Phases 2–4).

---

## Phase 2 — Sync the existing form fields ✅ done 2026-11-03

Do these after 0.2, in this order — `SearchInput` is a wrapper over `Input` upstream.

### 2.1 Input — major drift (L) ✅ done 2026-11-03

- [x] Add `size: 's' | 'm'` via the `--field-input-*` variables (the largest gap; nothing scales today).
- [x] ~~Add `as: 'input' | 'textarea'`~~ — not ported: TextArea is its own component.
- [x] Add `passwordManagerIgnore` (five `data-*-ignore` attributes) and declare `readOnly` properly.
- [x] Replace `textAlignRight?: boolean` with circuit's `textAlign: 'left' | 'right'`.
- [x] Pass arguments to the prefix/suffix snippets — circuit's `renderPrefix` receives
      `{ className, value }` and `renderSuffix` receives `{ className }`.
- [x] Typography is off by one step in both directions: input text should be `body-m` (we use `body-s`),
      label and hint should be `body-s` (we use `body-m`).
- [x] Clean up the `<style>` block — `.wrapper`, `.prefix`/`.suffix` and `.validation-hint-invalid` are
      each defined two or three times, and `.icon` is unused.

### 2.2 Select — major drift (M) ✅ done 2026-11-03

- [x] Add `options: SelectOption[]` and `placeholder` (renders a leading empty `<option>` when nothing
      is selected; without it there is no "no selection" state). `hasWarning`/`showValid` are
      deliberately absent upstream, so those are not gaps.
- [x] `label` should be required (ours defaults to `''`), and `name` must not default to `'select'` —
      two selects on one page collide today.
- [x] The declared `suffix` snippet is never rendered. Either wire it up or drop it.
- [x] Move `size` onto the wrapper variables instead of per-element `class:s`/`class:m`, which
      currently leaves font size and border radius fixed.
- [x] Center the chevron with `top: 50%; translateY(-50%)`; the pressed state drops the translate today,
      so it visibly jumps.
- [x] Remove `min-width: max-content` (lets a long option push the select past its container) and fix
      the disabled hint color (`fg-subtle-disabled`, not `fg-danger-disabled`).

### 2.3 SearchInput — major drift (M) ✅ done 2026-11-03

- [x] Rebuild ~~as a thin wrapper over~~ by inlining the fixed `Input`, which restores `validationHint`, `invalid`,
      `hasWarning`, `showValid`, `optionalLabel`, `required`, `readOnly` and `size` in one move.
- [x] The clear button has **no accessible name** — `aria-labelledby="on clear"` points at nothing.
      Replace with `aria-label={clearLabel}` and add the `clearLabel` prop.
- [x] Add `type="button"`; it submits the enclosing form today.
- [x] Refocus the input after clearing, and hide the clear button when `disabled` or `readOnly`.
- [x] Rename `onClearClick` to `onClear` and stop mutating `value` internally.
- [x] Use a 24px search icon (ours is 16px in a 48px box) and add the `::-webkit-search-*` appearance
      reset — Chrome and Safari draw their own clear button next to ours today.

### 2.4 InputRadioGroup — major drift (M/L) ✅ done 2026-11-02

- [x] Add the `options` array API so the group renders its radios and propagates `name` (auto-generated),
      `value`/`defaultValue`, `disabled` and `required`. None of those reach the inputs today.
- [x] The declared `description` prop is unused, and `validationHint` is missing from the `Props`
      interface (it only type-checks through the index signature).
- [x] Wrap the validation hint in `role="status" aria-live="polite"` — the only field of ours without it.
- [x] Add the options container's `display: flex; flex-direction: column; gap: var(--cui-spacings-bit)`.
- [x] Return nothing for an empty options array; omit `aria-invalid`/`aria-required` when falsy.

### 2.5 Checkbox — minor drift (S) ✅ done 2026-11-02

- [x] Add `align: 'center' | 'start'` and default to `start` like circuit, so the box aligns to the
      first line of a multi-line label. Ours hardcodes a non-reactive `center`. **Done as circuit's
      Checkbox does it:** always `start`; `align` only exists on circuit's private CheckboxInput.
- [x] Fix disabled + checked: the `{#if}` chain renders no SVG at all, so the box fills with color but
      shows no checkmark.
- [x] Stop spreading `{...rest}` onto the checked `<svg>` — `name` and `value` leak into the markup.
- [x] Swap `--cui-bg-accent-strong` for `--cui-bg-strong`, use `--cui-border-radius-bit` and
      `--cui-border-width-kilo` instead of literal `3px`/`1px`, and drop the 2px icon padding.
- [x] Remove the dead `import type { Action }`.

### 2.6 InputRadio — minor drift (S) ✅ done 2026-11-02

- [x] Give the visually hidden description an `id` and merge it into `aria-describedby`. Today the
      description is duplicated in the DOM and invisible to assistive tech.
- [x] ~~Add `align`~~ (not ported; circuit forces `start`), make `name` optional so the group can inject it, and drop
      our invented per-radio `invalid` prop in favour of inheriting from the group's fieldset.
- [x] Fix the circle geometry: label padding `1.25rem` (not 26px), outer circle `1.25rem` (not 18px),
      inner dot computed from the size (10px at 5px, not 10px at 4px).

---

## Phase 3 — Sync the core components ✅ done 2026-07-29

### 3.1 Button + CloseButton (M) ✅ done 2026-07-29

- [x] Add `as`/`href` so a Button can render as an anchor; ours is always a `<button>`.
- [x] The `.leading-icon`/`.trailing-icon` sizing rules are **commented out**, so icons render at
      intrinsic size instead of the enforced 16/24px.
- [x] Port **CloseButton** as its own component. Button, CardHeader, Tag and NotificationToast each
      inline their own copy today.
- [x] Reconcile our extra `compress` and `hideLabel` props — `hideLabel` is how old circuit did
      icon-only buttons; current circuit uses a separate `IconButton`. **Kept both**: `hideLabel` is
      our IconButton. Nothing uses `compress` any more since the Pagination rewrite — it is a
      candidate for removal.
- [x] Size `m` should use `--cui-border-radius-kilo` (we use `byte`), disabled primary should use
      `--cui-bg-accent-strong-disabled` (we use `--cui-bg-highlight-disabled`), and tertiary needs
      `padding-inline: 0`.
- [x] Apply the pressed-content nudge to `[aria-expanded="true"]` and `[aria-pressed="true"]`, not just
      `:active`, so toggle buttons don't look flat.
- [x] Delete `src/lib/CircleButton.svelte` — Svelte 4 syntax, unexported, superseded by CloseButton.

### 3.2 CardHeader (M) ✅ done 2026-07-29

- [x] Move to circuit's API: `onClose` + `closeButtonLabel` instead of `showCloseButton` +
      `onClickCloseButton`.
- [x] Replace the ~90 lines of inlined close-button CSS with the CloseButton from 3.1. **Done
      differently:** the CSS is now ~25 lines matching CloseButton, but stays inlined — importing the
      component would break the atomic rule.
- [x] Add the `no-headline` class that right-aligns the button when there is no headline.
- [x] Fix `padding-right: calc(-1 * var(--cui-spacings-mega))` — negative padding is invalid and does
      nothing.

### 3.3 ListItem + ListItemGroup (M) ✅ done 2026-07-29

- [x] Apply typography that circuit applies automatically: label `body m`, details `body s subtle`,
      trailing label `body m semibold`. Ours passes snippets through unstyled.
- [x] Wrap the `details` snippet in its `.details` container (the trailing path already does, so the two
      are inconsistent) and add `gap: var(--cui-spacings-bit)` to `.main` and `.trailing`.
- [x] Add `.base:disabled *` so child text dims with the item.
- [x] Drop the redundant `role="button"` and stop passing `disabled` when the element is a `div`/`a`.
- [x] Port **ListItemGroup**: `variant` plain/inset, `items`, `label`, `hideLabel`, `details`, and focus
      tracking for the focused/selected row. It renders ListItems, so it is a story component in
      `src/lib/stories/`; the focus tracking is `:has(:focus-visible)` instead of circuit's JS state.

### 3.4 Tag (S/M) ✅ done 2026-07-29

- [x] Rename `onclickRemove` to `onRemove` — not a Svelte idiom difference, a real divergence.
- [x] The focus-visible class is **inverted**: `class:focus-visible={!onclick}`. Interactive tags lose
      their focus ring; static ones get a rule they can't use.
- [x] Replace the ~150 lines of inlined remove-button CSS with CloseButton
      (`variant={selected ? 'primary' : 'secondary'}`, `size="s"`). **Done differently:** kept inlined
      for the same reason as CardHeader; the tokens and the icon size were synced instead.
- [x] Make the element choice reactive — it is computed once with `$state` at init, so it won't update
      if `href` or `onclick` change.
- [x] Selected background: `--cui-bg-strong`, not `--cui-bg-accent-strong`.

### 3.5 ProgressBar (S) ✅ done 2026-07-29

- [x] The loop selector `[data-loop]` matches even when the value is `"false"`, so the loop animation is
      always on. Use `[data-loop="true"]`.
- [x] Label typography should be `--cui-body-s-*`; use `gap: var(--cui-spacings-byte)` instead of a
      margin on the label.
- [x] Fill color `--cui-bg-strong`.
- [x] Derive `id` from `$props.id()` — it defaults to the literal `'progress-bar'`, so two bars on a page
      share an id. Use `aria-labelledby` alone, drop the duplicate `aria-label`, make `label` required,
      and spread rest props onto the wrapper.

### 3.6 Spinner (S) ✅ done 2026-07-29

- [x] Rewrite in Svelte 5 (`export let` today, no rest props) and move it to `src/lib/components/`.
- [x] Sizes are on the removed API (`byte`/`kilo`/`giga`) — move to `s`/`m`/`l`. Pixel values already
      match, so this is API surface only.
- [x] Use `currentColor` instead of the hardcoded `--cui-fg-accent`, so parents can recolor it.
- [x] Export it from `index.ts`.

---

## Phase 4 — The three big ones

Attempted 2026-07-29. Pagination landed; the Table and NotificationToast rewrites were rolled back.
See the progress log entry for that date.

### 4.1 Table — on hold, needs re-scoping ⚠️

**Do not re-attempt the data-driven rewrite.** It was written, reviewed and reverted: the
`headers`/`rows` contract cannot express `colspan`, `rowspan`, `tfoot`, `caption` or grouped headers,
it takes markup authoring away from the consumer for no change in the rendered output, and the port
came out at 639 lines because circuit's dual-shaped props each need a normalization helper. The
wrapper components (`Table`, `THead`, `TBody`, `TR`, `TD`, `TH`) stay for now.

Two questions need answering before any further work, because they decide the shape of everything
else:

- [ ] **Where does sorting live?** It is the one feature that needs a single owner of the row order,
      and it is the reason circuit went data-driven. Options: keep the wrappers and have `Table` own an
      optional sort state that the consumer reads through a snippet parameter; expose a sort helper
      the consumer calls itself; or accept that sorting is out of scope and leave it to the consumer.
- [ ] **Do the wrappers stay six components?** Six components to render one table is the pattern the
      atomic rule exists to avoid, but each file is short and readable, which is the pattern the
      rewrite failed on. A middle option is one `Table` that takes snippet children and styles the
      cells through `:global()`, so the consumer still writes `tr`/`td` but there is one file.

These fixes are worth doing on the current wrappers regardless of the outcome above, and are
independent of each other:

- [ ] **The mobile media query is inverted** — `Table.svelte` uses `min-width: 767px` where circuit uses
      `max-width: 767px`, so horizontal scrolling doesn't work on mobile. Smallest, highest-value fix
      on this list.
- [ ] `TH`'s `fixed` is a hardcoded `let fixed = true`, so every header is sticky instead of only the
      first column.
- [ ] Row interaction: `tabIndex`, Enter/Space activation and the focus ring belong on `tr`. Ours are on
      `tbody`, so they never trigger.
- [ ] Rename `borderCollapse` → `borderCollapsed`, `isScrollable` → `scrollable`; fix
      `--cui-spacings-bit` used where `--cui-border-radius-bit` was meant; move typography to `body-s`
      and borders to `--cui-border-width-kilo` + `--cui-border-divider`.
- [ ] Make `condensed` cascade from the table instead of being repeated on every cell — the one piece
      of consumer pain the rewrite did fix.
- [ ] The scroll-following head does not need JavaScript. Circuit tracks `scrollTop` and translates the
      `thead` because sticky table headers were unreliable when it was written; `position: sticky` on
      the header cells does it natively today. Caveat: sticky headers and `border-collapse: collapse`
      are unreliable together, so it interacts with `borderCollapsed`.

### 4.2 NotificationToast — on hold ⚠️

Reverted together with the Table. The audit below still describes real gaps, but the same two
principles apply: keep it readable, and don't adopt circuit's provider structure just because it is
circuit's. Worth deciding first whether the toasts stay a module-level `$state` array with an
`addToast` function — which is a perfectly good Svelte idiom and simpler than a provider — and only
port the parts that are about behaviour and looks rather than architecture.

- [ ] Position support (`bottom` | `top` | `top-right`), rendered in the top layer via the Popover API.
      Ours is pinned to the bottom.
- [ ] Add `onClose` and `isVisible`, and drive the enter/exit animation — our CSS declares the
      transitions but nothing changes the values, so only the `animate:flip` reorder animates.
- [ ] Rename `timeout` → `duration` with circuit's 6000 ms minimum, and allow a toast to persist (ours
      always schedules dismissal).
- [ ] Drop our `dismissible` prop (circuit always renders the close button), make `iconLabel` a string,
      and mark the close button `aria-hidden` with `tabindex="-1"`.
- [ ] Restyle: filled variant backgrounds (`--cui-bg-subtle`/`-success`/`-warning`/`-danger`) with
      `--cui-border-radius-kilo` and no border, instead of our elevated bordered card.
- [ ] Open question, deferred: circuit's `ToastProvider` + `useToast`. Only port it if the module-level
      store turns out to be the thing blocking something.

### 4.3 Pagination (M) ✅ done 2026-07-29

- [x] ~~Port `PageSelect`~~ — **intentionally not ported.** Circuit renders one `<option>` per page,
      so a large `totalPages` freezes the browser. Our windowed list stays, and `totalLabel` with it.
- [x] Move to `onChange(page)` + required `label` instead of mutating bindable `currentPage`/`totalPages`;
      rename `ariaLabel` → `label`.
- [x] Render nothing when `totalPages < 2` (we render a lone page "1").
- [x] The `…` separator is a focusable `<Button role="link">` with no handler and no `aria-hidden` —
      keyboard users tab onto dead buttons. Now an `aria-hidden` `<span>`.
- [x] Drop `role="link"` from page buttons and set `aria-current` on the active page.
- [x] Rewrite the windowing so every input returns a bounded list: `getPages` is a pure exported
      function with four branches (all pages, near the start, near the end, in the middle) and clamps
      an out-of-range `currentPage`. Tested up to ten million pages.
- [x] Add `flex-shrink: 0` to the chevron buttons.

---

## Phase 5 — New simple components

- [x] **Hr** — semantic rule with `--cui-border-divider`. ✅ done 2026-10-26
- [x] **AspectRatio** — aspect-ratio wrapper. ✅ done 2026-10-26
- [x] **Image** — with the object-fit and loading behavior circuit ships. ✅ done 2026-10-26
- [x] **Avatar** — `variant` object/identity, sizes, initials fallback. ✅ done 2026-11-02
- [x] **Skeleton** — loading placeholder. ✅ done 2026-11-01. SideNavigation (atomic) inlines its
      own placeholder CSS for `isLoading`; keep the two in step.
- [x] **Timestamp** — relative and absolute formatting via `Intl.RelativeTimeFormat`. ✅ done 2026-11-01

---

## Phase 6 — New form components

- [x] **TextArea** — ~~built on `Input as="textarea"` from 2.1~~ its own component with Input's
      and Field's CSS inlined. ✅ done 2026-11-02
- [x] **Toggle** — switch with label and description. ✅ done 2026-11-02
- [x] **CheckboxGroup** — options array, shared validation. ✅ done 2026-11-02
- [x] **Selector** and **SelectorGroup** — card-style radio/checkbox. ✅ done 2026-11-02
- [x] **ColorInput**
- [x] **CurrencyInput** — locale-aware, `Intl.NumberFormat`. ✅ done 2026-11-15
- [x] **PercentageInput** ✅ done 2026-11-15
- [x] **PhoneNumberInput** — country code select plus subscriber number. ✅ done 2026-11-15
- [x] **ImageInput** — upload with preview and clear. ✅ done 2026-11-15
- [x] **FileInput** — dropzone or button, file list with upload states. ✅ done 2026-11-19

Also here: **DateInput** ~~is missing `defaultValue` and `autoComplete="bday"` from the original
port~~ ✅ 2026-11-15: `autocomplete="bday"` now also sets `bday-day`, `bday-month` and `bday-year` on
the segments, as circuit does, so browsers can autofill them; DateInput got its first tests.
`defaultValue` isn't ported: the bindable `value` is the initial value, the one prop shape.
`closeCalendarButtonLabel` was added with the Popover migration on 2026-10-27.

---

## Phase 7 — Notifications

- [x] **NotificationInline** ✅ done 2026-11-01
- [x] **NotificationBanner** ✅ done 2026-11-01
- [x] **NotificationModal** ✅ done 2026-11-01
- [x] **NotificationFullscreen** ✅ done 2026-11-01
- [x] **Callout** (experimental upstream) ✅ done 2026-11-02

---

## Phase 8 — Navigation

- [x] **SkipLink** ✅ done 2026-11-01. SideNavigation inlines one; keep the CSS in step.
- [x] **Hamburger** ✅ done 2026-10-27
- [x] **Tabs** (Tab, TabList, TabPanel inlined into one atomic component) ✅ done 2026-11-01
- [x] **TopNavigation** (+ utility links) ✅ done 2026-11-02
- [x] **SidePanel** (+ SidePanelProvider) ✅ done 2026-11-15
- [x] **SideNavigation rewrite** ✅ done 2026-10-27 (see the progress log). Still open: removing the
      deprecated SecondaryNavigation. The secondary link `tier` is dropped: circuit removed it in
      the navigation revamp (#3821).

---

## Phase 9 — Overlays, brand and the tail

- [x] **Tooltip** ✅ done 2026-11-02
- [x] **ActionMenu** ✅ done 2026-11-02
- [x] **Modal** — not ported as its own component; our `Dialog` is circuit's Modal on the native
      `dialog` (see the 2026-11-02 entry) ✅ done 2026-11-02
- [x] **Step** (under review upstream) ✅ done 2026-11-26
- [x] **SumUpLogo** ✅ done 2026-11-02
- [x] **TierIndicator** ✅ done 2026-11-02
- [ ] **Carousel** + **CarouselPagination** (under review upstream)
- [ ] **ComparisonTable** (brand, large)
- [ ] **AutocompleteInput** (experimental upstream)
- [x] **TimeInput** (experimental upstream) ✅ done 2026-11-26

---

## Smaller follow-ups

- [x] **Popover** — no close button (circuit inherits Dialog's), no configurable `fallbackPlacements`
      (ours are hardcoded in CSS), `offset` takes a number rather than `{ mainAxis, crossAxis }`, and the
      placement union omits `left-start`/`left-end`/`right-start`/`right-end`. ✅ done 2026-10-27
- [x] **Toggletip** — `action` should accept the full Button prop set (`destructive`, `disabled`,
      `isLoading`), not our narrow `{ label, href, target, onclick, icon }`. ✅ done 2026-11-02
- [x] **ButtonGroup** — add `size` (`s`/`m`) driving the gap, replace the hardcoded `1rem` gap with
      `--cui-spacings-kilo`, drop the extra `margin-top`, remove the dead `.base .secondary` rule.
      ✅ done 2026-11-02
- [x] **Dialog** — we deliberately kept our simpler API. Still worth taking from circuit: scroll lock,
      focus restore to the trigger, `hideCloseButton`, and renaming `preventClose` (it only hides the
      close button; Escape and backdrop clicks still close). ✅ done 2026-11-02 with the Modal
      decision: scroll lock added, focus restore is native, and `preventClose` now also stops Escape
      and backdrop clicks, as circuit's Modal does; `hideCloseButton` isn't ported.
- [ ] **Popover offset** — our `offset` defaults to 8, circuit's Popover has no default (0). Changing
      it moves every popover that doesn't pass an `offset` (DateInput passes 4, ActionMenu 0).
- [x] **Stack** — drops `...rest`, so no `class`/`style` passthrough, and its default is column below
      600px / row above, which makes `vertical` a no-op on mobile. ✅ done 2026-11-02: attributes
      and `class` pass through. The responsive default stays: Stack is ours only, and stories rely
      on it stacking on mobile.
- [ ] **`src/lib/stories/` is doing double duty** — `DateInput`, `ButtonGroup` and `Pagination` are
      exported as public components from `index.ts` while living in a directory named for stories.
      Consider renaming it (`src/lib/compositions/`?).
