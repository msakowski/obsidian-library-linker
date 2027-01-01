import { legacyBibleLinks } from '@/utils/legacyBibleLinks';
import { findJWLibraryLinksInLine, parseJWLibraryLink } from '@/utils/findJWLibraryLinks';
import { formatJWLibraryLink } from '@/utils/formatJWLibraryLink';
import { convertLinks } from '@/utils/convertLinks';
import { createSettings } from '@/__tests__/__helpers__/createSettings';

const old = 'jwlibrary:///finder?bible=43003016&wtlocale=X';
const current = 'https://www.jw.org/finder?bible=43003016&wtlocale=X';
test('uses the verified minimal HTTPS format and reads mixed generations', () => {
  const verse = { book: 43, chapter: 3, verseRanges: [{ start: 16, end: 16 }] };
  expect(formatJWLibraryLink(verse, 'X')).toBe(current);
  const links = findJWLibraryLinksInLine(
    `[a](${old}) [b](${current}) https://jw.org/finder?wtlocale=X&bible=43003016`,
    0,
  );
  expect(links.map((l) => l.reference)).toEqual([verse, verse, verse]);
  expect(convertLinks(`[a](${old})`, 'all', createSettings())).toBe(`[a](${old})`);
});
test('does not interpret embedded, ambiguous or non-Bible URLs as passages', () => {
  for (const url of [
    old + '&docid=1',
    old + '&bible=43003018',
    current + '&custom=1',
    current + '&docid=1',
    current + '&bible=43003018',
    'https://other.example/?url=' + current,
    current.replace('www.jw.org', 'www.jw.org.example'),
  ]) {
    expect(parseJWLibraryLink(url)).toBeNull();
    expect(findJWLibraryLinksInLine(url, 0)).toEqual([]);
  }
});

test('reads seven-digit finder references and punctuation after a pasted link', () => {
  expect(
    findJWLibraryLinksInLine('See https://www.jw.org/finder?bible=1001001-1001003.', 0)[0]
      .reference,
  ).toEqual({ book: 1, chapter: 1, verseRanges: [{ start: 1, end: 3 }] });
});

test.each(['&custom=1', '&srcid=a%2Fb'])('reads legacy metadata %s for quotes only', (extra) => {
  const link = `[John](${old}${extra})`;
  expect(findJWLibraryLinksInLine(link, 0).map(({ reference }) => reference)).toEqual([
    { book: 43, chapter: 3, verseRanges: [{ start: 16, end: 16 }] },
  ]);
  expect(legacyBibleLinks(link)).toEqual([]);
  expect(convertLinks(link, 'all', { ...createSettings(), reconvertExistingLinks: true })).toBe(
    link,
  );
});
