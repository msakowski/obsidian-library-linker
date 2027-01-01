import { linkUnlinkedBibleReferences } from '@/utils/linkUnlinkedBibleReferences';
import type { LinkReplacerSettings } from '@/types';
import { TEST_DEFAULT_SETTINGS } from 'mocks/plugin';
import { initializeTestBibleBooks } from './__helpers__/initializeBibleBooksForTests';
import type { Mock } from 'vitest';

interface CallbackArgs {
  changes: Array<{
    from: { line: number; ch: number };
    to: { line: number; ch: number };
    text: string;
  }>;
  error: string | undefined;
}

beforeAll(() => {
  initializeTestBibleBooks();
});

describe('linkUnlinkedBibleReferences', () => {
  let settings: LinkReplacerSettings;
  let callbackMock: Mock<(args: CallbackArgs) => void>;

  const testText = `How can we respond appreciatively to Jehovah for having provided the ransom? By giving his work priority in our life. (Matt. 6:33) After all, Jesus died "so that those who live should live no longer for themselves, but for him who died for them and was raised up." (2 Cor. 5:15) We certainly do not want to miss the purpose of Jehovah's undeserved kindness.​—Read 2 Corinthians 6:1-3, 6-12.`;
  beforeEach(() => {
    settings = TEST_DEFAULT_SETTINGS;

    callbackMock = vi.fn<(args: CallbackArgs) => void>();
  });

  test('should find and create links for Bible references', () => {
    // Act
    linkUnlinkedBibleReferences(testText, settings, callbackMock);

    // Assert
    expect(callbackMock).toHaveBeenCalled();

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();

    // Should have 3 changes (one for each Bible reference)
    expect(callbackArgs.changes.length).toBe(3);

    // Check each reference was linked correctly
    const changes = callbackArgs.changes;

    // First reference: Matt. 6:33
    expect(changes[0].text).toBe(
      '[Matt. 6:33](https://www.jw.org/finder?bible=40006033&wtlocale=E)',
    );

    // Second reference: 2 Cor. 5:15
    expect(changes[1].text).toBe(
      '[2 Cor. 5:15](https://www.jw.org/finder?bible=47005015&wtlocale=E)',
    );

    // Third reference: 2 Corinthians 6:1-3, 6-12
    expect(changes[2].text).toContain('2 Corinthians 6:1-3');
    expect(changes[2].text).toContain('6-12');
    expect(changes[2].text).toContain('https://www.jw.org/finder?bible=');
  });

  test('should not link Bible references that are already links', () => {
    // Arrange
    const textWithExistingLinks = `How can we respond appreciatively to Jehovah for having provided the ransom? By giving his work priority in our life. ([Matt. 6:33](https://www.jw.org/finder?bible=40006033&wtlocale=E)) After all, Jesus died "so that those who live should live no longer for themselves, but for him who died for them and was raised up." (2 Cor. 5:15) We certainly do not want to miss the purpose of Jehovah's undeserved kindness.​—Read 2 Corinthians 6:1-3, 6-12.`;

    // Act
    linkUnlinkedBibleReferences(textWithExistingLinks, settings, callbackMock);

    // Assert
    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();

    // Should have found and linked 2 references, not 3
    expect(callbackArgs.changes.length).toBe(2);
  });

  test('should call callback with error when no Bible references are found', () => {
    // Arrange
    const textWithNoReferences = `How can we respond appreciatively to Jehovah for having provided the ransom? By giving his work priority in our life. After all, Jesus died "so that those who live should live no longer for themselves, but for him who died for them and was raised up." We certainly do not want to miss the purpose of Jehovah's undeserved kindness.`;

    // Act
    linkUnlinkedBibleReferences(textWithNoReferences, settings, callbackMock);

    // Assert
    expect(callbackMock).toHaveBeenCalledWith({
      changes: [],
      error: 'notices.noBibleReferencesFound',
    });
  });

  describe('should not link false-positive regex matches', () => {
    test('should not link timestamps or durations', () => {
      const text = `The video12:34 timestamp shows the key moment. Check runtime3:45 for details.`;

      linkUnlinkedBibleReferences(text, settings, callbackMock);

      expect(callbackMock).toHaveBeenCalledWith({
        changes: [],
        error: 'notices.noBibleReferencesFound',
      });
    });

    test('should not link technical notation', () => {
      const text = `Connect to port8:80 and check section4:2 of the manual.`;

      linkUnlinkedBibleReferences(text, settings, callbackMock);

      expect(callbackMock).toHaveBeenCalledWith({
        changes: [],
        error: 'notices.noBibleReferencesFound',
      });
    });

    test('should not link version-like patterns', () => {
      const text = `See release2:0 changelog and build12:1 notes.`;

      linkUnlinkedBibleReferences(text, settings, callbackMock);

      expect(callbackMock).toHaveBeenCalledWith({
        changes: [],
        error: 'notices.noBibleReferencesFound',
      });
    });

    test('should only link real Bible references and skip false positives in mixed text', () => {
      const text = `Check video12:34 for context. Also read John 3:16 for encouragement. The step2:5 guide is helpful.`;

      linkUnlinkedBibleReferences(text, settings, callbackMock);

      const callbackArgs = callbackMock.mock.calls[0][0];
      expect(callbackArgs.error).toBeUndefined();
      expect(callbackArgs.changes.length).toBe(1);
      expect(callbackArgs.changes[0].text).toBe(
        '[John 3:16](https://www.jw.org/finder?bible=43003016&wtlocale=E)',
      );
    });
  });

  test('should find and create links for Korean multi-word references', () => {
    const koreanSettings: LinkReplacerSettings = {
      ...TEST_DEFAULT_SETTINGS,
      language: 'KO',
    };

    const koreanText = '요한 1서 1:1을 읽어보세요.';

    linkUnlinkedBibleReferences(koreanText, koreanSettings, callbackMock);

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();
    expect(callbackArgs.changes.length).toBe(1);
    expect(callbackArgs.changes[0].text).toContain('https://www.jw.org/finder?bible=');
  });

  test('should find and create links for Korean digit-suffixed references', () => {
    const koreanSettings: LinkReplacerSettings = {
      ...TEST_DEFAULT_SETTINGS,
      language: 'KO',
    };

    const koreanText = '요1 1:1을 읽어보세요.';

    linkUnlinkedBibleReferences(koreanText, koreanSettings, callbackMock);

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();
    expect(callbackArgs.changes.length).toBe(1);
    expect(callbackArgs.changes[0].text).toContain('https://www.jw.org/finder?bible=');
  });

  test('should find and create links for Vietnamese hyphenated references', () => {
    const vietnameseSettings: LinkReplacerSettings = {
      ...TEST_DEFAULT_SETTINGS,
      language: 'VT',
    };

    const vietnameseText = 'Hãy đọc Lê-vi 25:1 và Ru-tơ 1:1.';

    linkUnlinkedBibleReferences(vietnameseText, vietnameseSettings, callbackMock);

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();
    expect(callbackArgs.changes.length).toBe(2);
  });

  test('should find and create links for Vietnamese multi-word references', () => {
    const vietnameseSettings: LinkReplacerSettings = {
      ...TEST_DEFAULT_SETTINGS,
      language: 'VT',
    };

    const vietnameseText = 'Sáng thế 1:1 là câu đầu tiên.';

    linkUnlinkedBibleReferences(vietnameseText, vietnameseSettings, callbackMock);

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();
    expect(callbackArgs.changes.length).toBe(1);
  });

  test('should find and link single-chapter books without colon (English)', () => {
    const text = 'Read Jude 3 and Philemon 5 for encouragement.';

    linkUnlinkedBibleReferences(text, settings, callbackMock);

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();
    expect(callbackArgs.changes.length).toBe(2);
    expect(callbackArgs.changes[0].text).toContain('https://www.jw.org/finder?bible=65001003');
    expect(callbackArgs.changes[1].text).toContain('https://www.jw.org/finder?bible=57001005');
  });

  test('should find and link single-chapter books without colon (German)', () => {
    const germanSettings: LinkReplacerSettings = {
      ...TEST_DEFAULT_SETTINGS,
      language: 'X',
    };

    const text = 'Lies Judas 3 und 3. Johannes 14.';

    linkUnlinkedBibleReferences(text, germanSettings, callbackMock);

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();
    expect(callbackArgs.changes.length).toBe(2);
    expect(callbackArgs.changes[0].text).toContain('https://www.jw.org/finder?bible=65001003');
    expect(callbackArgs.changes[1].text).toContain('https://www.jw.org/finder?bible=64001014');
  });

  test('should preserve spaces around Bible references when converting to links', () => {
    // Arrange
    const textWithSpaces = `Some text before John 3:16 and some text after.`;

    // Act
    linkUnlinkedBibleReferences(textWithSpaces, settings, callbackMock);

    // Assert
    expect(callbackMock).toHaveBeenCalled();

    const callbackArgs = callbackMock.mock.calls[0][0];
    expect(callbackArgs.error).toBeUndefined();
    expect(callbackArgs.changes.length).toBe(1);

    const change = callbackArgs.changes[0];

    // The change should only replace the Bible reference itself, not the surrounding spaces
    // "Some text before John 3:16 and some text after."
    //                   ^         ^
    //                   17        25 (John 3:16 is 8 characters)
    expect(change.from.ch).toBe(17); // Position after "Some text before "
    expect(change.to.ch).toBe(26); // Position before " and some text after"

    // The replacement text should be the markdown link
    expect(change.text).toBe('[John 3:16](https://www.jw.org/finder?bible=43003016&wtlocale=E)');

    // Verify the final text would preserve spaces by reconstructing what the result would be
    const originalLine = textWithSpaces;
    const beforeReference = originalLine.substring(0, change.from.ch);
    const afterReference = originalLine.substring(change.to.ch);
    const resultText = beforeReference + change.text + afterReference;

    expect(resultText).toBe(
      'Some text before [John 3:16](https://www.jw.org/finder?bible=43003016&wtlocale=E) and some text after.',
    );
  });
});
