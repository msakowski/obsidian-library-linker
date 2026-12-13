import type { Editor } from 'obsidian';
import type { BibleReference, VerseRange } from '@/types';
import { logger } from './logger';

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

function parseSingleBibleCode(code: string): BibleReference | null {
  if (code.length !== 8) return null;

  const book = parseInt(code.substring(0, 2), 10);
  const chapter = parseInt(code.substring(2, 5), 10);
  const verse = parseInt(code.substring(5, 8), 10);

  if (isNaN(book) || isNaN(chapter) || isNaN(verse)) return null;

  if (verse === 0) return { book, chapter };

  return {
    book,
    chapter,
    verseRanges: [{ start: verse, end: verse }],
  };
}

export function parseJWLibraryLink(url: string): BibleReference | null {
  // Parse jwlibrary:///finder?bible={bookChapterVerse} format
  const match = url.match(/jwlibrary:\/\/\/finder\?bible=(\d{8}(?:-\d{8})?)(?:&|$)/);
  if (!match) return null;

  const bibleCode = match[1];

  // Handle range format (e.g., 40005003-40005005)
  if (bibleCode.includes('-')) {
    const [start, end] = bibleCode.split('-');
    const startRef = parseSingleBibleCode(start);
    const endRef = parseSingleBibleCode(end);

    if (!startRef?.verseRanges || !endRef?.verseRanges) return null;

    return {
      book: startRef.book,
      chapter: startRef.chapter,
      // A cross-chapter range (e.g. Matt. 3:1-4:11) keeps its last chapter,
      // otherwise the end verse would be read inside the first chapter. The
      // end of a range spanning two books is not a chapter of the first one.
      ...(endRef.book === startRef.book &&
        endRef.chapter > startRef.chapter && { endChapter: endRef.chapter }),
      verseRanges: [
        {
          start: startRef.verseRanges[0].start,
          end: endRef.verseRanges[0].start,
        },
      ],
    };
  }

  return parseSingleBibleCode(bibleCode);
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
  const jwLibraryRegex = /jwlibrary:\/\/\/finder\?bible=\d{8}(?:-\d{8})?(?:&[^)\s]*)?/g;
  let previousEnd = 0;

  for (const match of line.matchAll(jwLibraryRegex)) {
    const separator = line.slice(previousEnd, match.index);

    const reference = parseJWLibraryLink(match[0]);

    previousEnd = reference ? match.index + match[0].length : 0;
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
        url: match[0],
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
