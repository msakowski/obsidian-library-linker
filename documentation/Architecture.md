# Architecture and testing

Read relevant sections when changing reference parsing, localization, settings, offline data, or tests.

## Architecture

- `src/main.ts`: plugin lifecycle, command registration, and `DEFAULT_SETTINGS`. Keep lifecycle code focused; delegate feature logic.
- `src/BibleReferenceSuggester.ts`: reference suggestions and silent detection.
- `src/ConvertSuggester.ts`: conversion selection modal.
- `src/settings/`: settings tab, sections, controls, and language suggestions.
- `src/services/`: translations, Bible text fetching, configured online/offline citation providers, EPUB import, vault offline storage, and plugin data paths. Quote insertion reads `bibleQuote.includeVerseNumbers` once per quote. It passes `always` for each part of a numbered multi-part quote, `auto` for a single range that may contain several verses, or `off` for plain text. Direct configured lookups default to the saved preference. Offline storage keeps verse text unchanged; offline lookup and online HTML extraction share `formatQuotedVerses()` to number multi-verse quotes. Online cache entries contain raw chapter HTML, so toggling the setting needs no refetch.
- `src/stores/bibleBooks.ts`: book data cache.
- `src/utils/`: parsers, formatters, conversion, quote insertion, and logger.
- `src/consts/`: chapter counts and language metadata.
- `src/types.ts`: shared types and settings interfaces.
- `src/__tests__/`: existing tests, mocks, and helpers; new colocated specs are also discovered.
- `locale/*.yaml`: translated UI strings.
- `locale/bibleBooks/*.yaml`: Bible book names and aliases by JW Library language code.
- `esbuild.config.mjs` and `esbuild-yaml-plugin.mjs`: CJS bundle and bundled YAML data. Obsidian and host modules remain external.

### Languages and reference flow

- `Locale` codes such as `en` and `de` select UI strings through `TranslationService`, using Obsidian's `getLanguage()`.
- `Language` codes such as `E` and `X` select JW Library book names and link targets through plugin settings. Keep these two systems distinct.
- UI YAML is bundled as `BUNDLED_LOCALES` through `locale:all`.
- Call `loadBibleBooks()` before `getBibleBooks()`; the store uses `Map<Language, BibleBook[]>`.
- Input → `parseBibleReference()` → `BibleReference` → `formatJWLibraryLink()` → `convertBibleTextToMarkdownLink()`.
- `BibleReference` contains `book`, `chapter`, optional `endChapter`, and optional `verseRanges`. A single-verse `VerseRange` has equal `start` and `end`. Absent `verseRanges` means whole-chapter navigation (verse `000` in the link); it is not a verse-zero quotation request.
- Utility errors use translation keys as messages, for example `errors.invalidReferenceFormat`.
- Follow [Contributing a new language](../LOCALIZATION.md#contributing-a-new-language) when adding language support.

### Quotes from suggestions

The plain link action uses `bibleQuote.autoInsertOnLinkCreation` (off by default). The explicit quote action requests one quote independently of that setting. The open action skips quote scheduling. The quote text comes from the configured citation provider, so it follows the offline Bible settings: offline first, online fallback only when enabled.

- `BibleReferenceSuggester` calls `AutoBibleQuoteInserter.scheduleForCreatedLink()` after it writes a link. It returns at once; the lookup never runs in the typing path.
- `src/services/AutoBibleQuoteInserter.ts` skips whole-chapter links and references of more than `MAX_QUOTE_CHAPTERS` chapters, records the note of the editor, keeps one lookup per link, and checks again when the text arrives that automatic insertion is still enabled for automatic requests, the plugin loaded, and the note unchanged. Failures show a notice and leave the note untouched; while no Bible text is available at all, automatic requests show that notice once per session and language. Explicit requests always report lookup failures.
- `src/utils/createdLinkTracker.ts` (`CreatedLinkTracker`) follows the created link by document offsets through every edit made during the lookup, so the quote goes next to that very occurrence even when the same verse is cited elsewhere. The whole created reference must still be there unchanged before anything is written.
- `src/services/createdLinkTrackingExtension.ts` is the CodeMirror extension registered with `registerEditorExtension()`: it maps edits through the tracker and tells which note an `Editor` shows.
- `insertBibleQuoteForCreatedLink()` in `src/utils/insertBibleQuotes.ts` writes the quote in its own transaction origin, so undo removes the quote without the link.
- `src/services/listQuoteEnterExtension.ts` is a high-precedence Enter keymap, active only while the setting is on (read on each key press): at the end of a list item followed by its quote, it starts the next item after the quote. It returns `false` in every other case so Obsidian's own list handling runs.

## Test support

- Vitest uses `jsdom` and globals (`describe`, `test`, `expect`, `vi`); import helper types such as `Mock`, `Mocked`, or `MockInstance` from `vitest` as needed.
- Mock Obsidian through `src/__tests__/__mocks__/obsidian.ts`. Aliases in `vitest.config.ts` also provide `electron`, `locale:all`, `@/`, and `mocks/`.
- Use `initializeBibleBooksForTests()` to preload books and `createSettings()` for typed settings. Reuse the in-memory adapter helper for vault storage tests.

## Runtime and build

- `src/main.ts` is bundled by esbuild into root `main.js` as CommonJS; Obsidian and host-provided modules stay external.
- The plugin supports desktop and mobile (`manifest.json` has `isDesktopOnly: false`). Keep Node/Electron usage out of mobile paths.
- `styles.css` is a tracked stylesheet. The current esbuild configuration builds JavaScript only; there is no CSS generator, Tailwind pipeline, or `src/styles.src.css`.
- Use `logger` from `@/utils/logger`. It prefixes output with `[JWLinker]`; warnings/errors remain enabled in production, other levels require the build-time `DEBUG=true` flag.
- Keep initialization light; load large data on demand, batch storage access, and debounce repeated expensive events.

## Finder links and vault migration

New links use the same HTTPS finder endpoint on desktop and mobile. The OS chooses the handler. A browser can receive the link, so neither native routing nor offline navigation is guaranteed. No shell, platform override, network lookup or protocol registration is involved. Keep JW Library language codes separate from UI locales.

- `src/utils/finder.ts` defines the endpoint and validates Bible targets. The quote and list paths accept extra metadata on legacy URLs with one valid Bible target and no document target. Migration and reconversion use the strict parameter allowlist, as does HTTPS parsing. Keep the explicit selection converter separate from bulk migration. It can intentionally reformat references and translate supported publication targets.
- `src/utils/legacyBibleLinks.ts` parses only candidate notes, skips frontmatter and uses Markdown source offsets. It accepts known finder parameters and a single seven- or eight-digit Bible code or ordered same-book range. A standalone verse field of `000` means a chapter. Invalid and omitted endpoints are skipped. For inline links, use the end of the parsed label to locate the destination, since the label can contain a linked image. The migration replaces only the URL prefix, preserving original query text. It never follows a link while scanning.
- `src/services/BibleLinkMigration.ts` scans Markdown files sequentially. It compares destinations and offsets again within an editor transaction preparation or the synchronous `Vault.process` callback. If the file identity or matches changed, skip that file. A write failure does not roll back earlier notes. A complete follow-up scan must verify zero eligible links before hiding the UI.
- `src/settings/sections/bibleLinkMigration.ts` owns the in-memory preview and disables overlapping runs. Plugin unload cancels remaining work. Only `bibleLinkMigration.detected` and `complete` persist through vault-specific plugin settings. The command `scan-legacy-bible-links` can surface the group again. Settings indexing and startup perform no scans.

### Manual release checks

In a disposable vault, test an old link, a handwritten range with reordered parameters, a chapter link, a publication, a code example and a current HTTPS link. Check counts, review and open a passage, cancel the confirmation, then confirm. Verify exact diffs, editor undo, saved state after reload and rediscovery via the command. Repeat on mobile. Check links from Reading view, Live Preview and suggestions with a downloaded Bible online and offline. Test quote insertion, mixed generations and the browser fallback on devices with different app versions.
