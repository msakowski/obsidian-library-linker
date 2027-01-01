import { MarkdownView, type App, type TFile } from 'obsidian';
import { createFakeEditor } from '@/__tests__/__helpers__/createFakeEditor';
import { migrateNotes, scanVault } from '@/services/BibleLinkMigration';

const old = '[Verse](jwlibrary:///finder?bible=43003016)';
const web = '[Verse](https://www.jw.org/finder?bible=43003016)';
const signal = new AbortController().signal;

function fixture() {
  const files = ['active.md', 'other.md', 'unchanged.md'].map((path) => ({ path }) as TFile);
  const editor = createFakeEditor(old + ' ' + old);
  editor.getValue = () => editor.getContent();
  const view = Object.assign(Object.create(MarkdownView.prototype) as MarkdownView, {
    file: files[0],
    editor,
    getMode: () => 'source',
  });
  const data = new Map([
    [files[0], 'unsaved'],
    [files[1], old],
    [files[2], 'jwlibrary:///finder?docid=77'],
  ]);
  const read = vi.fn((file: TFile) => Promise.resolve(data.get(file)!));
  const process = vi.fn((file: TFile, fn: (value: string) => string) => {
    const text = fn(data.get(file)!);
    data.set(file, text);
    return Promise.resolve(text);
  });
  const app = {
    vault: {
      getMarkdownFiles: () => files,
      getFileByPath: (path: string) => files.find((f) => f.path === path),
      read,
      process,
    },
    workspace: { getLeavesOfType: () => [{ view }] },
  } as unknown as App;
  return { app, files, editor, data, read, process };
}

test('scans without edits then writes only approved destinations, using live editor state and atomic background updates', async () => {
  const { app, files, editor, data, process } = fixture();
  const scan = await scanVault(app, signal);
  expect(scan.count).toBe(3);
  expect(scan.notes.map((n) => n.path)).toEqual(['active.md', 'other.md']);
  expect(process).not.toHaveBeenCalled();
  expect(editor.getContent()).toBe(old + ' ' + old);
  data.set(files[1], old + ' unrelated trailing edit');
  expect(await migrateNotes(app, scan.notes, signal)).toBe(0);
  expect(process).toHaveBeenCalledExactlyOnceWith(files[1], expect.any(Function));
  expect(data.get(files[1])).toBe(web + ' unrelated trailing edit');
  expect(editor.getContent()).toBe(web + ' ' + web);
  expect((await scanVault(app, signal)).count).toBe(0);
});

test('rejects stale targets, renamed files and newly introduced links', async () => {
  const { app, files, data } = fixture();
  const scan = await scanVault(app, signal);
  files[0].path = 'renamed.md';
  data.set(files[1], old.replace('016', '017'));
  data.set(files[2], old);
  expect(await migrateNotes(app, scan.notes, signal)).toBe(2);
  expect((await scanVault(app, signal)).count).toBe(4);
});

test('reports partial reads and writes and stops on unload', async () => {
  const { app, read, process } = fixture();
  read.mockRejectedValueOnce(new Error());
  expect((await scanVault(app, signal)).failures).toBe(1);
  const scan = await scanVault(app, signal);
  process.mockRejectedValueOnce(new Error());
  expect(await migrateNotes(app, scan.notes, signal)).toBe(1);
  expect((await scanVault(app, signal)).count).toBe(1);
  const abort = new AbortController();
  abort.abort();
  await expect(migrateNotes(app, scan.notes, abort.signal)).rejects.toThrow();
  expect(process).toHaveBeenCalledTimes(1);
});
