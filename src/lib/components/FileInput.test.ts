import { fireEvent, render, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import type { ComponentProps } from 'svelte';
import { afterEach, describe, expect, test, vi } from 'vitest';

import FileInput, { formatFileSize, setInputFiles } from './FileInput.svelte';

type Props = ComponentProps<typeof FileInput>;
type Options = { signal: AbortSignal };

const baseProps: Props = {
  label: 'Receipts',
  description: 'PDF, JPG, PNG (max 10MB each)',
  removeLabel: 'Delete',
  retryLabel: 'Retry',
  menuLabel: 'More actions'
};

const uploadProps: Props = {
  ...baseProps,
  uploadingLabel: 'Uploading…',
  successLabel: 'Uploaded',
  errorLabel: 'Upload failed'
};

const march = new File(['march'], 'march.pdf', { type: 'application/pdf' });
const april = new File(['april'], 'april.jpg', { type: 'image/jpeg' });
const may = new File(['may'], 'may.png', { type: 'image/png' });

function getInput() {
  return screen.getByLabelText<HTMLInputElement>('Receipts');
}

function createUpload() {
  const calls: (Options & {
    file: File;
    resolve: () => void;
    reject: (reason: unknown) => void;
  })[] = [];
  const upload = vi.fn(
    (file: File, options: Options) =>
      new Promise<void>((resolve, reject) => {
        calls.push({ file, ...options, resolve, reject });
      })
  );
  return { upload, calls };
}

test('should render a labelled file input', () => {
  render(FileInput, baseProps);

  expect(getInput()).toHaveAttribute('type', 'file');
});

test('should merge a custom class', () => {
  const { container } = render(FileInput, { ...baseProps, class: 'foo' });

  expect(container.firstElementChild).toHaveClass('foo');
});

test('should display the optional label when the input is not required', () => {
  render(FileInput, { ...baseProps, optionalLabel: 'optional' });

  expect(screen.getByText('(optional)')).toBeInTheDocument();
});

test('should not display the optional label when the input is required', () => {
  render(FileInput, { ...baseProps, optionalLabel: 'optional', required: true });

  expect(screen.queryByText('(optional)')).not.toBeInTheDocument();
});

test('should describe the input with the description and validation hint', () => {
  render(FileInput, { ...baseProps, validationHint: 'Pick a file' });

  expect(getInput()).toHaveAccessibleDescription('PDF, JPG, PNG (max 10MB each) Pick a file');
});

describe('opening the file picker', () => {
  test('should open the picker when the button is clicked', async () => {
    render(FileInput, baseProps);

    const onclick = vi.fn();
    getInput().addEventListener('click', onclick);
    await userEvent.click(screen.getByText('Upload files'));

    expect(onclick).toHaveBeenCalledTimes(1);
  });

  test('should open the picker when the dropzone is clicked', async () => {
    render(FileInput, baseProps);

    const onclick = vi.fn();
    getInput().addEventListener('click', onclick);
    await userEvent.click(screen.getByText('Drop your files or click to upload'));

    expect(onclick).toHaveBeenCalledTimes(1);
  });

  test('should open the picker from the button variant', async () => {
    render(FileInput, { ...baseProps, variant: 'button' });

    const onclick = vi.fn();
    getInput().addEventListener('click', onclick);
    await userEvent.click(screen.getByText('Upload files'));

    expect(onclick).toHaveBeenCalledTimes(1);
  });

  test('should include the button text in the accessible name', () => {
    render(FileInput, baseProps);

    expect(getInput()).toHaveAccessibleName('Receipts Upload files');
  });

  test('should list the name and size of the selected file', async () => {
    render(FileInput, baseProps);

    await userEvent.upload(getInput(), march);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('march.pdf')).toBeVisible();
    expect(screen.getByText('5 B')).toBeVisible();
  });

  test('should call onchange for every selected file', async () => {
    const onchange = vi.fn();
    render(FileInput, { ...baseProps, multiple: true, onchange });

    await userEvent.upload(getInput(), [march, april]);

    expect(onchange).toHaveBeenCalledTimes(2);
    expect(onchange).toHaveBeenCalledWith(
      march,
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    expect(onchange).toHaveBeenCalledWith(april, expect.anything());
  });

  test('should list new files above the existing ones', async () => {
    render(FileInput, { ...baseProps, multiple: true });

    await userEvent.upload(getInput(), march);
    await userEvent.upload(getInput(), april);

    const names = screen.getAllByRole('listitem').map((item) => item.textContent);
    expect(names[0]).toContain('april.jpg');
    expect(names[1]).toContain('march.pdf');
  });

  test('should replace the selected file when multiple is not set', async () => {
    render(FileInput, baseProps);

    await userEvent.upload(getInput(), march);
    await userEvent.upload(getInput(), april);

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByText('march.pdf')).not.toBeInTheDocument();
    expect(screen.getByText('april.jpg')).toBeVisible();
  });

  test('should add to the selected files when multiple is set', async () => {
    render(FileInput, { ...baseProps, multiple: true });

    await userEvent.upload(getInput(), [march, april]);
    await userEvent.upload(getInput(), may);

    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  test('should remove a file from the list and call onremove', async () => {
    const onremove = vi.fn();
    render(FileInput, { ...baseProps, multiple: true, onremove });

    await userEvent.upload(getInput(), [march, april]);
    await userEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(screen.queryByText('march.pdf')).not.toBeInTheDocument();
    expect(screen.getByText('april.jpg')).toBeVisible();
    expect(onremove).toHaveBeenCalledWith(march);
  });
});

describe('dropping files', () => {
  const getDropzone = () =>
    screen.getByText('Drop your files or click to upload').parentElement as HTMLElement;

  const fileDrag = (...files: File[]) => ({
    dataTransfer: { files, items: files.map(() => ({ kind: 'file' })) }
  });

  test('should list the dropped file', async () => {
    render(FileInput, baseProps);

    await fireEvent.drop(getDropzone(), fileDrag(march));

    expect(screen.getByText('march.pdf')).toBeVisible();
  });

  test('should ignore a drop without files', async () => {
    const onchange = vi.fn();
    render(FileInput, { ...baseProps, onchange });

    await fireEvent.drop(getDropzone(), fileDrag());

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(onchange).not.toHaveBeenCalled();
  });

  test('should only keep the first dropped file when multiple is not set', async () => {
    render(FileInput, baseProps);

    await fireEvent.drop(getDropzone(), fileDrag(march, april));

    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText('march.pdf')).toBeVisible();
  });

  test('should keep all dropped files when multiple is set', async () => {
    render(FileInput, { ...baseProps, multiple: true });

    await fireEvent.drop(getDropzone(), fileDrag(march, april));

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  test('should prevent the default behavior when files are dragged over', async () => {
    render(FileInput, baseProps);

    expect(await fireEvent.dragOver(getDropzone(), fileDrag(march))).toBe(false);
  });

  test('should leave other drags to the browser', async () => {
    const onchange = vi.fn();
    render(FileInput, { ...baseProps, onchange });
    const link = { dataTransfer: { files: [], items: [{ kind: 'string' }] } };

    expect(await fireEvent.dragOver(getDropzone(), link)).toBe(true);
    expect(await fireEvent.drop(getDropzone(), link)).toBe(true);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(onchange).not.toHaveBeenCalled();
  });
});

describe('labels', () => {
  test('should fall back to the default labels', () => {
    render(FileInput, baseProps);

    expect(screen.getByText('Upload files')).toBeVisible();
    expect(screen.getByText('Drop your files or click to upload')).toBeVisible();
  });

  test('should prefer custom labels', () => {
    render(FileInput, {
      ...baseProps,
      buttonLabel: 'Add receipts',
      dropLabel: 'Drop receipts here'
    });

    expect(screen.getByText('Add receipts')).toBeVisible();
    expect(screen.getByText('Drop receipts here')).toBeVisible();
  });

  test('should format the file size in the locale', async () => {
    render(FileInput, { ...baseProps, locale: 'de-DE' });

    await userEvent.upload(getInput(), new File([new Uint8Array(202_445)], 'big.pdf'));

    expect(screen.getByText('202,4 KB')).toBeVisible();
  });
});

describe('error labels', () => {
  test('should show a message based on the reason the upload failed', async () => {
    const onchange = vi.fn().mockRejectedValue(new Error('Too large'));
    render(FileInput, {
      ...uploadProps,
      errorLabel: (error) => (error as Error).message,
      onchange
    });

    await userEvent.upload(getInput(), march);

    expect(await screen.findByText('Too large')).toBeVisible();
  });

  test('should show no status text when the function returns none', async () => {
    const onchange = vi.fn().mockRejectedValue(new Error('Unknown'));
    render(FileInput, { ...uploadProps, errorLabel: () => '', onchange });

    await userEvent.upload(getInput(), march);

    expect(await screen.findByRole('button', { name: 'More actions' })).toBeVisible();
    expect(screen.queryByText('Uploading…')).not.toBeInTheDocument();
  });
});

describe('uploading files', () => {
  test('should show the state of the upload', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload });

    await userEvent.upload(getInput(), march);

    expect(screen.getByText('Uploading…')).toBeVisible();

    calls[0].resolve();

    expect(await screen.findByText('Uploaded')).toBeVisible();
    expect(screen.queryByText('Uploading…')).not.toBeInTheDocument();
  });

  test('should not track a state when onchange does not return a promise', async () => {
    render(FileInput, { ...uploadProps, onchange: () => {} });

    await userEvent.upload(getInput(), march);

    expect(screen.queryByText('Uploading…')).not.toBeInTheDocument();
  });

  test('should show an error when the upload fails', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload });

    await userEvent.upload(getInput(), march);
    calls[0].reject(new Error('Network error'));

    expect(await screen.findByText('Upload failed')).toBeVisible();
  });

  test('should offer to retry or remove a failed file in a menu', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload });

    await userEvent.upload(getInput(), march);
    calls[0].reject(new Error('Network error'));
    await userEvent.click(await screen.findByRole('button', { name: 'More actions' }));

    expect(screen.getByRole('button', { name: 'Retry' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeVisible();
  });

  test('should upload the file again when the retry action is chosen', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload });

    await userEvent.upload(getInput(), march);
    calls[0].reject(new Error('Network error'));
    await userEvent.click(await screen.findByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(upload).toHaveBeenCalledTimes(2);
    expect(calls[1].file).toBe(march);
    expect(await screen.findByText('Uploading…')).toBeVisible();

    calls[1].resolve();

    expect(await screen.findByText('Uploaded')).toBeVisible();
  });

  test('should show the error message that the consumer derives from the reason', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, {
      ...uploadProps,
      multiple: true,
      onchange: upload,
      errorLabel: (error) => (error instanceof RangeError ? 'The file is too large' : 'Upload failed')
    });

    await userEvent.upload(getInput(), [march, april]);
    calls[0].reject(new RangeError('Too large'));
    calls[1].reject(new Error('Network error'));

    expect(await screen.findByText('The file is too large')).toBeVisible();
    expect(screen.getByText('Upload failed')).toBeVisible();
  });

  test('should treat an onchange that throws as a failed upload', async () => {
    render(FileInput, {
      ...uploadProps,
      onchange: () => {
        throw new Error('Synchronous error');
      }
    });

    await userEvent.upload(getInput(), march);

    expect(await screen.findByText('Upload failed')).toBeVisible();
  });

  test('should abort the upload when the file is removed', async () => {
    const onremove = vi.fn();
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload, onremove });

    await userEvent.upload(getInput(), march);
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(calls[0].signal.aborted).toBe(true);

    calls[0].resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(onremove).not.toHaveBeenCalled();
  });

  test('should abort the upload of a file that is replaced', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload });

    await userEvent.upload(getInput(), march);
    await userEvent.upload(getInput(), april);

    expect(calls[0].signal.aborted).toBe(true);
    expect(calls[1].signal.aborted).toBe(false);
  });

  test('should call onremove for a file that finished uploading', async () => {
    const onremove = vi.fn();
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload, onremove });

    await userEvent.upload(getInput(), march);
    calls[0].resolve();
    await screen.findByText('Uploaded');
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onremove).toHaveBeenCalledWith(march);
  });

  test('should abort pending uploads when unmounted', async () => {
    const { upload, calls } = createUpload();
    const { unmount } = render(FileInput, { ...uploadProps, onchange: upload });

    await userEvent.upload(getInput(), march);
    unmount();

    expect(calls[0].signal.aborted).toBe(true);
  });

  test('should announce state changes to assistive technology', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, onchange: upload });

    await userEvent.upload(getInput(), march);

    const row = screen.getByRole('listitem');
    expect(within(row).getByRole('status')).toHaveTextContent('march.pdf: Uploading…');

    calls[0].resolve();

    await waitFor(() => {
      expect(within(row).getByRole('status')).toHaveTextContent('march.pdf: Uploaded');
    });
  });

  test('should announce the status of every file separately', async () => {
    const { upload, calls } = createUpload();
    render(FileInput, { ...uploadProps, multiple: true, onchange: upload });

    await userEvent.upload(getInput(), [march, april]);
    calls[0].resolve();
    calls[1].reject(new Error('Network error'));

    const [marchRow, aprilRow] = screen.getAllByRole('listitem');
    await waitFor(() => {
      expect(within(aprilRow).getByRole('status')).toHaveTextContent('april.jpg: Upload failed');
      expect(within(marchRow).getByRole('status')).toHaveTextContent('march.pdf: Uploaded');
    });
  });
});

describe('trailing actions', () => {
  test('should show the remove button by default', async () => {
    render(FileInput, baseProps);

    await userEvent.upload(getInput(), march);

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();
  });

  test('should show additional actions in a menu, followed by the remove action', async () => {
    const ondownload = vi.fn();
    render(FileInput, {
      ...baseProps,
      trailingActions: (file: File) => [{ label: `Download ${file.name}`, onclick: ondownload }]
    });

    await userEvent.upload(getInput(), march);
    const menuButton = screen.getByRole('button', { name: 'More actions' });
    const menu = document.getElementById(menuButton.getAttribute('aria-controls') as string);
    const actions = within(menu as HTMLElement)
      .getAllByRole('button')
      .map((button) => button.textContent?.trim());

    expect(actions.slice(0, 2)).toEqual(['Download march.pdf', 'Delete']);

    await userEvent.click(menuButton);
    await userEvent.click(screen.getByRole('button', { name: 'Download march.pdf' }));

    expect(ondownload).toHaveBeenCalledTimes(1);
  });

  test('should remove the file from the menu', async () => {
    const onremove = vi.fn();
    render(FileInput, {
      ...baseProps,
      onremove,
      trailingActions: () => [{ label: 'Download' }]
    });

    await userEvent.upload(getInput(), march);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(screen.queryByText('march.pdf')).not.toBeInTheDocument();
    expect(onremove).toHaveBeenCalledTimes(1);
  });

  test('should only offer to cancel a file that is uploading', async () => {
    const { upload } = createUpload();
    render(FileInput, {
      ...uploadProps,
      onchange: upload,
      trailingActions: () => [{ label: 'Download' }]
    });

    await userEvent.upload(getInput(), march);

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();
  });
});

describe('formatFileSize', () => {
  test.each([
    [0, '0 B'],
    [999, '999 B'],
    [1000, '1 KB'],
    [202_445, '202.4 KB'],
    [1_452_100, '1.5 MB'],
    [3_200_000_000, '3.2 GB']
  ])('should format %d bytes as %s', (bytes, expected) => {
    expect(formatFileSize(bytes, 'en-US')).toBe(expected);
  });
});

describe('setInputFiles', () => {
  const file = new File(['march'], 'march.pdf', { type: 'application/pdf' });

  // jsdom doesn't implement `DataTransfer` or let scripts assign a `FileList`
  class FakeDataTransfer {
    files: File[] = [];

    items = {
      add: (added: File) => {
        this.files.push(added);
      }
    };
  }

  const createInput = (files: File[] = []) => ({ files }) as unknown as HTMLInputElement;

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('should replace the files of the input', () => {
    vi.stubGlobal('DataTransfer', FakeDataTransfer);
    const input = createInput();

    setInputFiles(input, [file]);

    expect(input.files).toEqual([file]);
  });

  test('should clear the input when the last file is removed', () => {
    vi.stubGlobal('DataTransfer', FakeDataTransfer);
    const input = createInput([file]);

    setInputFiles(input, []);

    expect(input.files).toEqual([]);
  });

  test('should leave an empty input untouched', () => {
    vi.stubGlobal('DataTransfer', FakeDataTransfer);
    const input = createInput();
    const { files } = input;

    setInputFiles(input, []);

    expect(input.files).toBe(files);
  });

  test('should do nothing in environments without DataTransfer', () => {
    vi.stubGlobal('DataTransfer', undefined);
    const input = createInput();
    const { files } = input;

    setInputFiles(input, [file]);

    expect(input.files).toBe(files);
  });
});
