<script lang="ts" module>
  import FileInput from '$lib/components/FileInput.svelte';
  import { defineMeta } from '@storybook/addon-svelte-csf';
  import type { ComponentProps } from 'svelte';

  type Args = ComponentProps<typeof FileInput>;

  const { Story } = defineMeta({
    title: 'Forms/FileInput',
    component: FileInput,
    parameters: {
      layout: 'padded'
    },
    args: {
      label: 'Receipts',
      buttonLabel: 'Upload files',
      dropLabel: 'Drop your files or click to upload',
      description: 'PDF, JPG, PNG (max 10MB each)',
      removeLabel: 'Remove',
      retryLabel: 'Retry',
      menuLabel: 'More actions'
    },
    argTypes: {
      variant: { control: 'select', options: ['default', 'button'] },
      multiple: { control: 'boolean' },
      disabled: { control: 'boolean' }
    }
  });

  /* The error messages are up to the consumer: the component passes the
     reason of a failed upload to `errorLabel` and displays the text it
     returns. This maps the errors of an imaginary upload service. */
  class UploadError extends Error {
    reason: 'too-large' | 'network';

    constructor(reason: 'too-large' | 'network') {
      super(reason);
      this.reason = reason;
    }
  }

  function getErrorMessage(error: unknown) {
    if (error instanceof UploadError && error.reason === 'too-large') {
      return 'The file is too large. Choose a file below 10MB.';
    }
    return 'The upload failed. Please try again.';
  }

  const statusArgs = {
    uploadingLabel: 'Uploading…',
    successLabel: 'Upload complete',
    errorLabel: getErrorMessage
  };

  /* Simulates an upload that takes two seconds. Files above 10MB are too
     large, and files with "fail" in their name fail with a network error. */
  function simulateUpload(file: File, { signal }: { signal: AbortSignal }) {
    return new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        if (file.size > 10_000_000) {
          reject(new UploadError('too-large'));
        } else if (file.name.includes('fail')) {
          reject(new UploadError('network'));
        } else {
          resolve();
        }
      }, 2000);
      signal.addEventListener('abort', () => {
        clearTimeout(timeout);
        reject(new Error('The upload was cancelled'));
      });
    });
  }

  /* Each file settles in the state its name describes, so the stories can
     show every state at once. */
  function simulateState(file: File) {
    if (file.name.startsWith('listed')) return;
    if (file.name.startsWith('uploading')) return new Promise(() => {});
    if (file.name.startsWith('error')) return Promise.reject(new UploadError('network'));
    return Promise.resolve();
  }

  /* Selects the files as if the user had picked them. */
  function selectFiles(names: string[]) {
    return (element: HTMLElement) => {
      const input = element.querySelector<HTMLInputElement>('input[type="file"]');
      if (!input) return;
      const dataTransfer = new DataTransfer();
      for (const name of names) {
        dataTransfer.items.add(new File([new Uint8Array(245_760)], name));
      }
      input.files = dataTransfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    };
  }
</script>

<Story name="Base">
  {#snippet template(args)}
    <FileInput {...args} />
  {/snippet}
</Story>

<Story name="Variants">
  {#snippet template(args)}
    <div class="stack">
      <FileInput {...args} variant="default" />
      <FileInput {...args} variant="button" />
    </div>
  {/snippet}
</Story>

<Story
  name="Uploads"
  args={{ ...statusArgs, accept: '.pdf,.jpg,.jpeg,.png', multiple: true }}
>
  {#snippet template(args)}
    <FileInput {...args} onchange={simulateUpload} />
  {/snippet}
</Story>

<Story name="Validations">
  {#snippet template(args)}
    <div class="stack">
      <FileInput {...args} validationHint="Upload at least one receipt" required invalid />
      <FileInput
        {...args}
        variant="button"
        optionalLabel="optional"
        validationHint="Select a file"
        invalid
      />
      <FileInput {...args} variant="button" hideLabel validationHint="Select a file" invalid />
    </div>
  {/snippet}
</Story>

<Story name="Disabled">
  {#snippet template(args)}
    <div class="stack">
      <FileInput {...args} disabled />
      <FileInput {...args} variant="button" disabled />
    </div>
  {/snippet}
</Story>

<Story name="States" args={statusArgs}>
  {#snippet template(args: Args)}
    <div
      {@attach selectFiles([
        'listed.pdf',
        'uploading.pdf',
        'success.pdf',
        'success-with-actions.pdf',
        'error.pdf',
        'a-very-long-file-name-that-does-not-fit-in-the-row-and-gets-truncated.pdf'
      ])}
    >
      <FileInput
        {...args}
        multiple
        onchange={simulateState}
        trailingActions={(file) =>
          file.name.includes('actions') ? [{ label: 'Download', onclick: () => {} }] : undefined}
      />
    </div>
  {/snippet}
</Story>

<Story name="File types" args={statusArgs}>
  {#snippet template(args: Args)}
    <div
      {@attach selectFiles([
        'document.pdf',
        'table.csv',
        'sheet.xlsx',
        'photo.jpg',
        'letter.docx',
        'archive.zip'
      ])}
    >
      <FileInput {...args} multiple onchange={simulateState} />
    </div>
  {/snippet}
</Story>

<style>
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--cui-spacings-giga);
    align-items: center;
  }
</style>
