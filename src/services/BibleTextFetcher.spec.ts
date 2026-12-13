import { BibleTextFetcher } from '@/services/BibleTextFetcher';
import type { WorkspaceLeaf } from 'obsidian';

describe('webviewer element detection', () => {
  test('accepts a webview from another window', async () => {
    const frame = document.createElement('iframe');
    document.body.appendChild(frame);
    try {
      const container = frame.contentDocument!.createElement('div');
      const webview = frame.contentDocument!.createElement('webview');
      container.appendChild(webview);
      expect(webview instanceof HTMLElement).toBe(false);

      const leaf = { view: { containerEl: container } } as unknown as WorkspaceLeaf;
      await expect(BibleTextFetcher['waitForWebviewElement'](leaf)).resolves.toBe(webview);
    } finally {
      frame.remove();
    }
  });
});
