import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { editorInfoField, type MarkdownFileInfo } from 'obsidian';
import { expect, test, vi } from 'vitest';
import { createFakeEditor } from '@/__tests__/__helpers__/createFakeEditor';
import { CreatedLinkTracker } from '@/utils/createdLinkTracker';
import { createCreatedLinkTrackingExtension } from '@/services/createdLinkTrackingExtension';

vi.mock('obsidian', async () => {
  const { StateField } = await import('@codemirror/state');
  return { editorInfoField: StateField.define({ create: () => null, update: (value) => value }) };
});

test('tracks a moved link and drops the editor identity when its view closes', () => {
  const editor = createFakeEditor('link');
  const tracker = new CreatedLinkTracker();
  const tracking = createCreatedLinkTrackingExtension(tracker);
  const info = { editor, file: { path: 'card.md' } } as unknown as MarkdownFileInfo;
  const view = new EditorView({
    state: EditorState.create({
      doc: 'link',
      extensions: [editorInfoField.init(() => info), tracking.extension],
    }),
  });
  try {
    expect(tracking.getFilePath(editor)).toBe('card.md');
    const range = tracker.track(editor, 0, 4);
    view.dispatch({ changes: { from: 0, insert: 'above\n' } });
    expect(range).toEqual({ from: 6, to: 10 });
  } finally {
    view.destroy();
  }
  expect(tracking.getFilePath(editor)).toBeNull();
});
