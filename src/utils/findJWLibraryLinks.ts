import type { Editor } from 'obsidian';
import type { BibleReference, VerseRange } from '@/types';
import { logger } from '@/utils/logger';
import { bibleTarget, finderMatches } from '@/utils/finder';

export interface JWLibraryLinkInfo {
  url: string;
  reference: BibleReference;
  lineNumber: number;
  lineText: string;
}

export interface ContentSelection {
  text: string;
  startLine: number;
  endLine: number;
}

export function parseJWLibraryLink(
  url: string,
  mode: 'read' | 'rewrite' = 'read',
): BibleReference | null {
  const target = bibleTarget(url, mode);
  if (!target) return null;
  const [first, last = first] = target.split('-');
  const book = Number(first.slice(0, 2));
  const chapter = Number(first.slice(2, 5));
  const start = Number(first.slice(5));
  if (!start) return { book, chapter };
  const endChapter = Number(last.slice(2, 5));
  return {
    book,
    chapter,
    ...(endChapter !== chapter && { endChapter }),
    verseRanges: [{ start, end: Number(last.slice(5)) }],
  };
}

export function findJWLibraryLinks(
  editor: Editor,
  selection?: ContentSelection,
  suffixInsideLink = '',
): JWLibraryLinkInfo[] {
  const links: JWLibraryLinkInfo[] = [];

  // Determine which lines to search
  const startLine = selection ? selection.startLine : 0;
  const endLine = selection ? Math.min(selection.endLine, editor.lastLine()) : editor.lastLine();

  for (let i = startLine; i <= endLine; i++) {
    const line = editor.getLine(i);
    links.push(...findJWLibraryLinksInLine(line, i, suffixInsideLink));
  }

  return links;
}

export function findJWLibraryLinksInLine(
  line: string,
  lineNumber: number,
  suffixInsideLink = '',
): JWLibraryLinkInfo[] {
  const links: JWLibraryLinkInfo[] = [];
  let previousEnd = 0;

  for (const { url, index } of finderMatches(line)) {
    const separator = line.slice(previousEnd, index);

    const reference = parseJWLibraryLink(url);

    previousEnd = reference ? index + url.length : 0;
    logger.log('reference', reference);
    if (reference) {
      // Generated multi-range links use a verse-only label after the comma.
      // Independently labelled references on the same line stay separate.
      const previous = links[links.length - 1]?.reference;
      const range = reference.verseRanges?.[0];
      if (
        previous?.verseRanges &&
        range &&
        !previous.endChapter &&
        !reference.endChapter &&
        previous.book === reference.book &&
        previous.chapter === reference.chapter &&
        isRangeContinuation(separator, range, suffixInsideLink)
      ) {
        previous.verseRanges.push(range);
        continue;
      }

      links.push({
        url,
        reference,
        lineNumber,
        lineText: line,
      });
    }
  }

  return links;
}

function isRangeContinuation(separator: string, range: VerseRange, suffix: string): boolean {
  const match = /^\),\s*\[(.*?)\]\($/.exec(separator);
  if (!match) return false;
  const label = match[1].replace(/^(\*{1,2})(.*)\1$/, '$2');
  const expected = range.start === range.end ? String(range.start) : `${range.start}-${range.end}`;
  return label === expected || label === expected + suffix;
}
