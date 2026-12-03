<script lang="ts" module>
  import type { Snippet } from 'svelte';

  export type FileInputStatus = 'uploading' | 'success' | 'error';

  export type FileInputAction = {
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

  export type FileInputDivider = { type: 'divider' };

  const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
  const BASE = 1000;

  /**
   * Formats a file size in bytes using decimal (SI) units, e.g. `197.7 KB`.
   */
  export function formatFileSize(bytes: number, locale?: Intl.LocalesArgument): string {
    let value = Math.max(bytes, 0);
    let unitIndex = 0;
    while (value >= BASE && unitIndex < UNITS.length - 1) {
      value /= BASE;
      unitIndex += 1;
    }
    const formatter = new Intl.NumberFormat(locale, {
      maximumFractionDigits: unitIndex === 0 ? 0 : 1
    });
    return `${formatter.format(value)} ${UNITS[unitIndex]}`;
  }

  /**
   * Replaces the files of a native file input. Scripts can't edit a file
   * input's `FileList`, but they can assign a new one built with a
   * `DataTransfer`. Does nothing where `DataTransfer` is missing (jsdom).
   */
  export function setInputFiles(input: HTMLInputElement, files: File[]) {
    if (typeof DataTransfer === 'undefined') {
      return;
    }
    if (files.length === 0 && !input.files?.length) {
      return;
    }
    const dataTransfer = new DataTransfer();
    for (const file of files) {
      dataTransfer.items.add(file);
    }
    input.files = dataTransfer.files;
  }

  type FileKind = 'pdf' | 'csv' | 'spreadsheet' | 'image' | 'document' | 'zip' | 'file';

  const kindsByExtension: Record<string, FileKind> = {
    pdf: 'pdf',
    csv: 'csv',
    xls: 'spreadsheet',
    xlsx: 'spreadsheet',
    ods: 'spreadsheet',
    jpg: 'image',
    jpeg: 'image',
    png: 'image',
    gif: 'image',
    webp: 'image',
    doc: 'document',
    docx: 'document',
    odt: 'document',
    rtf: 'document',
    txt: 'document',
    zip: 'zip'
  };

  /**
   * Picks the icon of a file by its extension, or by its MIME type for images
   * with another extension. Other files get the generic file icon.
   */
  function getFileKind(name: string, type: string): FileKind {
    const extension = name.split('.').pop()?.toLowerCase() ?? '';
    return kindsByExtension[extension] ?? (type.startsWith('image/') ? 'image' : 'file');
  }

  /* Other drags, such as a link dragged into the page, can also reach the
     dropzone, so the event is only handled when it carries files. */
  function isFileDrag(event: DragEvent) {
    return Array.from(event.dataTransfer?.items ?? []).some(({ kind }) => kind === 'file');
  }

  function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as PromiseLike<unknown>).then === 'function'
    );
  }
</script>

<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<
    HTMLInputAttributes,
    'size' | 'type' | 'value' | 'children' | 'onchange' | 'files'
  > {
    /**
     * A clear and concise description of the input's purpose.
     */
    label: string;
    /**
     * Visually hide the label. It remains available to assistive technologies.
     */
    hideLabel?: boolean;
    /**
     * Label to indicate that the input is optional. Only displayed when
     * `required` is falsy.
     */
    optionalLabel?: string;
    /**
     * The text of the button that opens the file picker. Default: 'Upload files'.
     */
    buttonLabel?: string;
    /**
     * Choose between a dropzone with a button and a compact button.
     * Default: 'default'.
     */
    variant?: 'default' | 'button';
    /**
     * Allow users to select more than one file. When falsy, selecting a new
     * file replaces the current one.
     */
    multiple?: boolean;
    /**
     * A comma-separated list of accepted file types, such as `.pdf,image/*`. It
     * only filters the file picker, so always validate the files you receive.
     */
    accept?: string;
    /**
     * The call to action displayed in the dropzone.
     * Default: 'Drop your files or click to upload'.
     */
    dropLabel?: string;
    /**
     * Supporting text, such as the accepted file types and sizes.
     */
    description?: string;
    /**
     * Called for every selected file. Use it to upload the file and return the
     * promise of the upload. The `signal` is aborted when the file is removed
     * or replaced, or the component is destroyed.
     */
    onchange?: (file: File, options: { signal: AbortSignal }) => unknown;
    /**
     * Called when a file that is done uploading is removed or replaced.
     */
    onremove?: (file: File) => void;
    /**
     * The label of the action that removes a file. It is also the accessible
     * name of the remove button.
     */
    removeLabel: string;
    /**
     * The label of the action that retries a failed upload.
     */
    retryLabel: string;
    /**
     * The status text of files that are uploading. Needed with `onchange`.
     */
    uploadingLabel?: string;
    /**
     * The status text of uploaded files. Needed with `onchange`.
     */
    successLabel?: string;
    /**
     * The status text of files that failed to upload. Pass a function to base
     * the message on the error. Needed with `onchange`.
     */
    errorLabel?: string | ((error: unknown) => string);
    /**
     * Returns additional actions for a file. They are shown in a menu, before
     * the retry and remove actions.
     */
    trailingActions?: (file: File) => (FileInputAction | FileInputDivider)[] | undefined;
    /**
     * An accessible label for the menu button.
     */
    menuLabel: string;
    /**
     * One or more IETF BCP 47 locale identifiers such as `'de-DE'`, used to
     * format the file sizes. Defaults to the browser's locale.
     */
    locale?: string | string[];
    /**
     * An information or error message, displayed below the input.
     */
    validationHint?: string;
    /**
     * Triggers error styles. Important for accessibility.
     */
    invalid?: boolean;
  }

  let {
    label,
    hideLabel = false,
    optionalLabel,
    buttonLabel = 'Upload files',
    variant = 'default',
    multiple = false,
    dropLabel = 'Drop your files or click to upload',
    description,
    onchange,
    onremove,
    removeLabel,
    retryLabel,
    uploadingLabel,
    successLabel,
    errorLabel,
    trailingActions,
    menuLabel,
    locale,
    validationHint,
    invalid = false,
    id: customId,
    required,
    disabled,
    class: className,
    style,
    'aria-describedby': describedBy,
    ...rest
  }: Props = $props();

  type SelectedFile = { id: string; file: File; status?: FileInputStatus; error?: unknown };

  const uid = $props.id();
  const id = $derived(customId || `file-input-${uid}`);
  const labelId = `file-input-${uid}-label`;
  const buttonTextId = `file-input-${uid}-button`;
  const descriptionId = `file-input-${uid}-description`;
  const validationHintId = `file-input-${uid}-hint`;
  const ariaDescribedBy = $derived(
    [describedBy, description && descriptionId, validationHint && validationHintId]
      .filter(Boolean)
      .join(' ') || undefined
  );

  let input: HTMLInputElement;
  let nextFileId = 0;
  const controllers = new Map<string, AbortController>();
  let selectedFiles: SelectedFile[] = $state.raw([]);
  let isDragging = $state(false);
  let openMenu: string | undefined = $state();
  let focusLastItem = false;

  /* The native input only holds the files of the latest selection, so the
     list is the source of truth and the input follows it. A surrounding form
     then submits exactly the files the user sees, minus the failed ones. */
  function setSelectedFiles(next: SelectedFile[]) {
    selectedFiles = next;
    setInputFiles(
      input,
      next.filter(({ status }) => status !== 'error').map(({ file }) => file)
    );
  }

  function updateStatus(fileId: string, status: FileInputStatus, error?: unknown) {
    setSelectedFiles(
      selectedFiles.map((selected) =>
        selected.id === fileId ? { ...selected, status, error } : selected
      )
    );
  }

  function handleFile(fileId: string, file: File) {
    if (!onchange) {
      return;
    }
    const controller = new AbortController();
    controllers.set(fileId, controller);

    const settle = (status: FileInputStatus, error?: unknown) => {
      // The file was removed or replaced in the meantime.
      if (controller.signal.aborted) {
        return;
      }
      controllers.delete(fileId);
      updateStatus(fileId, status, error);
    };

    let result: unknown;
    try {
      result = onchange(file, { signal: controller.signal });
    } catch (error) {
      settle('error', error);
      return;
    }

    if (!isPromiseLike(result)) {
      // Nothing to track, the file is only listed.
      controllers.delete(fileId);
      return;
    }

    updateStatus(fileId, 'uploading');
    result.then(
      () => settle('success'),
      (error: unknown) => settle('error', error)
    );
  }

  function discardFiles(discarded: SelectedFile[]) {
    for (const { id: fileId, file, status } of discarded) {
      controllers.get(fileId)?.abort();
      controllers.delete(fileId);
      // Cancelling an upload is communicated by aborting its signal.
      if (status !== 'uploading') {
        onremove?.(file);
      }
    }
  }

  function addFiles(files: File[]) {
    if (files.length === 0) {
      return;
    }
    const added = (multiple ? files : files.slice(0, 1)).map((file) => {
      nextFileId += 1;
      return { id: String(nextFileId), file };
    });
    if (!multiple) {
      discardFiles(selectedFiles);
    }
    // New files appear at the top of the list.
    setSelectedFiles(multiple ? [...added, ...selectedFiles] : added);
    for (const { id: fileId, file } of added) {
      handleFile(fileId, file);
    }
  }

  function removeFile(fileId: string) {
    discardFiles(selectedFiles.filter((selected) => selected.id === fileId));
    setSelectedFiles(selectedFiles.filter((selected) => selected.id !== fileId));
  }

  function abortOnDestroy() {
    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }
      controllers.clear();
    };
  }

  function handleDragEnter(event: DragEvent) {
    if (!isFileDrag(event)) {
      return;
    }
    event.preventDefault();
    isDragging = true;
  }

  function handleDragLeave(event: DragEvent & { currentTarget: HTMLElement }) {
    // Moving between the dropzone's children also fires `dragleave`.
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    isDragging = false;
  }

  function handleDrop(event: DragEvent) {
    if (!isFileDrag(event)) {
      return;
    }
    event.preventDefault();
    isDragging = false;
    addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  function getStatusLabel(status: FileInputStatus, error: unknown) {
    if (status === 'error') {
      return typeof errorLabel === 'function' ? errorLabel(error) : errorLabel;
    }
    return status === 'success' ? successLabel : uploadingLabel;
  }

  function getMenuActions({ id: fileId, file, status }: SelectedFile) {
    const retry: FileInputAction[] =
      status === 'error' ? [{ label: retryLabel, icon: refreshIcon, onclick: () => handleFile(fileId, file) }] : [];
    const remove: FileInputAction = {
      label: removeLabel,
      icon: deleteIcon,
      onclick: () => removeFile(fileId)
    };
    return [...(trailingActions?.(file) ?? []), ...retry, remove];
  }

  function isDivider(action: FileInputAction | FileInputDivider): action is FileInputDivider {
    return 'type' in action && action.type === 'divider';
  }

  /* Like circuit's ActionMenu, the first action receives focus when the menu
     opens, or the last one when it was opened with the up arrow. */
  function handleMenuToggle(event: ToggleEvent & { currentTarget: HTMLElement }, fileId: string) {
    if (event.newState !== 'open') {
      if (openMenu === fileId) openMenu = undefined;
      return;
    }
    openMenu = fileId;
    const items = getMenuItems(event.currentTarget);
    (focusLastItem ? items.at(-1) : items[0])?.focus();
    focusLastItem = false;
  }

  function getMenuItems(menu: HTMLElement) {
    return [...menu.querySelectorAll<HTMLElement>('.menu-item:not(:disabled)')];
  }

  function handleMenuTriggerKeyDown(event: KeyboardEvent, menuId: string) {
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

<!--
  @component
  Lets users select files by browsing or dropping them, and shows the state of
  their uploads.
-->
<div class={['field', className]} {style} data-disabled={disabled} {@attach abortOnDestroy}>
  <span class={['label-text', hideLabel && 'hide-visually']} aria-hidden="true">
    {label}
    {#if optionalLabel && !required}
      <span class="label-text-optional"> ({optionalLabel})</span>
    {/if}
  </span>
  <div class="base">
    <input
      {...rest}
      bind:this={input}
      {id}
      type="file"
      class="input hide-visually"
      {multiple}
      {required}
      {disabled}
      aria-invalid={invalid ? 'true' : undefined}
      aria-labelledby="{labelId} {buttonTextId}"
      aria-describedby={ariaDescribedBy}
      onchange={(event) => addFiles(Array.from(event.currentTarget.files ?? []))}
    />
    {#if variant === 'button'}
      <label for={id} class="trigger variant-button">
        <span id={labelId} class="hide-visually">{label}</span>
        <span class="icon">
          {@render fileIcon('file')}
          <span class="badge">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                fill="currentColor"
                d="M7.25 3.81 2.53 8.53a.75.75 0 1 1-1.06-1.06l6-6 .056-.052a.75.75 0 0 1 1.004.052l6 6a.75.75 0 1 1-1.06 1.06L8.75 3.81v10.94h-1.5z"
              />
            </svg>
          </span>
        </span>
        <span id={buttonTextId} class="title">{buttonLabel}</span>
      </label>
      {@render supportingText()}
    {:else}
      <label
        for={id}
        class={['trigger', 'variant-default', isDragging && 'dragging']}
        ondragenter={handleDragEnter}
        ondragover={handleDragEnter}
        ondragleave={handleDragLeave}
        ondrop={handleDrop}
      >
        <span id={labelId} class="hide-visually">{label}</span>
        <span class="icon">{@render fileIcon('file')}</span>
        <span class="title">{dropLabel}</span>
        {@render supportingText()}
        <!-- The label opens the picker, so the button is only a visual cue.
             Inlined from circuit's Button, secondary in size s. -->
        <span id={buttonTextId} class="button" aria-hidden="true">
          {buttonLabel}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              fill="currentColor"
              d="M14.25 13.25v1.5H1.75v-1.5zM8 1.25a.75.75 0 0 1 .545.234l4.04 4.267a.75.75 0 1 1-1.089 1.031l-2.746-2.9V11.6h-1.5V3.883l-2.746 2.9A.75.75 0 1 1 3.415 5.75l4.04-4.267A.75.75 0 0 1 8 1.25"
            />
          </svg>
        </span>
      </label>
    {/if}
  </div>
  {#if selectedFiles.length > 0}
    <ul class="list">
      {#each selectedFiles as selected (selected.id)}
        {@render item(selected)}
      {/each}
    </ul>
  {/if}
  {#if validationHint && !invalid}
    <div id={validationHintId} class="validation-hint">{validationHint}</div>
  {/if}
  <span role="status" aria-live="polite">
    {#if validationHint && invalid}
      <div id={validationHintId} class="validation-hint invalid">
        <div class="validation-hint-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              fill="currentColor"
              d="M8 1.25a6.75 6.75 0 1 1 0 13.5 6.75 6.75 0 0 1 0-13.5m2.33 4.42a.75.75 0 0 0-1.06 0L8 6.94 6.73 5.67a.75.75 0 1 0-1.06 1.06L6.94 8 5.67 9.27a.75.75 0 1 0 1.06 1.06L8 9.06l1.27 1.27a.75.75 0 0 0 1.06-1.06L9.06 8l1.27-1.27a.75.75 0 0 0 0-1.06"
            />
          </svg>
        </div>
        {validationHint}
      </div>
    {/if}
  </span>
</div>

{#snippet supportingText()}
  {#if description}
    <span id={descriptionId} class="description">{description}</span>
  {/if}
{/snippet}

{#snippet item(selected: SelectedFile)}
  {@const { id: fileId, file, status, error } = selected}
  {@const statusLabel = status && getStatusLabel(status, error)}
  {@const actions = status === 'uploading' ? [] : getMenuActions(selected)}
  {@const hasMenu = actions.filter((action) => !isDivider(action)).length > 1}
  {@const menuId = `file-input-${uid}-menu-${fileId}`}
  <!-- Inlined from circuit's ListItem, which has no click target here. -->
  <li class="item">
    <div class="leading">
      <span
        class={[
          'icon',
          status === 'uploading' && 'icon-uploading',
          (status === 'success' || status === 'error') && 'icon-finished'
        ]}
      >
        {@render fileIcon(getFileKind(file.name, file.type))}
        {#if status === 'success' || status === 'error'}
          <span class={['badge', status === 'error' && 'badge-error']}>
            {#if status === 'success'}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="m6.269 10.254 6.04-6.04A.68.68 0 0 1 12.808 4q.285 0 .499.214a.7.7 0 0 1 .213.508.7.7 0 0 1-.213.507l-6.54 6.557A.68.68 0 0 1 6.27 12a.68.68 0 0 1-.5-.214L2.706 8.722a.66.66 0 0 1-.205-.508.73.73 0 0 1 .223-.508.7.7 0 0 1 .508-.214q.294 0 .508.214z"
                />
              </svg>
            {:else}
              {@render closeIcon16()}
            {/if}
          </span>
        {/if}
        {#if status === 'uploading'}
          <span aria-hidden="true" class="ring"><span class="arc"></span></span>
        {/if}
      </span>
    </div>
    <div class="main">
      <div class="name">{file.name}</div>
      <div class="details">
        <span>{formatFileSize(file.size, locale)}</span>
        {#if statusLabel}
          <span role="status" class={['status', status]}>
            <span class="hide-visually">{`${file.name}: `}</span>{statusLabel}
          </span>
        {/if}
      </div>
    </div>
    <div class="trailing">
      {#if hasMenu}
        <button
          type="button"
          class="icon-button"
          title={menuLabel}
          style="anchor-name: --{menuId};"
          popovertarget={menuId}
          aria-controls={menuId}
          aria-expanded={openMenu === fileId}
          onkeydown={(event) => handleMenuTriggerKeyDown(event, menuId)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              fill="currentColor"
              d="M6.753 14.333a1.5 1.5 0 1 1 2.494-1.666 1.5 1.5 0 0 1-2.494 1.666M8 6.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3M8 1a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3"
            />
          </svg>
          <span class="hide-visually">{menuLabel}</span>
        </button>
        <!-- Inlined from circuit's ActionMenu and Popover, placed bottom-start. -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          id={menuId}
          popover="auto"
          class="menu"
          style="position-anchor: --{menuId};"
          ontoggle={(event) => handleMenuToggle(event, fileId)}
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
          <!-- Inlined from circuit's CloseButton, only shown on the mobile sheet. -->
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
      {:else}
        <!-- Removing a file that is uploading cancels the upload. -->
        <button
          type="button"
          class="icon-button"
          title={removeLabel}
          onclick={() => removeFile(fileId)}
        >
          {#if status === 'uploading'}
            {@render closeIcon16()}
          {:else}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                fill="currentColor"
                d="M11.393 4.858H4.624v8.238c0 .174.063.33.161.439a.45.45 0 0 0 .33.155h5.787a.45.45 0 0 0 .329-.155.66.66 0 0 0 .162-.439zm-5.21 6.327V7.363c0-.375.3-.68.668-.68s.667.305.667.68v3.822c0 .375-.299.68-.667.68a.674.674 0 0 1-.667-.68m2.316 0V7.363c0-.375.3-.68.667-.68s.666.305.666.68v3.822c0 .375-.298.68-.666.68a.674.674 0 0 1-.667-.68m1.157-8.281a.66.66 0 0 0-.16-.44.45.45 0 0 0-.33-.154H6.851a.45.45 0 0 0-.33.155.66.66 0 0 0-.16.439v.594h3.295zm1.333.594h2.894v1.36h-1.157v8.238c0 .502-.181.993-.517 1.363a1.77 1.77 0 0 1-1.307.591H5.115c-.501 0-.97-.22-1.308-.591a2.03 2.03 0 0 1-.516-1.363V4.858H2.133v-1.36h2.894v-.594c0-.502.18-.993.516-1.363A1.77 1.77 0 0 1 6.851.95h2.315c.501 0 .97.22 1.307.591.336.37.516.86.516 1.363z"
              />
            </svg>
          {/if}
          <span class="hide-visually">{removeLabel}</span>
        </button>
      {/if}
    </div>
  </li>
{/snippet}

{#snippet closeIcon16()}
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      fill="currentColor"
      d="M11.528 3.528a.667.667 0 0 1 .944.944L8.943 8l3.529 3.528a.667.667 0 0 1-.944.944L8 8.943l-3.528 3.529a.667.667 0 0 1-.944-.944L7.057 8 3.528 4.472a.667.667 0 0 1 .944-.944L8 7.057z"
    />
  </svg>
{/snippet}

{#snippet refreshIcon()}
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path
      fill="currentColor"
      d="M12 3c2.35 0 4.598.874 6.347 2.403l.342.315.014.012.497.497V3.9a.9.9 0 1 1 1.8 0v4.5a.9.9 0 0 1-.9.9h-4.5a.9.9 0 0 1 0-1.8h2.327l-.485-.485-.28-.258A7.85 7.85 0 0 0 12 4.8a7.2 7.2 0 1 0 7.2 7.2v-.9H21v.9a9 9 0 1 1-9-9"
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

{#snippet fileIcon(kind: FileKind)}
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {#if kind === 'pdf'}
      <path
        fill="currentColor"
        d="M14.2 11a.2.2 0 0 0-.2-.2H3a.2.2 0 0 0-.2.2v5c0 .11.09.2.2.2h11a.2.2 0 0 0 .2-.2zm1.6 5a1.8 1.8 0 0 1-1.8 1.8H3A1.8 1.8 0 0 1 1.2 16v-5A1.8 1.8 0 0 1 3 9.2h11a1.8 1.8 0 0 1 1.8 1.8z"
      />
      <path
        fill="currentColor"
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M15.75 2.001a3.05 3.05 0 0 1 2.208.937l3.137 3.227A3.213 3.213 0 0 1 22 8.4v10.8c0 .734-.284 1.443-.796 1.97a2.73 2.73 0 0 1-1.954.83H8.75c-.738 0-1.44-.302-1.954-.83A2.83 2.83 0 0 1 6 19.2v-.45h2v.45c0 .221.086.427.23.575.142.147.33.225.52.225h10.5c.19 0 .378-.078.52-.225A.83.83 0 0 0 20 19.2V9.4h-3.375c-.506 0-.987-.208-1.336-.567A1.91 1.91 0 0 1 14.75 7.5V4h-6a.73.73 0 0 0-.52.225A.83.83 0 0 0 8 4.8v3.45H6V4.8c0-.734.283-1.443.796-1.97A2.73 2.73 0 0 1 8.75 2zm1 5.4h2.757L16.75 4.562z"
      />
      <path
        fill="currentColor"
        d="M11.055 13.45h1.634q.097 0 .148.054.05.05.05.15v.15a.2.2 0 0 1-.05.147q-.05.05-.148.05h-1.634zm1.92-.899H11.06l.218-.222v3.055h-.72V12h2.417zM8.556 12q.474 0 .81.174.336.172.512.505.177.332.177.8v.426q0 .468-.177.802-.176.332-.512.505a1.76 1.76 0 0 1-.81.172H7.135V12zm.735 1.383a1 1 0 0 0-.094-.452.64.64 0 0 0-.278-.283.9.9 0 0 0-.44-.097h-.841l.217-.222v2.726l-.217-.222h.84q.26 0 .44-.097a.64.64 0 0 0 .279-.283 1 1 0 0 0 .094-.452zM4 12h1.58q.36 0 .615.12a.87.87 0 0 1 .394.344q.138.225.138.537v.125q0 .31-.138.535a.87.87 0 0 1-.394.343q-.257.118-.614.118h-.86v1.262H4zm.512 1.58H5.5q.24 0 .367-.12.13-.12.13-.343v-.107q0-.222-.128-.343-.127-.12-.37-.12h-.995l.217-.213v1.46z"
      />
    {:else if kind === 'csv'}
      <path
        fill="currentColor"
        d="M4 19.2V4.8c0-.734.283-1.443.796-1.97A2.73 2.73 0 0 1 6.75 2h7a3.08 3.08 0 0 1 2.208.938l3.137 3.227A3.21 3.21 0 0 1 20 8.4v10.8c0 .734-.284 1.443-.796 1.97a2.73 2.73 0 0 1-1.954.83H6.75c-.738 0-1.44-.302-1.954-.83A2.83 2.83 0 0 1 4 19.2M14.75 7.4h2.757L14.75 4.563zM6 19.2c0 .221.086.427.23.575.142.147.33.225.52.225h10.5c.19 0 .378-.078.52-.225A.83.83 0 0 0 18 19.2V9.4h-3.375c-.507 0-.987-.208-1.336-.567A1.9 1.9 0 0 1 12.75 7.5V4h-6a.73.73 0 0 0-.52.225A.83.83 0 0 0 6 4.8z"
      />
      <path
        fill="currentColor"
        d="M7 11.85c0-.47.38-.85.85-.85h8.3a.85.85 0 0 1 0 1.7h-8.3a.85.85 0 0 1-.85-.85m0-3c0-.47.38-.85.85-.85h2.3a.85.85 0 0 1 0 1.7h-2.3A.85.85 0 0 1 7 8.85M12.31 19q-.704 0-1.103-.319-.4-.32-.442-.928h.709q.056.336.264.494.213.155.588.155.24 0 .413-.059a.6.6 0 0 0 .262-.171.42.42 0 0 0 .093-.274v-.04a.37.37 0 0 0-.112-.285q-.108-.105-.338-.146l-.853-.139q-.476-.08-.735-.352-.26-.274-.26-.728v-.045q0-.357.172-.62.176-.263.5-.402.326-.141.773-.141.435 0 .765.12.334.119.532.35a.9.9 0 0 1 .156.245.6.6 0 0 1 .056.243.3.3 0 0 1-.095.239.4.4 0 0 1-.27.083.4.4 0 0 1-.397-.25.6.6 0 0 0-.265-.324.94.94 0 0 0-.482-.108q-.222 0-.386.058a.55.55 0 0 0-.249.167.4.4 0 0 0-.085.252v.033q0 .19.112.29.111.1.36.148l.836.138q.486.084.738.355.252.268.252.709v.044q0 .383-.18.654a1.1 1.1 0 0 1-.519.413 2.1 2.1 0 0 1-.81.141m1.584-3.939h.826l1.032 3.723h-.26l1.027-3.723h.8l-1.149 3.878h-1.122zm-3.575 2.465a1.86 1.86 0 0 1-.254.812q-.204.33-.548.496-.342.166-.802.166a1.9 1.9 0 0 1-.908-.21 1.5 1.5 0 0 1-.598-.604 1.9 1.9 0 0 1-.209-.92v-.52q0-.527.212-.92.211-.397.595-.61Q8.191 15 8.7 15q.416 0 .752.144.335.141.56.405.133.16.2.326a.9.9 0 0 1 .065.333q0 .16-.095.25-.095.087-.275.088-.164 0-.273-.078a.44.44 0 0 1-.156-.238.84.84 0 0 0-.28-.44.78.78 0 0 0-.493-.153.9.9 0 0 0-.465.114.74.74 0 0 0-.297.332 1.2 1.2 0 0 0-.1.518v.792q0 .3.105.518.106.216.305.333a.9.9 0 0 0 .468.113q.363 0 .577-.202.215-.202.28-.629z"
      />
    {:else if kind === 'spreadsheet'}
      <path
        fill="currentColor"
        d="M13.75 2.001a3.05 3.05 0 0 1 2.208.937l3.137 3.227A3.213 3.213 0 0 1 20 8.4v10.8c0 .734-.284 1.443-.796 1.97a2.73 2.73 0 0 1-1.954.83H6.75c-.738 0-1.44-.302-1.954-.83A2.83 2.83 0 0 1 4 19.2V4.8c0-.734.283-1.443.796-1.97A2.73 2.73 0 0 1 6.75 2zM6.75 4a.73.73 0 0 0-.52.225A.83.83 0 0 0 6 4.8v14.4c0 .221.086.427.23.575.142.147.33.225.52.225h10.5c.19 0 .378-.078.52-.225A.83.83 0 0 0 18 19.2V9.4h-3.375c-.507 0-.987-.208-1.336-.567A1.91 1.91 0 0 1 12.75 7.5V4zM10 16a1 1 0 1 1 0 2H8.5a1 1 0 1 1 0-2zm5.5 0a1 1 0 1 1 0 2H14a1 1 0 1 1 0-2zM10 12a1 1 0 1 1 0 2H8.5a1 1 0 1 1 0-2zm5.5 0a1 1 0 1 1 0 2H14a1 1 0 1 1 0-2zm-.75-4.6h2.757L14.75 4.563z"
      />
    {:else if kind === 'image'}
      <path
        fill="currentColor"
        d="m19 15.081-2.45-2.45a.777.777 0 0 0-1.043-.052l-.057.052L9.081 19h9.142c.429 0 .777-.348.777-.777zm-8.889-5.748a.778.778 0 1 0-1.556.001.778.778 0 0 0 1.556-.001M19 5.777A.78.78 0 0 0 18.223 5H5.777A.78.78 0 0 0 5 5.777v12.446c0 .429.348.777.777.777h.476l7.783-7.783a2.78 2.78 0 0 1 3.928 0L19 12.253zm-6.889 3.556a2.779 2.779 0 1 1-5.557 0 2.779 2.779 0 0 1 5.557 0M21 18.223A2.78 2.78 0 0 1 18.223 21H5.777A2.78 2.78 0 0 1 3 18.223V5.777A2.78 2.78 0 0 1 5.777 3h12.446A2.78 2.78 0 0 1 21 5.777z"
      />
    {:else if kind === 'document'}
      <path
        fill="currentColor"
        d="M13.75 2.001a3.05 3.05 0 0 1 2.208.937l3.137 3.227A3.21 3.21 0 0 1 20 8.4v10.8c0 .734-.284 1.443-.796 1.97a2.73 2.73 0 0 1-1.954.83H6.75c-.738 0-1.44-.302-1.954-.83A2.83 2.83 0 0 1 4 19.2V4.8c0-.734.283-1.443.796-1.97A2.73 2.73 0 0 1 6.75 2zM6.75 4a.73.73 0 0 0-.52.225A.83.83 0 0 0 6 4.8v14.4c0 .221.086.427.23.575.142.147.33.225.52.225h10.5c.19 0 .378-.078.52-.225A.83.83 0 0 0 18 19.2V9.4h-3.375c-.507 0-.987-.208-1.336-.567A1.9 1.9 0 0 1 12.75 7.5V4zm7.75 11a1.5 1.5 0 1 1 0 2.999 1.5 1.5 0 0 1 0-2.999m-3.5.5a1 1 0 0 1 0 2H9a1 1 0 0 1 0-2zm3.5-4.5a1.5 1.5 0 1 1 0 2.999 1.5 1.5 0 0 1 0-2.999m-3.5.5a1 1 0 0 1 0 2H9a1 1 0 0 1 0-2zm3.75-4.1h2.757L14.75 4.563z"
      />
    {:else if kind === 'zip'}
      <path
        fill="currentColor"
        d="M9.25 19.2c0-.468-.362-.8-.75-.8s-.75.332-.75.8.362.8.75.8.75-.331.75-.8M4 15.15V4.8c0-.734.283-1.443.796-1.97A2.73 2.73 0 0 1 6.75 2h7v.001a3.05 3.05 0 0 1 2.21.937l3.138 3.228A3.17 3.17 0 0 1 20 8.4v10.8c0 .734-.284 1.443-.796 1.97a2.73 2.73 0 0 1-1.954.83h-3.799a1 1 0 0 1 0-2h3.799c.19 0 .378-.078.52-.225A.83.83 0 0 0 18 19.2V9.4h-3.375c-.507 0-.987-.208-1.336-.567A1.91 1.91 0 0 1 12.75 7.5V4h-6a.73.73 0 0 0-.52.225A.83.83 0 0 0 6 4.8v10.35a1 1 0 0 1-2 0M7.5 12v-.9a1 1 0 0 1 2 0v.9a1 1 0 1 1-2 0m0-4.5v-.9a1 1 0 0 1 2 0v.9a1 1 0 0 1-2 0m7.25-.1h2.759L14.75 4.562zm-3.5 11.8c0 1.52-1.205 2.8-2.75 2.8s-2.75-1.28-2.75-2.8c0-1.17.716-2.196 1.75-2.607V15.6a1 1 0 0 1 2 0v.993a2.8 2.8 0 0 1 1.75 2.607"
      />
    {:else}
      <path
        fill="currentColor"
        d="M4 19.2V4.8c0-.734.283-1.443.796-1.97A2.73 2.73 0 0 1 6.75 2h7v.001a3.05 3.05 0 0 1 2.208.937l3.137 3.227A3.213 3.213 0 0 1 20 8.4v10.8c0 .734-.284 1.443-.796 1.97a2.73 2.73 0 0 1-1.954.83H6.75c-.738 0-1.44-.302-1.954-.83A2.83 2.83 0 0 1 4 19.2M14.75 7.4h2.757L14.75 4.563zM6 19.2c0 .221.086.427.23.575.142.147.33.225.52.225h10.5c.19 0 .378-.078.52-.225A.83.83 0 0 0 18 19.2V9.4h-3.375c-.507 0-.987-.208-1.336-.567A1.91 1.91 0 0 1 12.75 7.5V4h-6a.73.73 0 0 0-.52.225A.83.83 0 0 0 6 4.8z"
      />
    {/if}
  </svg>
{/snippet}

<style>
  /* Field — inlined from circuit's FieldWrapper, FieldLabelText and
     FieldValidationHint */
  .field[data-disabled='true'] {
    pointer-events: none;
  }

  .label-text {
    display: block;
    margin-bottom: var(--cui-spacings-bit);
    font-size: var(--cui-body-s-font-size);
    line-height: var(--cui-body-s-line-height);
  }

  .field[data-disabled='true'] .label-text {
    color: var(--cui-fg-normal-disabled);
  }

  .label-text-optional {
    color: var(--cui-fg-subtle);
  }

  .field[data-disabled='true'] .label-text-optional {
    color: var(--cui-fg-subtle-disabled);
  }

  .validation-hint {
    display: flex;
    margin-top: var(--cui-spacings-bit);
    font-size: var(--cui-body-s-font-size);
    line-height: var(--cui-body-s-line-height);
    color: var(--cui-fg-subtle);
    transition: color var(--cui-transitions-default);
  }

  .validation-hint.invalid {
    color: var(--cui-fg-danger);
  }

  .validation-hint-icon {
    display: block;
    flex-shrink: 0;
    align-self: flex-start;
    width: var(--cui-icon-sizes-s);
    height: var(--cui-icon-sizes-s);
    margin-top: calc((var(--cui-body-s-line-height) - var(--cui-icon-sizes-s)) / 2);
    margin-right: var(--cui-spacings-bit);
  }

  /* Trigger (dropzone or button) */
  .base {
    position: relative;
  }

  .trigger {
    display: flex;
    align-items: center;
    color: var(--cui-fg-normal);
    cursor: pointer;
    background-color: var(--cui-bg-normal);
    border-color: var(--cui-border-normal);
    border-width: var(--cui-border-width-kilo);
    transition:
      background-color var(--cui-transitions-default),
      border-color var(--cui-transitions-default);
  }

  .trigger.dragging,
  .input:not(:disabled) + .variant-default:hover {
    background-color: var(--cui-bg-subtle-hovered);
  }

  .input:focus-visible + .trigger {
    outline: var(--cui-border-width-mega) solid var(--cui-border-focus);
    outline-offset: var(--cui-border-width-mega);
  }

  .input[aria-invalid='true'] + .trigger {
    border-color: var(--cui-border-danger);
  }

  .input:disabled + .trigger {
    color: var(--cui-fg-normal-disabled);
    cursor: not-allowed;
    background-color: var(--cui-bg-normal-disabled);
    border-color: var(--cui-border-normal-disabled);
  }

  .description {
    font-size: var(--cui-compact-s-font-size);
    font-weight: var(--cui-font-weight-regular);
    line-height: var(--cui-compact-s-line-height);
    color: var(--cui-fg-subtle);
  }

  .input:disabled + .trigger .description,
  .input:disabled + .trigger + .description {
    color: var(--cui-fg-subtle-disabled);
  }

  .title {
    font-size: var(--cui-body-m-font-size);
    font-weight: var(--cui-font-weight-semibold);
    line-height: var(--cui-body-m-line-height);
  }

  /* Default variant: dropzone */
  .variant-default {
    flex-direction: column;
    justify-content: center;
    padding: var(--cui-spacings-giga) var(--cui-spacings-mega);
    text-align: center;
    border-color: var(--cui-border-strong);
    border-style: dashed;
    border-radius: var(--cui-border-radius-giga);
  }

  .variant-default .icon {
    margin-bottom: var(--cui-spacings-mega);
  }

  .variant-default .title + .description {
    margin-top: var(--cui-spacings-byte);
  }

  /* Inlined from circuit's Button, secondary in size s, with a trailing icon */
  .button {
    display: inline-flex;
    gap: var(--cui-spacings-bit);
    align-items: center;
    justify-content: center;
    min-height: 24px;
    padding: calc(var(--cui-spacings-bit) - var(--cui-border-width-kilo))
      calc(var(--cui-spacings-kilo) - var(--cui-border-width-kilo));
    margin-top: var(--cui-spacings-giga);
    font-size: var(--cui-body-s-font-size);
    font-weight: var(--cui-font-weight-semibold);
    line-height: var(--cui-body-s-line-height);
    color: var(--cui-fg-normal);
    background-color: var(--cui-bg-normal);
    border: var(--cui-border-width-kilo) solid var(--cui-border-normal);
    border-radius: var(--cui-border-radius-byte);
    transition:
      color var(--cui-transitions-default),
      background-color var(--cui-transitions-default),
      border-color var(--cui-transitions-default);
  }

  .button svg {
    box-sizing: content-box;
    padding-block: 4px;
  }

  .input:not(:disabled) + .trigger:hover .button {
    color: var(--cui-fg-normal-hovered);
    background-color: var(--cui-bg-subtle-hovered);
    border-color: var(--cui-border-normal-hovered);
  }

  .input:not(:disabled) + .trigger:active .button {
    color: var(--cui-fg-normal-pressed);
    background-color: var(--cui-bg-subtle-pressed);
    border-color: var(--cui-border-normal-pressed);
  }

  .input:disabled + .trigger .button {
    color: var(--cui-fg-normal-disabled);
    border-color: var(--cui-border-normal-disabled);
  }

  /* Button variant */
  .variant-button {
    --badge-ring-color: var(--cui-bg-normal);

    gap: var(--cui-spacings-mega);
    justify-content: center;
    padding: var(--cui-spacings-kilo) var(--cui-spacings-mega);
    border-style: solid;
    border-radius: var(--cui-border-radius-mega);
  }

  /* The hover and pressed states match the secondary Button */
  .input:not(:disabled) + .variant-button:hover {
    --badge-ring-color: var(--cui-bg-subtle-hovered);

    color: var(--cui-fg-normal-hovered);
    background-color: var(--cui-bg-subtle-hovered);
    border-color: var(--cui-border-normal-hovered);
  }

  .input:not(:disabled) + .variant-button:active {
    --badge-ring-color: var(--cui-bg-subtle-pressed);

    color: var(--cui-fg-normal-pressed);
    background-color: var(--cui-bg-subtle-pressed);
    border-color: var(--cui-border-normal-pressed);
  }

  .input[aria-invalid='true'] + .variant-button:hover {
    border-color: var(--cui-border-danger-hovered);
  }

  .base > .description {
    display: block;
    margin-top: var(--cui-spacings-bit);
    text-align: center;
  }

  /* File icon with an optional badge, shared by the trigger and the list */
  .icon {
    position: relative;
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: var(--cui-icon-sizes-xl);
    height: var(--cui-icon-sizes-xl);
    color: var(--cui-fg-normal);
    background-color: var(--cui-bg-highlight);
    border-radius: var(--cui-border-radius-pill);
    transition: background-color var(--cui-transitions-default);
  }

  .badge {
    position: absolute;
    right: calc(-1 * var(--cui-spacings-bit) / 2);
    bottom: calc(-1 * var(--cui-spacings-bit) / 2);
    display: grid;
    place-items: center;
    width: var(--cui-icon-sizes-s);
    height: var(--cui-icon-sizes-s);
    color: var(--cui-fg-on-strong);
    background-color: var(--cui-bg-strong);
    border-radius: var(--cui-border-radius-circle);

    /* A ring in the color of the surface cuts the badge out of the icon circle */
    box-shadow: 0 0 0 var(--cui-border-width-mega) var(--badge-ring-color);
    transition: box-shadow var(--cui-transitions-default);
  }

  /* The icon is smaller than the 16px icon box to leave space around it */
  .badge svg {
    transform: scale(0.8);
  }

  .badge-error {
    background-color: var(--cui-bg-danger-strong);
  }

  /* File list */
  .list {
    display: flex;
    flex-direction: column;
    gap: var(--cui-spacings-bit);
    padding: 0;
    margin: var(--cui-spacings-byte) 0 0;
    list-style: none;
  }

  /* Inlined from circuit's ListItem, with the file row's overrides */
  .item {
    --badge-ring-color: var(--cui-bg-subtle);

    display: flex;
    align-items: center;
    padding: var(--cui-spacings-kilo);
    color: var(--cui-fg-normal);
    background-color: var(--cui-bg-subtle);
    border: var(--cui-border-width-mega) solid var(--cui-border-subtle);
    border-radius: var(--cui-border-radius-mega);
  }

  .leading {
    display: flex;
    flex: none;
    margin-right: var(--cui-spacings-mega);
  }

  .main {
    display: flex;
    flex: auto;
    flex-direction: column;
    gap: var(--cui-spacings-bit);
    min-width: 0;
  }

  .name {
    overflow-x: hidden;
    font-size: var(--cui-body-m-font-size);
    line-height: var(--cui-body-m-line-height);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .details {
    display: flex;
    flex-direction: column;
    font-size: var(--cui-body-s-font-size);
    line-height: var(--cui-body-s-line-height);
    color: var(--cui-fg-subtle);
  }

  .status.uploading {
    color: var(--cui-fg-placeholder);
  }

  .status.success {
    color: var(--cui-fg-success);
  }

  .status.error {
    color: var(--cui-fg-danger);
  }

  .trailing {
    display: flex;
    flex: none;
    align-items: center;
    margin-left: var(--cui-spacings-mega);
  }

  /* Uploading: a spinning ring is centered on the edge of the icon circle */
  .icon-uploading {
    --ring-width: calc(var(--cui-border-width-mega) * 1.25);
  }

  .ring {
    position: absolute;
    inset: calc(var(--ring-width) / -2);
    pointer-events: none;

    /* The gradient colors are from the design and have no tokens. A pulsing
       solid ring is used by browsers that don't support the gradient arc. */
    border: var(--ring-width) solid #598ffa;
    border-radius: inherit;
    animation: pulse 1.5s ease-in-out infinite;
  }

  @keyframes pulse {
    50% {
      opacity: 0.4;
    }
  }

  .arc {
    display: none;
  }

  @supports (mask: radial-gradient(#000, transparent)) and (background: conic-gradient(#000, #fff)) {
    .ring {
      border: 0;
      mask: radial-gradient(
        farthest-side,
        transparent calc(100% - var(--ring-width)),
        #000 calc(100% - var(--ring-width) + var(--cui-border-width-kilo))
      );
      animation: none;
    }

    /* The visible quarter of the circle spins, with the full gradient on it */
    .arc {
      position: absolute;
      inset: 0;
      display: block;
      background: conic-gradient(from 0deg, #598ffa, #d673d9 12.5%, #598ffa 25%);
      mask: conic-gradient(from 0deg, #000 25%, transparent 0);
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(1turn);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .arc {
        mask: none;
        animation: none;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ring {
      animation: none;
    }
  }

  /* Inlined from circuit's IconButton, tertiary in size s */
  .icon-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    min-height: 24px;
    padding: calc(var(--cui-spacings-bit) - var(--cui-border-width-kilo));
    margin: 0;
    color: var(--cui-fg-accent);
    cursor: pointer;
    background-color: transparent;
    border: var(--cui-border-width-kilo) solid transparent;
    border-radius: var(--cui-border-radius-byte);
    transition: color var(--cui-transitions-default);
  }

  .icon-button svg {
    box-sizing: content-box;
    padding: 4px;
  }

  .icon-button:hover {
    color: var(--cui-fg-accent-hovered);
  }

  .icon-button:active,
  .icon-button[aria-expanded='true'] {
    color: var(--cui-fg-accent-pressed);
  }

  .icon-button:active svg,
  .icon-button[aria-expanded='true'] svg {
    transform: translate(0, 1px);
  }

  .icon-button:focus,
  .menu-close:focus {
    outline: 0;
    box-shadow:
      0 0 0 2px var(--cui-bg-normal),
      0 0 0 4px var(--cui-border-focus);
  }

  .icon-button:focus:not(:focus-visible),
  .menu-close:focus:not(:focus-visible) {
    box-shadow: none;
  }

  /* Menu — inlined from circuit's ActionMenu and Popover */
  .menu {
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

  .menu:popover-open {
    opacity: 1;
    transform: scale(1);
  }

  @starting-style {
    .menu:popover-open {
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
    .menu {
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

    .menu:popover-open {
      transform: translateY(0);
    }

    @starting-style {
      .menu:popover-open {
        transform: translateY(100%);
      }
    }

    .menu::backdrop {
      background-color: var(--cui-bg-overlay);
    }

    .menu-close {
      display: inline-flex;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu {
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
