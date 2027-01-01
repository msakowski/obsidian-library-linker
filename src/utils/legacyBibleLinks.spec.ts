import { legacyBibleLinks, rewriteLinks } from '@/utils/legacyBibleLinks';

const old = 'jwlibrary:///finder?';
const web = 'https://www.jw.org/finder?';
const verse = old + 'wtlocale=X&bible=43003016&pub=nwtsty';

test('changes destinations only, preserving titles, labels, CRLF, repeated and handwritten links', () => {
  const text = [
    '[**✍️**](<' + verse + '> "Title") and [' + verse + '](' + verse + ')',
    '> [v](' + old + 'bible=40003013-40004002)',
    '<' + verse + '> ' + verse + '.',
    '[ref]: ' + old + 'bible=43003000',
  ].join('\r\n');
  const links = legacyBibleLinks(text);
  expect(links).toHaveLength(6);
  const result = rewriteLinks(text, links);
  expect(result).toBe(
    text
      .split(old)
      .join(web)
      .replace('[' + web, '[' + old),
  );
  expect(legacyBibleLinks(result)).toEqual([]);
});

test('excludes examples, embeds, properties, comments, other schemes and ambiguous or invalid targets', () => {
  const link = '[x](' + verse + ')';
  const lines = [
    '---',
    'link: ' + verse,
    '---',
    '`' + link + '`',
    '~~~md',
    link,
    '~~~',
    '',
    '    ' + link,
    '',
    '%% ' + link + ' %%',
    '<!-- ' + link + ' -->',
    '!' + link,
    '[label](https://other.example/?url=' + verse + ')',
    '[text](jwpub://b/NWTR/43:3:16-43:3:16)',
    '[text](https://www.jw.org/finder?bible=43003016)',
    ...[
      'docid=77',
      'bible=43003016&docid=7',
      'bible=43003016&bible=43003017',
      'bible=43003016&unknown=1',
      'bible=43003016#fragment',
      'bible=43003016&par=2',
      'bible=43003016x',
      'bible=43003037',
      'bible=43022001',
      'bible=43008004',
      'bible=43003017-43003016',
      'bible=43003016-44001001',
      'bible=43003000-43003016',
      'bible=99001001',
    ].map((q) => '[x](' + old + q + ')'),
  ];
  expect(legacyBibleLinks(lines.join('\n'))).toEqual([]);
});

test('handwritten Genesis targets may omit the book padding', () => {
  const link = '[Genesis](' + old + 'bible=1001001-1001003&wtlocale=E)';
  expect(rewriteLinks(link, legacyBibleLinks(link))).toBe(link.replace(old, web));
});

test('keeps table separators and does not change code samples inside callouts', () => {
  const row = '|A|' + verse + '|B|';
  const sample = '> ~~~\n> ' + verse + '\n> ~~~';
  const text = row + '\n\n' + sample;
  expect(rewriteLinks(text, legacyBibleLinks(text))).toBe(row.replace(old, web) + '\n\n' + sample);
});

test.each([verse, 'photo.png', verse.replace(old, web)])(
  'migrates only the link around image %s',
  (image) => {
    const label = `[![alt](${image})]`;
    const source = `${label}(${verse} "${verse}")`;
    const links = legacyBibleLinks(source);
    expect(links).toEqual([{ offset: label.length + 1, url: verse }]);
    const result = rewriteLinks(source, links);
    expect(result).toBe(`${label}(${verse.replace(old, web)} "${verse}")`);
    expect(legacyBibleLinks(result)).toEqual([]);
  },
);
