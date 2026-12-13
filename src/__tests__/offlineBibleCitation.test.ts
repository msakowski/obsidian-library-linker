/**
 * @vitest-environment jsdom
 */
import { webcrypto } from 'crypto';
import { zipSync, strToU8 } from 'fflate';
import { VaultOfflineBibleRepository } from '@/services/VaultOfflineBibleRepository';
import { BibleEpubImportService } from '@/services/BibleEpubImportService';
import { OfflineBibleCitationProvider } from '@/services/OfflineBibleCitationProvider';
import { initializeTestBibleBooks } from './__helpers__/initializeBibleBooksForTests';
import { createInMemoryAdapter } from './__helpers__/createInMemoryAdapter';
import { splitBibleReferenceForCitation } from '@/utils/splitBibleReferenceForCitation';
import type { OfflineBibleChapter } from '@/types';

const ROOT = '.obsidian/plugins/jw-library-linker/offline-bible';

beforeAll(() => {
  if (!globalThis.crypto?.subtle) {
    Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
  }
  initializeTestBibleBooks();
});

describe('offline Bible citation flow', () => {
  test('imports an EPUB once and serves citations from local JSON', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
    <meta property="dcterms:modified">2026-04-11T12:00:00Z</meta>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <h2>1. Mose 1</h2>
    <a href="genesis1.xhtml#chapter1_verse1">1</a>
    <a href="genesis1.xhtml#chapter1_verse2">2</a>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
  <body>
    <p><span id="chapter1"></span><span id="chapter1_verse1"></span><span class="w_ch"><strong>1</strong></span> Im Anfang erschuf Gott Himmel und Erde. <span id="chapter1_verse2"></span><strong><sup>2</sup></strong> Die Erde war formlos und leer.</p>
    <div class="groupFootnote"><aside epub:type="footnote">ignored</aside></div>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.error).toBeUndefined();
    expect(importResult.success).toBe(true);
    expect(importResult.language).toBe('X');
    expect(importResult.metadata?.chapterCount).toBe(1);
    expect(importResult.metadata?.verseCount).toBe(2);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 1, end: 2 }],
      },
      'X',
    );

    const numbered = await provider.getCitation(
      { book: 1, chapter: 1, verseRanges: [{ start: 1, end: 2 }] },
      'X',
      'auto',
    );
    expect(numbered.text).toBe(
      '1 Im Anfang erschuf Gott Himmel und Erde. 2 Die Erde war formlos und leer.',
    );

    expect(citation).toEqual({
      success: true,
      source: 'offline',
      text: 'Im Anfang erschuf Gott Himmel und Erde. Die Erde war formlos und leer.',
      citation: '1. Mo. 1:1-2',
    });
  });

  test('preserves spaces when EPUB markup splits verse text across inline tags', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
    <meta property="dcterms:modified">2026-04-11T12:00:00Z</meta>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <h2>1. Mose 1</h2>
    <a href="genesis1.xhtml#chapter1_verse1">1</a>
    <a href="genesis1.xhtml#chapter1_verse2">2</a>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
  <body>
    <p>
      <span id="chapter1"></span><span id="chapter1_verse1"></span>
      <span class="w_ch"><strong>1</strong></span>
      Im Anfang erschuf Gott Himmel und Erde.
      <span id="chapter1_verse2"></span><strong><sup>2</sup></strong>
      Die Erde war formlos und leer,<span class="linebreak"></span>und Finsternis lag auf der Oberfläche der Wassertiefe.
    </p>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 1, end: 2 }],
      },
      'X',
    );

    expect(citation.success).toBe(true);
    expect(citation.text).toContain('war formlos und leer, und Finsternis');
  });

  test('imports chapters even when nav files are not sequential within a book', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <h2>1. Mose 1</h2>
    <a href="genesis1.xhtml#chapter1_verse1">1</a>
  </body>
</html>`),
      'OEBPS/bibleversenav1_3.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <h2>1. Mose 3</h2>
    <a href="genesis3.xhtml#chapter3_verse1">1</a>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p><span id="chapter1"></span><span id="chapter1_verse1"></span>Kapitel eins.</p>
  </body>
</html>`),
      'OEBPS/genesis3.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p><span id="chapter3"></span><span id="chapter3_verse1"></span>Kapitel drei.</p>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);
    expect(importResult.metadata?.chapterCount).toBe(2);

    const chapter1 = await repository.getChapter('X', 1, 1);
    const chapter3 = await repository.getChapter('X', 1, 3);

    expect(chapter1?.verses['1']).toBe('Kapitel eins.');
    expect(chapter3?.verses['1']).toBe('Kapitel drei.');
  });

  test('uses the next nav target anchor instead of assuming verse numbers are consecutive', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <h2>1. Mose 1</h2>
    <a href="genesis1.xhtml#segA">1</a>
    <a href="genesis1.xhtml#segB">2</a>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p>
      <span id="segA"></span>Vers eins.
      <span class="extra">Noch immer Vers eins.</span>
      <span id="segB"></span>Vers zwei.
    </p>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 1, end: 1 }],
      },
      'X',
    );

    expect(citation.success).toBe(true);
    expect(citation.text).toBe('Vers eins. Noch immer Vers eins.');
  });

  test('can derive verse numbers from anchors when nav link text is not plain numeric text', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <h2>1. Mose 1</h2>
    <a href="genesis1.xhtml#chapter1_verse1"><span>V. 1</span></a>
    <a href="genesis1.xhtml#chapter1_verse2"><span>V. 2</span></a>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p><span id="chapter1_verse1"></span>Erster Vers. <span id="chapter1_verse2"></span>Zweiter Vers.</p>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 1, end: 2 }],
      },
      'X',
    );

    expect(citation.success).toBe(true);
    expect(citation.text).toBe('Erster Vers. Zweiter Vers.');
  });

  test('ignores unrelated internal links outside the verse navigation container', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <div class="toolbar">
      <a href="genesis1.xhtml#appendix_note_1">1</a>
    </div>
    <ol class="verse-nav">
      <li><a href="genesis1.xhtml#chapter1_verse1">1</a></li>
      <li><a href="genesis1.xhtml#chapter1_verse2">2</a></li>
    </ol>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p>
      <span id="appendix_note_1"></span>Falscher Abschnitt.
      <span id="chapter1_verse1"></span>Erster Vers.
      <span id="chapter1_verse2"></span>Zweiter Vers.
    </p>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 1, end: 2 }],
      },
      'X',
    );

    expect(citation.success).toBe(true);
    expect(citation.text).toBe('Erster Vers. Zweiter Vers.');
  });

  test('does not pull trailing non-verse blocks into the last verse of a chapter', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <ol class="verse-nav">
      <li><a href="genesis1.xhtml#chapter1_verse1">1</a></li>
      <li><a href="genesis1.xhtml#chapter1_verse2">2</a></li>
    </ol>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p>
      <span id="chapter1_verse1"></span>Erster Vers.
      <span id="chapter1_verse2"></span>Zweiter Vers mit weiterem Satz.
    </p>
    <div class="appendix">Zusätzlicher Hinweis außerhalb des Versblocks.</div>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 2, end: 2 }],
      },
      'X',
    );

    expect(citation.success).toBe(true);
    expect(citation.text).toBe('Zweiter Vers mit weiterem Satz.');
  });

  test('keeps the lines of a poem that run on after the last verse of a chapter', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <ol class="verse-nav">
      <li><a href="genesis1.xhtml#chapter1_verse1">1</a></li>
      <li><a href="genesis1.xhtml#chapter1_verse2">2</a></li>
    </ol>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p class="sz"><span id="chapter1_verse1"></span>Erster Vers.</p>
    <p class="sl"><span id="chapter1_verse2"></span>Zweiter Vers,</p>
    <p class="sz">zweite Zeile;</p>
    <p class="ss">ש [<em>Shin</em>]</p>
    <p class="sz">dritte Zeile.</p>
    <p class="sd">(Ende der Hebräischen Schriften.)</p>
    <p class="sz">Nach dem Abschluss.</p>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 2, end: 2 }],
      },
      'X',
    );

    expect(citation.success).toBe(true);
    expect(citation.text).toBe('Zweiter Vers, zweite Zeile; dritte Zeile.');
  });

  test('keeps inline content that belongs to the last verse inside the same block', async () => {
    const adapter = createInMemoryAdapter();
    const repository = new VaultOfflineBibleRepository(adapter, ROOT);
    const importer = new BibleEpubImportService(repository);
    const provider = new OfflineBibleCitationProvider(repository, (key) => key);

    const archive = zipSync({
      mimetype: strToU8('application/epub+zip'),
      'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`),
      'OEBPS/content.opf': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<package version="3.0" xmlns="http://www.idpf.org/2007/opf" unique-identifier="BookId">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>Test Bible</dc:title>
    <dc:language>de</dc:language>
  </metadata>
</package>`),
      'OEBPS/bibleversenav1_1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <ol class="verse-nav">
      <li><a href="genesis1.xhtml#chapter1_verse1">1</a></li>
      <li><a href="genesis1.xhtml#chapter1_verse2">2</a></li>
    </ol>
  </body>
</html>`),
      'OEBPS/genesis1.xhtml': strToU8(`<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <body>
    <p>
      <span id="chapter1_verse1"></span>Erster Vers.
      <span id="chapter1_verse2"></span>Zweiter Vers,<span class="linebreak"></span>mit Nachsatz im selben Absatz.
    </p>
    <p>Anhang.</p>
  </body>
</html>`),
    });

    const importResult = await importer.importBible({
      fileData: archive,
      overwriteExisting: false,
    });

    expect(importResult.success).toBe(true);

    const citation = await provider.getCitation(
      {
        book: 1,
        chapter: 1,
        verseRanges: [{ start: 2, end: 2 }],
      },
      'X',
    );

    expect(citation.success).toBe(true);
    expect(citation.text).toBe('Zweiter Vers, mit Nachsatz im selben Absatz.');
  });
});

describe('offline Bible citation of missing and open-ended verses', () => {
  function makeChapter(
    book: number,
    chapter: number,
    verseCount: number,
    skip: number[] = [],
  ): OfflineBibleChapter {
    const verses: Record<string, string> = {};
    for (let verse = 1; verse <= verseCount; verse++) {
      if (!skip.includes(verse)) verses[String(verse)] = `v${chapter}:${verse}`;
    }
    return {
      language: 'E',
      book,
      chapter,
      verses,
      source: { sourceFileChecksum: 'sha256:abc', importedAt: '2026-11-03T00:00:00.000Z' },
    };
  }

  async function setUp(chapters: OfflineBibleChapter[]) {
    const repository = new VaultOfflineBibleRepository(createInMemoryAdapter(), ROOT);
    await repository.saveCorpus(
      {
        language: 'E',
        sourceFileName: 'nwt_E.epub',
        sourceFileChecksum: 'sha256:abc',
        importedAt: '2026-11-03T00:00:00.000Z',
        bookCount: 1,
        chapterCount: chapters.length,
        verseCount: chapters.reduce((sum, c) => sum + Object.keys(c.verses).length, 0),
      },
      chapters,
    );
    return new OfflineBibleCitationProvider(repository, (key) => key);
  }

  test('fails a range with an ordinary missing verse so the caller can fall back', async () => {
    // John 3:17 was not extracted by the importer.
    const provider = await setUp([makeChapter(43, 3, 36, [17])]);

    const result = await provider.getCitation(
      { book: 43, chapter: 3, verseRanges: [{ start: 16, end: 18 }] },
      'E',
    );

    expect(result.success).toBe(false);
    expect(result.text).toBe('');
  });

  test('skips a verse the translation omits', async () => {
    const provider = await setUp([makeChapter(40, 17, 27, [21])]);

    const result = await provider.getCitation(
      { book: 40, chapter: 17, verseRanges: [{ start: 20, end: 22 }] },
      'E',
    );

    expect(result).toMatchObject({ success: true, text: 'v17:20 v17:22' });
  });

  test('fails an explicit end past the chapter, even at 176 or more', async () => {
    const provider = await setUp([makeChapter(43, 3, 36)]);

    for (const end of [176, 177]) {
      const result = await provider.getCitation(
        { book: 43, chapter: 3, verseRanges: [{ start: 16, end }] },
        'E',
      );
      expect(result.success).toBe(false);
    }
  });

  test('resolves an open-ended cross-chapter part through the final verse', async () => {
    const provider = await setUp([makeChapter(43, 3, 36), makeChapter(43, 4, 54)]);

    // John 3:35-4:2
    const parts = splitBibleReferenceForCitation({
      book: 43,
      chapter: 3,
      endChapter: 4,
      verseRanges: [{ start: 35, end: 2 }],
    });
    const results = await Promise.all(parts.map((part) => provider.getCitation(part, 'E')));

    expect(results.map((result) => result.success)).toEqual([true, true]);
    expect(results.map((result) => result.text)).toEqual(['v3:35 v3:36', 'v4:1 v4:2']);
  });
});
