import { Platform, requestUrl } from 'obsidian';
import { BibleTextFetcher } from '@/services/BibleTextFetcher';
import { ConfiguredBibleCitationProvider } from '@/services/ConfiguredBibleCitationProvider';
import { OfflineBibleCitationProvider } from '@/services/OfflineBibleCitationProvider';
import { OnlineBibleCitationProvider } from '@/services/OnlineBibleCitationProvider';
import { VaultOfflineBibleRepository } from '@/services/VaultOfflineBibleRepository';
import { DEFAULT_SETTINGS } from '@/main';
import { createInMemoryAdapter } from '@/__tests__/__helpers__/createInMemoryAdapter';
import { initializeTestBibleBooks } from '@/__tests__/__helpers__/initializeBibleBooksForTests';
import { createFakeEditor } from '@/__tests__/__helpers__/createFakeEditor';
import { convertBibleTextToMarkdownLink } from '@/utils/convertBibleTextToMarkdownLink';
import {
  insertBibleQuoteForCreatedLink,
  insertAllBibleQuotes,
  insertBibleQuoteAtCursor,
} from '@/utils/insertBibleQuotes';
import type { BibleReference } from '@/types';

const reference: BibleReference = { book: 1, chapter: 1, verseRanges: [{ start: 1, end: 2 }] };
const wol =
  '<span id="v1-1-1-2">continued.</span><span id="v1-1-1-1"><a class="cl">1</a>First<a class="fn">*</a></span><span id="v1-1-2-1"><a class="vl">2</a>Second.</span><span id="v1-1-4-1"><a class="vl">4</a>Fourth.</span>';
const jw =
  '<span id="v1001001"><span class="chapterNum">1</span>First continued.</span><span id="v1001002"><sup class="verseNum">2</sup>Second.</span><span id="v1001004"><sup class="verseNum">4</sup>Fourth.</span>';

beforeAll(() => initializeTestBibleBooks());
beforeEach(() => {
  vi.clearAllMocks();
  BibleTextFetcher.clearCache();
  Object.assign(Platform, { isDesktopApp: false, isMobileApp: true });
});

async function setup(offline: boolean) {
  const settings = structuredClone(DEFAULT_SETTINGS);
  const repository = new VaultOfflineBibleRepository(createInMemoryAdapter(), 'offline');
  if (offline) {
    await repository.saveCorpus(
      {
        language: 'E',
        sourceFileName: 'test.epub',
        sourceFileChecksum: 'test',
        importedAt: '',
        bookCount: 1,
        chapterCount: 1,
        verseCount: 3,
      },
      [
        {
          language: 'E',
          book: 1,
          chapter: 1,
          verses: { '1': 'First continued.', '2': 'Second.', '4': 'Fourth.' },
          source: { sourceFileChecksum: 'test', importedAt: '' },
        },
      ],
    );
  }
  const provider = new ConfiguredBibleCitationProvider(
    () => settings,
    new OfflineBibleCitationProvider(repository, (key) => key),
    new OnlineBibleCitationProvider(),
    (key) => key,
  );
  return { settings, provider };
}

describe.each(['offline', 'WOL fallback', 'jw.org fallback'])('%s verse numbers', (source) => {
  beforeEach(() => {
    vi.mocked(requestUrl).mockResolvedValue({
      status: 200,
      text: source === 'WOL fallback' ? wol : jw,
    } as Awaited<ReturnType<typeof requestUrl>>);
  });

  test('defaults to plain text and applies setting changes without reimporting or refetching', async () => {
    const { settings, provider } = await setup(source === 'offline');
    expect((await provider.getCitation(reference, 'E')).text).toBe('First continued. Second.');
    settings.bibleQuote.includeVerseNumbers = true;
    expect(await provider.getCitation(reference, 'E')).toMatchObject({
      success: true,
      source: source === 'offline' ? 'offline' : 'online',
      text: '1 First continued. 2 Second.',
    });
    settings.bibleQuote.includeVerseNumbers = false;
    expect((await provider.getCitation(reference, 'E')).text).toBe('First continued. Second.');
    expect(requestUrl).toHaveBeenCalledTimes(source === 'offline' ? 0 : 1);
  });

  test('keeps single verses unnumbered and preserves numbers across gaps', async () => {
    const { settings, provider } = await setup(source === 'offline');
    settings.bibleQuote.includeVerseNumbers = true;
    expect(
      (await provider.getCitation({ ...reference, verseRanges: [{ start: 2, end: 2 }] }, 'E')).text,
    ).toBe('Second.');
    expect(
      (
        await provider.getCitation(
          {
            ...reference,
            verseRanges: [
              { start: 1, end: 2 },
              { start: 4, end: 4 },
            ],
          },
          'E',
        )
      ).text,
    ).toBe('1 First continued. 2 Second. 4 Fourth.');
  });

  test('does not insert partial quotes for missing verses or cross-chapter references', async () => {
    const { settings, provider } = await setup(source === 'offline');
    settings.bibleQuote.includeVerseNumbers = true;
    for (const selection of [
      { ...reference, verseRanges: [{ start: 1, end: 3 }] },
      { ...reference, endChapter: 2 },
    ]) {
      expect(await provider.getCitation(selection, 'E')).toMatchObject({
        success: false,
        text: '',
      });
    }
  });
});

test('numbered quotes still respect disabled online fallback', async () => {
  const { settings, provider } = await setup(false);
  settings.bibleQuote.includeVerseNumbers = true;
  settings.offlineBible.allowOnlineFallback = false;
  expect(await provider.getCitation(reference, 'E')).toMatchObject({
    success: false,
    source: 'offline',
  });
  expect(requestUrl).not.toHaveBeenCalled();
});

describe.each([insertAllBibleQuotes, insertBibleQuoteAtCursor])('%s', (insert) => {
  test('quotes a styled gapped reference once with both links and actual verse numbers', async () => {
    const { settings, provider } = await setup(true);
    settings.bibleQuote.includeVerseNumbers = true;
    settings.bibleQuote.template = '{bibleRefLinked} | {quote}';
    settings.fontStyle = 'bold';
    settings.suffixInsideLink = '!';
    settings.suffixOutsideLink = '';
    const line = convertBibleTextToMarkdownLink(
      {
        ...reference,
        verseRanges: [
          { start: 1, end: 1 },
          { start: 4, end: 4 },
        ],
      },
      settings,
    )!;
    const editor = createFakeEditor(line);
    await insert(editor, settings, provider);
    expect(editor.getContent()).toBe(line + ' | 1 First continued. 4 Fourth.');
    expect(requestUrl).not.toHaveBeenCalled();
  });

  test('keeps independently labelled references in the same chapter separate', async () => {
    const { settings, provider } = await setup(true);
    settings.bibleQuote.includeVerseNumbers = true;
    settings.bibleQuote.template = '{quote}';
    const editor = createFakeEditor(
      '[Gen 1:1](https://www.jw.org/finder?bible=01001001), [Gen 1:4](https://www.jw.org/finder?bible=01001004)',
    );
    await insert(editor, settings, provider);
    expect(editor.getContent()).toBe('First continued.\n\nFourth.');
  });

  test('does not misread the last verse of another chapter as a verse of the first', async () => {
    const { settings, provider } = await setup(true);
    settings.bibleQuote.includeVerseNumbers = true;
    settings.offlineBible.allowOnlineFallback = false;
    const line = 'https://www.jw.org/finder?bible=01001001-01002002';
    const editor = createFakeEditor(line);
    await insert(editor, settings, provider);
    expect(editor.getContent()).toBe(line);
  });

  test('leaves a gapped reference intact when a selected verse is missing', async () => {
    const { settings, provider } = await setup(true);
    settings.bibleQuote.includeVerseNumbers = true;
    settings.offlineBible.allowOnlineFallback = false;
    const line = convertBibleTextToMarkdownLink(
      {
        ...reference,
        verseRanges: [
          { start: 1, end: 1 },
          { start: 3, end: 3 },
        ],
      },
      settings,
    )!;
    const editor = createFakeEditor(line);
    await insert(editor, settings, provider);
    expect(editor.getContent()).toBe(line);
    expect(requestUrl).not.toHaveBeenCalled();
  });
});

test.each([false, true])(
  'automatic quote spanning two chapters with numbering %s',
  async (enabled) => {
    const { settings, provider } = await setup(true);
    settings.bibleQuote.autoInsertOnLinkCreation = true;
    settings.bibleQuote.includeVerseNumbers = enabled;
    settings.bibleQuote.template = '{bibleRefLinked}\n> {quote}';
    // The last offline verse and the first online verse are each a single-verse part.
    vi.mocked(requestUrl).mockResolvedValue({
      status: 200,
      text: '<span id="v1-2-1-1"><a class="cl">2</a>Next chapter.</span>',
    } as Awaited<ReturnType<typeof requestUrl>>);
    const selection = { ...reference, endChapter: 2, verseRanges: [{ start: 4, end: 1 }] };
    const link = convertBibleTextToMarkdownLink(selection, settings)!;
    const editor = createFakeEditor(link, { line: 0, ch: link.length });
    const result = await insertBibleQuoteForCreatedLink(editor, selection, settings, provider, {
      line: 0,
      linkUrl: 'https://www.jw.org/finder?bible=01001004-01002001&wtlocale=E',
      createdLink: link,
    });
    expect(result.inserted).toBe(true);
    const text = enabled ? '4 Fourth. 1 Next chapter.' : 'Fourth. Next chapter.';
    expect(editor.getContent()).toBe(link.trim() + '\n> ' + text + '\n');
    expect(requestUrl).toHaveBeenCalledOnce();
  },
);

test('preserves actual verse numbers across a known omission', async () => {
  const { settings, provider } = await setup(false);
  settings.bibleQuote.includeVerseNumbers = true;
  vi.mocked(requestUrl).mockResolvedValue({
    status: 200,
    text: '<span id="v40-17-20-1">Before.</span><span id="v40-17-22-1">After.</span>',
  } as Awaited<ReturnType<typeof requestUrl>>);
  expect(
    await provider.getCitation(
      { book: 40, chapter: 17, verseRanges: [{ start: 20, end: 22 }] },
      'E',
    ),
  ).toMatchObject({
    success: true,
    text: '20 Before. 22 After.',
  });
});
