import { MarkdownView, type App, type Editor, type TFile } from 'obsidian';
import {
  legacyBibleLinks,
  replacement,
  rewriteLinks,
  type LegacyLink,
} from '@/utils/legacyBibleLinks';

export interface NoteMatches {
  file: TFile;
  path: string;
  links: LegacyLink[];
}

export interface MigrationScan {
  notes: NoteMatches[];
  count: number;
  failures: number;
}

function sourceEditor(app: App, file: TFile): Editor | undefined {
  for (const { view } of app.workspace.getLeavesOfType('markdown')) {
    if (view instanceof MarkdownView && view.file === file && view.getMode() === 'source')
      return view.editor;
  }
}

// Only keep matched destinations and offsets in memory. An incomplete pass
// must never be treated as proof that the vault has no eligible links.
export async function scanVault(app: App, signal: AbortSignal): Promise<MigrationScan> {
  const scan: MigrationScan = { notes: [], count: 0, failures: 0 };
  const files = app.vault.getMarkdownFiles();
  for (const [index, file] of files.entries()) {
    if (index && index % 50 === 0)
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    if (signal.aborted) throw new Error('Migration stopped');
    try {
      const data = sourceEditor(app, file)?.getValue() ?? (await app.vault.read(file));
      const links = legacyBibleLinks(data);
      if (links.length) {
        scan.notes.push({ file, path: file.path, links });
        scan.count += links.length;
      }
    } catch {
      scan.failures++;
    }
  }
  return scan;
}

export async function migrateNotes(
  app: App,
  notes: NoteMatches[],
  signal: AbortSignal,
): Promise<number> {
  let skipped = 0;
  for (const { file, path, links } of notes) {
    if (signal.aborted) throw new Error('Migration stopped');
    function verify(source: string) {
      const current = legacyBibleLinks(source);
      if (
        signal.aborted ||
        app.vault.getFileByPath(path) !== file ||
        current.length !== links.length ||
        current.some(({ offset, url }, i) => links[i].offset !== offset || links[i].url !== url)
      ) {
        throw new Error('Stale preview');
      }
    }
    try {
      const editor = sourceEditor(app, file);
      if (editor) {
        verify(editor.getValue());
        editor.transaction({
          changes: links.map(({ offset, url }) => ({
            from: editor.offsetToPos(offset),
            to: editor.offsetToPos(offset + url.length),
            text: replacement(url),
          })),
        });
      } else {
        await app.vault.process(file, (source) => {
          if (sourceEditor(app, file)) throw new Error('Note opened during migration');
          verify(source);
          return rewriteLinks(source, links);
        });
      }
    } catch {
      skipped++;
    }
  }
  return skipped;
}
