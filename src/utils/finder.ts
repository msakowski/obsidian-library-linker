import { verseCounts } from '@/consts/verseCounts';

export const FINDER = 'https://www.jw.org/finder?';
export const LEGACY_FINDER = 'jwlibrary:///finder?';
export const FINDER_URL =
  /(?:jwlibrary:\/\/\/|https:\/\/(?:www\.)?jw\.org\/)finder\?[^\s<>()\]]+/gi;

// JW.org accepts both 1001001 and 01001001 for Genesis 1:1.
// Normalize only for comparison and parsing, never to rebuild a migrated URL.
export function normalizedBibleTarget(value: string): string | null {
  if (!/^\d{7,8}(?:-\d{7,8})?$/.test(value)) return null;
  const codes = value.split('-').map((code) => code.padStart(8, '0'));
  const [start, end] = codes;
  if (end && (start.slice(0, 2) !== end.slice(0, 2) || end < start)) return null;
  for (const code of codes) {
    const book = Number(code.slice(0, 2));
    const chapter = Number(code.slice(2, 5));
    const verse = Number(code.slice(5));
    const last = verseCounts[book]?.[chapter - 1];
    if (!last || verse > last || (end && verse === 0)) return null;
  }
  return codes.join('-');
}

export function bibleTarget(url: string, mode: 'read' | 'rewrite' = 'read'): string | null {
  if (!/^(?:jwlibrary:\/\/\/|https:\/\/(?:www\.)?jw\.org\/)finder\?[^#\s]+$/i.test(url))
    return null;
  const params = new URLSearchParams(url.slice(url.indexOf('?') + 1));
  // Legacy quotes need only an unambiguous passage. Rewrites and HTTPS
  // links still require the supported finder parameters and values.
  if (mode === 'read' && url.toLowerCase().startsWith(LEGACY_FINDER)) {
    const codes = params.getAll('bible');
    return codes.length === 1 && !params.has('docid') ? normalizedBibleTarget(codes[0]) : null;
  }
  const seen = new Set<string>();
  for (const [key, value] of params) {
    if (
      seen.has(key) ||
      !['bible', 'wtlocale', 'pub', 'prefer', 'srcid'].includes(key) ||
      !/^[\w.-]+$/.test(value)
    )
      return null;
    seen.add(key);
  }
  const code = params.get('bible');
  return code ? normalizedBibleTarget(code) : null;
}

// Check the left boundary separately so this also runs on older iOS WebViews.
export function* finderMatches(text: string) {
  for (const match of text.matchAll(FINDER_URL)) {
    if (match.index && /[\w/=?:]/.test(text[match.index - 1])) continue;
    const url = match[0].replace(/[.,;:!?]+$/, '');
    yield { url, index: match.index };
  }
}

export function hasBibleLink(text: string): boolean {
  for (const { url } of finderMatches(text)) if (bibleTarget(url)) return true;
  return false;
}
