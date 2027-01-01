# obsidian-library-linker

## 0.20.1

### Patch Changes

- [#390](https://github.com/msakowski/obsidian-library-linker/pull/390) [`e3a8908`](https://github.com/msakowski/obsidian-library-linker/commit/e3a89086f5edff388b178e852fb5dd5348bece09) Thanks [@msakowski](https://github.com/msakowski)! - Fix migration of Bible links around images and restore quotes for legacy Bible links with extra query parameters. If you migrated linked images with 0.20.0, run **Scan Vault for old Bible links** again. Check previously changed image URLs against your backup, as the new migration leaves image URLs untouched.

## 0.20.0

### Minor Changes

- [#387](https://github.com/msakowski/obsidian-library-linker/pull/387) [`49f5576`](https://github.com/msakowski/obsidian-library-linker/commit/49f5576d8c47fc84414d5d962a762dbfbc1e0cb6) Thanks [@msakowski](https://github.com/msakowski)! - New links use `https://www.jw.org/finder` in place of `jwlibrary:///`. JW Library 26.12.1 on macOS no longer registers the old scheme. Update JW Library before migrating and test a passage on each device. If the device does not route JW.org links to the app, the link may open in a browser.

  The plugin still recognizes old Bible links. To update existing notes, scan the vault in settings, preview a passage, back up your vault and choose **Rewrite all**. The optional migration preserves labels and language settings and skips publication and media links.

### Patch Changes

- [#387](https://github.com/msakowski/obsidian-library-linker/pull/387) [`49f5576`](https://github.com/msakowski/obsidian-library-linker/commit/49f5576d8c47fc84414d5d962a762dbfbc1e0cb6) Thanks [@msakowski](https://github.com/msakowski)! - Keep Obsidian terms such as Vault and Callout in English across all UI languages. Preserve the JW Library name in Spanish and Finnish.

## 0.19.0

### Minor Changes

- [#383](https://github.com/msakowski/obsidian-library-linker/pull/383) [`2d5c13e`](https://github.com/msakowski/obsidian-library-linker/commit/2d5c13e8df12fcf5487c162ad479fe5f6d922cff) Thanks [@msakowski](https://github.com/msakowski)! - Choose “Create link and quote” to insert a verse inline without opening JW Library. “Create link and open” now skips automatic quotes.

## 0.18.0

### Minor Changes

- [#369](https://github.com/msakowski/obsidian-library-linker/pull/369) [`33420fa`](https://github.com/msakowski/obsidian-library-linker/commit/33420fa78a676df9fa8ebe5dcb5a79e41ae43e31) Thanks [@msakowski](https://github.com/msakowski)! - Add Lithuanian (L): Bible book names for references and suggestions, the Lithuanian interface, and online quotes from wol.jw.org.

- [#343](https://github.com/msakowski/obsidian-library-linker/pull/343) [`f9fabdf`](https://github.com/msakowski/obsidian-library-linker/commit/f9fabdfd351dd8d5828cc1977df0a4027bfb9bea) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Add an opt-in "Insert quote automatically" setting, off by default, that inserts the Bible quote right after a link is created from the suggestions — silent mode, `/b` and "create link and open".

  The citation is fetched in the background, so typing is never blocked. The created link is followed through edits by position, so the quote goes next to it even when the same verse is cited elsewhere in the note. Nothing is written if, by the time the text arrives, any part of the created reference was removed or changed, another note has been opened in the tab, or the note cannot be identified. A failed lookup shows a notice and leaves the note untouched; with online fallback turned off, the notice says why (the offline Bible is not imported, or lacks the verses) and nothing is requested online. A blockquote or callout below the link only counts as its quote when it contains the same link, and a link inside a callout gets its quote after the callout. When the quote replaces a reference the cursor lands on a blank line below it, before any text that follows, and a collapsed callout template is inserted open so the quote can be read straight away — it stays foldable by hand. Quotes follow the offline Bible settings (offline first, online fallback when enabled), and an automatic quote is its own undo step. Whole-chapter links are not quoted, a reference of more than 3 chapters shows a notice instead, and when no Bible text is available at all (offline only, with no Bible imported) the failure notice is shown once per session.

- [#355](https://github.com/msakowski/obsidian-library-linker/pull/355) [`0302702`](https://github.com/msakowski/obsidian-library-linker/commit/03027023daca196b74ee3a817cb1abf9f4259b3b) Thanks [@msakowski](https://github.com/msakowski)! - Create whole-chapter Bible links from references such as `John 3` or `Jude 1:*`, while preserving verse shorthand and keeping chapter links intact during quote insertion.

- [#356](https://github.com/msakowski/obsidian-library-linker/pull/356) [`5ca535a`](https://github.com/msakowski/obsidian-library-linker/commit/5ca535adab547d679746922af74f2c9c41748910) Thanks [@msakowski](https://github.com/msakowski)! - Convert direct JW.org finder and supported WOL Bible/document links to JW Library links entirely offline, preserving link labels and target language. Leave unresolved WOL citation links unchanged.

- [#374](https://github.com/msakowski/obsidian-library-linker/pull/374) [`8f50d50`](https://github.com/msakowski/obsidian-library-linker/commit/8f50d50106125c413ec2a5faca0511c6da4dc2cd) Thanks [@msakowski](https://github.com/msakowski)! - Add an optional setting to include verse numbers in multi-verse Bible quotes, for both offline Bibles and online fallback. Plain text remains the default.

- [#371](https://github.com/msakowski/obsidian-library-linker/pull/371) [`063f6ff`](https://github.com/msakowski/obsidian-library-linker/commit/063f6ffef37dcf511ed6349a370ccce370112bc4) Thanks [@msakowski](https://github.com/msakowski)! - Quotes always use the imported offline Bible first. The **Enable offline Bible** and **Prefer offline quotes** switches are gone; **Allow online fallback** is the only switch, and when it is off the plugin never contacts wol.jw.org.

### Patch Changes

- [#365](https://github.com/msakowski/obsidian-library-linker/pull/365) [`500f896`](https://github.com/msakowski/obsidian-library-linker/commit/500f896b6fb0faf4d615d3063ba6e2a36203e2f7) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Make automatic quotes easier to keep writing around: the quotes of several links on one line follow the order of the links, and, while automatic quotes are on, Enter at the end of a list item followed by its quote starts the next item after the quote instead of between the item and its quote. With the setting off, Enter is left to Obsidian and other plugins.

- [#345](https://github.com/msakowski/obsidian-library-linker/pull/345) [`e63c2bc`](https://github.com/msakowski/obsidian-library-linker/commit/e63c2bc536ed9131dd2fc52f5d0e1d01ed4be841) Thanks [@msakowski](https://github.com/msakowski)! - Update transitive dev dependency `brace-expansion` to 5.0.12 to fix CVE-2026-13149 and CVE-2026-102277.

- [#368](https://github.com/msakowski/obsidian-library-linker/pull/368) [`da5ec24`](https://github.com/msakowski/obsidian-library-linker/commit/da5ec247d8574457955c9491654a64dbe0447785) Thanks [@msakowski](https://github.com/msakowski)! - Extract quote text from HTML with the browser's parser instead of regular expressions, so a stray `<` in a verse no longer removes text after it.

- [#354](https://github.com/msakowski/obsidian-library-linker/pull/354) [`9730b97`](https://github.com/msakowski/obsidian-library-linker/commit/9730b979ab77450122a5db541c0bd6fa40549e02) Thanks [@dependabot](https://github.com/apps/dependabot)! - Recognize Bible quote webviews across Obsidian windows.

- [#377](https://github.com/msakowski/obsidian-library-linker/pull/377) [`3002297`](https://github.com/msakowski/obsidian-library-linker/commit/3002297620a194111f71b2b1dafb68c4c2d4fc0f) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update the EPUB decompression library to fix hangs when opening some archives during offline Bible import.

- [#361](https://github.com/msakowski/obsidian-library-linker/pull/361) [`f0a848f`](https://github.com/msakowski/obsidian-library-linker/commit/f0a848fe64a5e8387d11c6d6e421d195981f60c5) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Fix offline quotes of the last verse of a chapter stopping after its first line when the verse runs on in the next paragraphs, as in poems (Psalm 83:18, Habakkuk 3:19). Acrostic letters and subscriptions such as "ב [Beth]" are no longer appended to the verse before them, matching the online text. An offline Bible imported before this fix keeps these errors until it is imported again.

- [#339](https://github.com/msakowski/obsidian-library-linker/pull/339) [`b0ee48c`](https://github.com/msakowski/obsidian-library-linker/commit/b0ee48cf0caf656059fab4f4b14f60dc2eafde78) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - The "Expanded Callout" preset now uses `> [!quote]+`, which is expanded and foldable, instead of `> [!quote]`, which cannot be folded at all.

- [#340](https://github.com/msakowski/obsidian-library-linker/pull/340) [`7017e31`](https://github.com/msakowski/obsidian-library-linker/commit/7017e3116e3315f987902328e42f5034d0ab66d9) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - The online fetcher now reports a failure when it finds no text for a reference, instead of returning the placeholder `Unable to extract Bible text`, which ended up written into the note as if it were the quote.

- [#359](https://github.com/msakowski/obsidian-library-linker/pull/359) [`976cc5b`](https://github.com/msakowski/obsidian-library-linker/commit/976cc5b02367c66d0792f0eacdaa7b89dfe965de) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Fix quotes showing a space before punctuation ("Fils unique , afin"), online and offline. Inline tags such as an empty footnote anchor no longer turn into spaces when the verse text is cleaned; the WOL footnote marker is removed with its link. An offline Bible imported before this fix keeps the spaces until it is imported again.

- [#360](https://github.com/msakowski/obsidian-library-linker/pull/360) [`15b5052`](https://github.com/msakowski/obsidian-library-linker/commit/15b505224883b0f4e33bf02d720b09b8405c746e) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Remove the invisible zero-width spaces jw.org puts after hyphens ("Déplace-toi") from online quotes, as offline quotes already do, so the quoted text can be searched.

- [#364](https://github.com/msakowski/obsidian-library-linker/pull/364) [`48d04a3`](https://github.com/msakowski/obsidian-library-linker/commit/48d04a3d0a6ad6babbc78a57baa432fd52593daa) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Keep a quote inside the list item or indentation its link is on: the quote is indented to the item's text instead of starting at the beginning of the line, which took it out of the list.

- [#341](https://github.com/msakowski/obsidian-library-linker/pull/341) [`844d60e`](https://github.com/msakowski/obsidian-library-linker/commit/844d60e5eb88e55d66acbed1ef546c8844ddf540) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Fix Bible quotes for multi-chapter references (`Matt 3:1-4:11`): the reference is now looked up chapter by chapter, since a citation provider resolves a single verse range inside a single chapter, and the parts are stitched into one quote labelled with the whole reference. A part that cannot be fetched fails the whole quote rather than writing a partial one. Offline, a part that runs to the end of a chapter stops at its last verse, verses the NWT omits (such as Matt. 17:21) are skipped, and any other missing verse or a range past the end of a chapter fails so the online fallback can take over. This applies to the quote commands and the context menu. Online quotes no longer include the chapter number of a chapter's first verse, which a multi-chapter quote showed in the middle of the text (`… approved.” 4 Then Jesus …`). A quote spans at most 3 chapters: for a longer reference (`Ps 1:1-150:6`) a notice is shown and nothing is fetched or inserted. Reconverting an existing cross-chapter link keeps its end chapter (`40003001-40004011` no longer becomes `40003001-40003011`). With online fallback turned off, a failed quote now says why (the offline Bible is not imported, or lacks the verses) instead of asking to try again, and nothing is requested online.

  Online quotes reject gaps in the requested verses except for known NWT omissions. When several links are quoted together, the commands and context menu report failed lookups even if other quotes were inserted.

- [#342](https://github.com/msakowski/obsidian-library-linker/pull/342) [`46ced90`](https://github.com/msakowski/obsidian-library-linker/commit/46ced90f2844cab8ec6250ddd8a469ee935371f0) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Fix a line holding nothing but a reference not being recognised as such when the link is wrapped in the configured prefix and suffix (for example `(Matthew 24:14)`) or written as several comma-joined links: the quote was appended below instead of replacing the line, repeating the reference. The quotes of every link on such a line now replace it together in a single edit, and the line is kept when one of them cannot be fetched, so no reference is lost. A blank line is kept between the quote and any text that follows, so that text is not pulled into the blockquote.

- [#362](https://github.com/msakowski/obsidian-library-linker/pull/362) [`d9fdf75`](https://github.com/msakowski/obsidian-library-linker/commit/d9fdf753e8193f7c8e645decfcb4d19407c5d1a4) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Stop suggesting and linking verses that do not exist: a reference past the last verse of its chapter, such as "1 John 3:333", is no longer recognised as a reference, from the suggestions to the link commands. A missing verse of a numbered book ("1 John 3:30", "2 John 14") is not suggested as the same verse of another book either.

- [#358](https://github.com/msakowski/obsidian-library-linker/pull/358) [`569a88d`](https://github.com/msakowski/obsidian-library-linker/commit/569a88dd9673b03db7f334508c08014d59c10aa5) Thanks [@eliorpom-cmd](https://github.com/eliorpom-cmd)! - Suggest the reference or `/b` command at the cursor: a reference typed after a link on the same line (e.g. in a list item) is suggested again, and a suggestion closed with Escape no longer reopens while typing goes on. `/b` only counts as the command at the start of a line, after a space, or after opening punctuation or markup such as `(` or `**`, and the command shows its typing hint again until the text is a reference.

## 0.17.0

### Minor Changes

- [#325](https://github.com/msakowski/obsidian-library-linker/pull/325) [`b752f68`](https://github.com/msakowski/obsidian-library-linker/commit/b752f68d8b7634c37b3bc580e853ae0c16aabf95) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add support for Hungarian (H) and Hungarian Sign Language (HDF), including Bible book names and UI translations. Hungarian Sign Language reuses the Hungarian book names.

- [#328](https://github.com/msakowski/obsidian-library-linker/pull/328) [`807c749`](https://github.com/msakowski/obsidian-library-linker/commit/807c7497cb92b033dcb668c090331ddd45c0f425) Thanks [@Daruma198](https://github.com/Daruma198)! - Add support for Indonesian (IN) and Indonesian Sign Language (INI), including Bible book names and UI transalations. Indonesian Sign Language reuses the Indonesian book names.

- [#332](https://github.com/msakowski/obsidian-library-linker/pull/332) [`d3c06d2`](https://github.com/msakowski/obsidian-library-linker/commit/d3c06d27ba14cfca3671950ea7ec07e92f5f2ec6) Thanks [@kentgran](https://github.com/kentgran)! - Add support for Norwegian (N) and Norwegian Sign Language (NDF), including Bible book names and UI translations. Norwegian Sign Language reuses the Norwegian book names.

- [#336](https://github.com/msakowski/obsidian-library-linker/pull/336) [`7df6574`](https://github.com/msakowski/obsidian-library-linker/commit/7df6574399aa0b790bfd4af511cfb45bc4ae9e3e) Thanks [@msakowski](https://github.com/msakowski)! - Address Obsidian Community Scorecard findings: drop the desktop `curl` fallback for fetching Bible text (no more `child_process`), use `setDestructive()` instead of the deprecated `setWarning()`, avoid inline styles, and raise `minAppVersion` to 1.13.0. Tooling now uses `eslint-plugin-obsidianmd`, ESLint's `defineConfig()`, and `nano-staged` instead of `lint-staged`.

  Expose settings through the declarative API so their names and descriptions appear in settings search. Enforce zero warnings in TypeScript lint checks and staged-file checks.

### Patch Changes

- [#316](https://github.com/msakowski/obsidian-library-linker/pull/316) [`6f82523`](https://github.com/msakowski/obsidian-library-linker/commit/6f82523bd9b7c83ed2372d368ce53e6c3edc3c1d) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Migrate the test runner from Jest to Vitest. This removes `jest`, `jest-environment-jsdom`, `@swc/jest`, and `@swc/core` from the dependency tree, which in turn drops transitive packages flagged by Snyk (`@babel/core`, `ws@8.20.1`, `inflight`). The `BibleTextFetcher` desktop curl fallback now loads `child_process`/`util` via lazy dynamic `import()` instead of runtime `require()` (behaviour unchanged — still desktop-only and lazily loaded). Test wall-clock time is unchanged (~3.6s for the full suite).

## 0.16.2

### Patch Changes

- [#307](https://github.com/msakowski/obsidian-library-linker/pull/307) [`94970ad`](https://github.com/msakowski/obsidian-library-linker/commit/94970ad00c1eb358be360451c5100e3ac5e10c39) Thanks [@msakowski](https://github.com/msakowski)! - Fix prefix/suffix styling not applied to multi-range links when "Keep current structure" is set.

- [#306](https://github.com/msakowski/obsidian-library-linker/pull/306) [`aa1f0fa`](https://github.com/msakowski/obsidian-library-linker/commit/aa1f0fa2b44bcd058c0ee276d3ef713acaf6e8cc) Thanks [@msakowski](https://github.com/msakowski)! - Fixed Bible quote insertion destroying surrounding text when the link is embedded in a paragraph. The quote is now appended below the line instead of replacing it.

## 0.16.1

### Patch Changes

- [#297](https://github.com/msakowski/obsidian-library-linker/pull/297) [`8f80f29`](https://github.com/msakowski/obsidian-library-linker/commit/8f80f29ec4e6d7c598b581db22d4a653c589f6a2) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Stop using Node's `fs` and `path` modules directly. The offline Bible folder is now created via Obsidian's vault adapter API, addressing the community plugin review warning about direct filesystem access.

- [#301](https://github.com/msakowski/obsidian-library-linker/pull/301) [`11348ef`](https://github.com/msakowski/obsidian-library-linker/commit/11348ef5df674c7bd91c4d62a52c12bbb31959c1) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add remark-based markdown linting and reformat documentation files.

## 0.16.0

### Minor Changes

- [#295](https://github.com/msakowski/obsidian-library-linker/pull/295) [`17bb230`](https://github.com/msakowski/obsidian-library-linker/commit/17bb23040ffeee02dcb4f3058082f61b5ef22801) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add support for Cibemba.

- [#291](https://github.com/msakowski/obsidian-library-linker/pull/291) [`db7237c`](https://github.com/msakowski/obsidian-library-linker/commit/db7237cffbb7c134fdf81b21e9c6105837f53c46) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add support for Japanese.

- [#292](https://github.com/msakowski/obsidian-library-linker/pull/292) [`cf80ae9`](https://github.com/msakowski/obsidian-library-linker/commit/cf80ae996f5adaac211d43d6742bc2897f3944a7) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add support for Russian.

- [#294](https://github.com/msakowski/obsidian-library-linker/pull/294) [`4b57384`](https://github.com/msakowski/obsidian-library-linker/commit/4b573843d1ff877fddbf963a22686f432a961750) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add support for Tagalog.

## 0.15.0

### Minor Changes

- [#276](https://github.com/msakowski/obsidian-library-linker/pull/276) [`d6035da`](https://github.com/msakowski/obsidian-library-linker/commit/d6035da63a61bf1990e77e71337d6fb52c5ff2a8) Thanks [@msakowski](https://github.com/msakowski)! - Enable offline Bible EPUB import on iOS, iPadOS, and Android. Previously this feature was desktop-only because the import service used Node `fs`/`crypto`. The repository now uses Obsidian's cross-platform `DataAdapter`, hashing uses Web Crypto, and the `Platform.isDesktopApp` gates around the offline-Bible UI are removed (the desktop-only "Open folder in Finder" button stays gated). Per-chapter `.md` mirror files are no longer written; existing files are left in place and self-clean on next re-import.

- [#276](https://github.com/msakowski/obsidian-library-linker/pull/276) [`6a26a2d`](https://github.com/msakowski/obsidian-library-linker/commit/6a26a2de943ca4fcc1070930240bc0cfb8259661) Thanks [@msakowski](https://github.com/msakowski)! - Offline Bible settings now show a list of all installed languages with per-language Remove buttons, and the Import button is always available — the language is detected from the EPUB metadata. Importing an EPUB no longer requires switching the plugin's main language first. Re-importing a Bible for a language that is already installed shows a notice asking you to remove it first.

### Patch Changes

- [#287](https://github.com/msakowski/obsidian-library-linker/pull/287) [`0cd81e9`](https://github.com/msakowski/obsidian-library-linker/commit/0cd81e9fc4f45a844300a488358926a3396e6474) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add support for Italian.

- [#273](https://github.com/msakowski/obsidian-library-linker/pull/273) [`c641657`](https://github.com/msakowski/obsidian-library-linker/commit/c641657221e35912c26bae0bdf357e8c14ca2449) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add simple-git-hooks with a pre-push hook that runs `pnpm test` to prevent pushing broken code.

- [#277](https://github.com/msakowski/obsidian-library-linker/pull/277) [`78bc0f9`](https://github.com/msakowski/obsidian-library-linker/commit/78bc0f9420b0587866ba21b2f9706383a11b2156) Thanks [@pedro-silva-oliveira](https://github.com/pedro-silva-oliveira)! - Fix Portuguese WOL URL generation for Portuguese (Portugal) so the Bible fetcher uses the correct TPO endpoint.

- [#266](https://github.com/msakowski/obsidian-library-linker/pull/266) [`f06506f`](https://github.com/msakowski/obsidian-library-linker/commit/f06506f1d51fb142ded39e91d292777f361db34f) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Centralize locale/language mapping into dedicated `getLocaleFromLanguage` and `getLanguageFromLocale` utils. Fixes Portuguese locale code from `pt` to `pt_pt`.

- [#281](https://github.com/msakowski/obsidian-library-linker/pull/281) [`b193a94`](https://github.com/msakowski/obsidian-library-linker/commit/b193a94f318f00e3ec62f1931eaa8db493f878b9) Thanks [@msakowski](https://github.com/msakowski)! - Fix all Obsidian plugin scanner warnings: iOS regex compatibility, deprecated APIs, mobile safety guards, dependency replacements, and minAppVersion bump to 1.7.2.

- [#274](https://github.com/msakowski/obsidian-library-linker/pull/274) [`65a90fa`](https://github.com/msakowski/obsidian-library-linker/commit/65a90faed96c6344347f31b32fb1b297f3175518) Thanks [@msakowski](https://github.com/msakowski)! - Fix single-chapter book detection in silent mode and link unlinked references

  Single-chapter books (Obadiah, Philemon, 2 John, 3 John, Jude) can now be detected
  without the `chapter:verse` colon format in all modes:
  - **Silent mode**: typing `Judas 3` or `3. Johannes 14` now triggers the suggestion popup
  - **Link unlinked references**: plain-text references like `Jude 3` are now detected and converted
  - **Command mode** (`/b`): already worked, unchanged

- [#290](https://github.com/msakowski/obsidian-library-linker/pull/290) [`cb0dae7`](https://github.com/msakowski/obsidian-library-linker/commit/cb0dae7d52edc61fce84b13e9e1c0418c409111c) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Refactor settings UI into per-section modules under `src/settings/`. No behavior change.

- [#285](https://github.com/msakowski/obsidian-library-linker/pull/285) [`1705143`](https://github.com/msakowski/obsidian-library-linker/commit/17051434b6a037e7a50570c83dd51f97f5111f22) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Upgrade to Node 24, switch CI to ubuntu-slim, bump GitHub Actions to v6, and replace ts-jest with @swc/jest.

- [#286](https://github.com/msakowski/obsidian-library-linker/pull/286) [`b91e6de`](https://github.com/msakowski/obsidian-library-linker/commit/b91e6dea4000b72476c7c6a50412254c8fb843fa) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add claude skill 'add-language'

## 0.14.0

### Minor Changes

- [#270](https://github.com/msakowski/obsidian-library-linker/pull/270) [`2a24f6e`](https://github.com/msakowski/obsidian-library-linker/commit/2a24f6ec37e85dd2ffefd4263a5054b77524e684) Thanks [@msakowski](https://github.com/msakowski)! - Add Danish language support (JW Library code `D`). Includes official Danish Bible book names, abbreviations, and UI translations.

- [#258](https://github.com/msakowski/obsidian-library-linker/pull/258) [`ef6ca19`](https://github.com/msakowski/obsidian-library-linker/commit/ef6ca19490a192057d53153631836932d59bd4e6) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add sign language support: 43 sign languages (ASL, BSL, DGS, SLV, and more) are now available in the language settings. Sign languages reuse Bible book names from their related spoken language while using their own wtlocale code in generated links (e.g. `jwlibrary:///finder?bible=40024014&wtlocale=ASL`).

- [#265](https://github.com/msakowski/obsidian-library-linker/pull/265) [`285bba5`](https://github.com/msakowski/obsidian-library-linker/commit/285bba558fa1af5108b117589314000d758ced32) Thanks [@msakowski](https://github.com/msakowski)! - Add Czech language support (JW Library code `B`). Includes Czech Bible book names, abbreviations, and UI translations.

### Patch Changes

- [#257](https://github.com/msakowski/obsidian-library-linker/pull/257) [`fe93b40`](https://github.com/msakowski/obsidian-library-linker/commit/fe93b40670f859ac5f76ceb5f7495243d9a855c6) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - refactor language metadata into centralized JSON config

- [#268](https://github.com/msakowski/obsidian-library-linker/pull/268) [`e5d5de2`](https://github.com/msakowski/obsidian-library-linker/commit/e5d5de2584c98f382fe2ed6aa24fe10d0e78aed3) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Remove unused `convertBibleReference` util and its test. Replace duplicate private `padBook`/`padChapter` methods in `FileSystemOfflineBibleRepository` with the shared `padNumber` utils.

- [#267](https://github.com/msakowski/obsidian-library-linker/pull/267) [`be0977c`](https://github.com/msakowski/obsidian-library-linker/commit/be0977c2b68840ee168ecab575e572b0f0d843bd) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Extract shared lazy Node.js module helpers into `src/utils/lazyNodeModules.ts`, removing duplicated lazy-require wrappers from `BibleEpubImportService` and `FileSystemOfflineBibleRepository`.

- [#255](https://github.com/msakowski/obsidian-library-linker/pull/255) [`b4faad6`](https://github.com/msakowski/obsidian-library-linker/commit/b4faad6860318c53ddf1ea6f5af8cc833bd72d62) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - rename Croatian language code from CR to C

- [#265](https://github.com/msakowski/obsidian-library-linker/pull/265) [`454e89f`](https://github.com/msakowski/obsidian-library-linker/commit/454e89f938b2fd79898cc64d7a58f26893aa658a) Thanks [@msakowski](https://github.com/msakowski)! - Fix `pnpm dev` on Windows by using `cross-env` for the `DEBUG` environment variable.

- [#264](https://github.com/msakowski/obsidian-library-linker/pull/264) [`aafb22b`](https://github.com/msakowski/obsidian-library-linker/commit/aafb22bcec7f3341a1b971ef345892ca570f04cf) Thanks [@msakowski](https://github.com/msakowski)! - Fix offline Bible EPUB language detection for locale aliases such as Portuguese `pt`, `pt-pt`, and `pt_PT`.

- [#271](https://github.com/msakowski/obsidian-library-linker/pull/271) [`193a6dc`](https://github.com/msakowski/obsidian-library-linker/commit/193a6dc609425b19418e23010f56a5f8880aec42) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Cleanup unsued exports and refactored functions

- [#263](https://github.com/msakowski/obsidian-library-linker/pull/263) [`33def8c`](https://github.com/msakowski/obsidian-library-linker/commit/33def8ca710807a364ed377295d997ac4da856bd) Thanks [@msakowski](https://github.com/msakowski)! - Harden offline EPUB Bible imports by preserving spacing across inline markup, improving nav parsing, and preventing trailing non-verse content from being included in extracted verses.

- [#262](https://github.com/msakowski/obsidian-library-linker/pull/262) [`d1e2be6`](https://github.com/msakowski/obsidian-library-linker/commit/d1e2be60645983eaaa512bf9e1ff2b7d30d1900e) Thanks [@msakowski](https://github.com/msakowski)! - fix truncated Bible quote insertion for WOL verses split across multiple HTML segments

## 0.13.1

### Patch Changes

- [#253](https://github.com/msakowski/obsidian-library-linker/pull/253) [`458906a`](https://github.com/msakowski/obsidian-library-linker/commit/458906ad3bd80559373bea7536d95a87b3f59b64) Thanks [@msakowski](https://github.com/msakowski)! - Fix plugin failing to load on iOS/iPadOS by converting top-level Node.js module imports to lazy requires.

## 0.13.0

### Minor Changes

- [#244](https://github.com/msakowski/obsidian-library-linker/pull/244) [`87a8042`](https://github.com/msakowski/obsidian-library-linker/commit/87a80423b2bfd389f4742c8e59aac4d9a247929b) Thanks [@msakowski](https://github.com/msakowski)! - Improve Bible book name matching for Korean, Vietnamese, and other languages with spaces, hyphens, or embedded digits in book names.
  - Explicit `/b` mode now matches all book name formats directly without regex pre-filtering
  - Bulk convert uses data-driven regex built from actual book names for accurate detection
  - Silent mode now supports hyphenated book names (e.g., Vietnamese Lê-vi, Ru-tơ)
  - Book name normalization now strips hyphens for consistent matching

- [#246](https://github.com/msakowski/obsidian-library-linker/pull/246) [`c8313db`](https://github.com/msakowski/obsidian-library-linker/commit/c8313db302bfd189cfc1908c648d9dd86de7a040) Thanks [@msakowski](https://github.com/msakowski)! - Switch Bible quote fetching from jw.org to wol.jw.org as the primary source.

  Fetching Bible text from `jw.org` through Obsidian's built-in request path fails on desktop Electron with `ERR_HTTP2_PROTOCOL_ERROR`. This release switches the primary fetch target to `wol.jw.org`, which serves the same NWT Bible text at a directly constructible URL — no redirect chain, different CDN infrastructure, and the same `requestUrl` API that works on all platforms.

  On desktop, if `requestUrl` still fails against `wol.jw.org`, the plugin falls back to the existing curl or webviewer strategies. Mobile continues to use `requestUrl` directly, which already works well.

  The extraction logic now supports both the WOL HTML format (`id="v40-24-14-1"`) and the jw.org format (`id="v40024014"`), so fallback paths that may return jw.org HTML continue to work.

### Patch Changes

- [#234](https://github.com/msakowski/obsidian-library-linker/pull/234) [`39770ee`](https://github.com/msakowski/obsidian-library-linker/commit/39770ee5e6cfc9fe1da33f5f5daa31769e5d5b31) Thanks [@msakowski](https://github.com/msakowski)! - Fix Croatian Bible text fetched in Haitian Creole instead of Croatian

  The plugin used `CR` as the wtlocale parameter when fetching Bible text from jw.org, but `CR` maps to Haitian Creole on jw.org. The correct code for Croatian is `C`. Added a central `LANGUAGES` config in types.ts with an optional `wtlocale` override field, and updated BibleTextFetcher and settings to use it.

- [#235](https://github.com/msakowski/obsidian-library-linker/pull/235) [`fecf28f`](https://github.com/msakowski/obsidian-library-linker/commit/fecf28fbc3b8a218e401c1fe92ce65f6c93da17b) Thanks [@msakowski](https://github.com/msakowski)! - Support Bible book names containing spaces and hyphens in silent mode, /b explicit mode, and bulk convert. This fixes matching for Korean multi-word names (e.g. "고린도 전서", "요한 계시록") and Vietnamese hyphenated names (e.g. "Lê-vi", "Sa-mu-ên"). Fixes [#220](https://github.com/msakowski/obsidian-library-linker/issues/220).

- [#247](https://github.com/msakowski/obsidian-library-linker/pull/247) [`71b567b`](https://github.com/msakowski/obsidian-library-linker/commit/71b567be47bd203cae9d389238a125f3ac0bb0a9) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update tsconfig for TypeScript 6 compatibility: switch `moduleResolution` to `"bundler"`, drop the deprecated `baseUrl`, and explicitly declare `types: ["jest", "node"]` so tests type-check and lint cleanly.

- [#248](https://github.com/msakowski/obsidian-library-linker/pull/248) [`f9ce694`](https://github.com/msakowski/obsidian-library-linker/commit/f9ce6941cd5b6ea9dc5697f477a2465aee3ddca1) Thanks [@msakowski](https://github.com/msakowski)! - Add offline Bible citation import and local runtime lookup from user-imported EPUB files, with settings-managed fallback to the existing online provider.

## 0.12.2

### Patch Changes

- [#237](https://github.com/msakowski/obsidian-library-linker/pull/237) [`2013dbe`](https://github.com/msakowski/obsidian-library-linker/commit/2013dbedb76f20731d4a1bd77f4c1724935e1d50) Thanks [@msakowski](https://github.com/msakowski)! - Add negative test cases for Bible reference recognition to verify false positives (timestamps, technical notation, version patterns) are correctly rejected.

- [#226](https://github.com/msakowski/obsidian-library-linker/pull/226) [`b5cd542`](https://github.com/msakowski/obsidian-library-linker/commit/b5cd542b468e84954adfcf00c902540e26f52f34) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Whitelist native build scripts for @swc/core, esbuild, and unrs-resolver to prevent corrupted node_modules on fresh installs.

- [#238](https://github.com/msakowski/obsidian-library-linker/pull/238) [`f826395`](https://github.com/msakowski/obsidian-library-linker/commit/f826395c960163786570c74f22c4adf3549c4e8d) Thanks [@RomaCZ](https://github.com/RomaCZ)! - Fix Windows compatibility: rename locale:all mock to locale-all and add moduleNameMapper entry. Also fixes a path resolution bug in the mock that prevented YAML files from being found.

- [#240](https://github.com/msakowski/obsidian-library-linker/pull/240) [`ee902f6`](https://github.com/msakowski/obsidian-library-linker/commit/ee902f6b6b7717fa79a204c2be777aa1b6a7f79b) Thanks [@msakowski](https://github.com/msakowski)! - Fix inserting Bible quotes at the cursor when the caret lands on a line adjacent to the newly inserted JW Library link.

- [#229](https://github.com/msakowski/obsidian-library-linker/pull/229) [`dc44b79`](https://github.com/msakowski/obsidian-library-linker/commit/dc44b79970f556d77b4da3e658d7688655c50c85) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add Github issue templates

- [#232](https://github.com/msakowski/obsidian-library-linker/pull/232) [`8fda9e7`](https://github.com/msakowski/obsidian-library-linker/commit/8fda9e7a67e67f6a88bba3505cb0ff9e65e320fb) Thanks [@vangquan](https://github.com/vangquan)! - Add Vietnamese locale support to TranslationService

## 0.12.1

### Patch Changes

- [#222](https://github.com/msakowski/obsidian-library-linker/pull/222) [`bd5721c`](https://github.com/msakowski/obsidian-library-linker/commit/bd5721c481a8ced1b71d9b65581e61ce0063a3e8) Thanks [@vangquan](https://github.com/vangquan)! - Vietnamese

## 0.12.0

### Minor Changes

- [#208](https://github.com/msakowski/obsidian-library-linker/pull/208) [`b2647b0`](https://github.com/msakowski/obsidian-library-linker/commit/b2647b013a25802293a72b1ef54a95b781703906) Thanks [@msakowski](https://github.com/msakowski)! - Add Croatian language support (Hrvatski) with bible book names sourced from jw.org

### Patch Changes

- [#195](https://github.com/msakowski/obsidian-library-linker/pull/195) [`78b53af`](https://github.com/msakowski/obsidian-library-linker/commit/78b53af5ab0ff20d59f97816024885a45239709b) Thanks [@msakowski](https://github.com/msakowski)! - Fix trailing whitespace in template variables breaking Markdown formatting. The plugin now trims whitespace from {bibleRef}, {bibleRefLinked}, and {quote} variables before substitution, preventing issues with bold/italic formatting in custom quote templates.

- [#217](https://github.com/msakowski/obsidian-library-linker/pull/217) [`63c8809`](https://github.com/msakowski/obsidian-library-linker/commit/63c88098c9fb9b0ec51261890ddd7963ce785019) Thanks [@msakowski](https://github.com/msakowski)! - Cache enriched bible books in getBibleBooks to avoid creating new arrays on every call.

- [#215](https://github.com/msakowski/obsidian-library-linker/pull/215) [`09cdeb9`](https://github.com/msakowski/obsidian-library-linker/commit/09cdeb9ae94652c004f2a49752fa1b6678444f77) Thanks [@msakowski](https://github.com/msakowski)! - Deep merge nested bibleQuote settings so new default properties are preserved for existing users on upgrade.

- [#212](https://github.com/msakowski/obsidian-library-linker/pull/212) [`84bf468`](https://github.com/msakowski/obsidian-library-linker/commit/84bf468843fa05e04409d5ebbe42c313601eec03) Thanks [@msakowski](https://github.com/msakowski)! - Add defensive checks to parseBibleReferenceFromUrl to prevent crashes on malformed jwpub:// URLs.

- [#218](https://github.com/msakowski/obsidian-library-linker/pull/218) [`1cc57ec`](https://github.com/msakowski/obsidian-library-linker/commit/1cc57ecb5d0a915421cd808ccb17a0c3192f2f74) Thanks [@msakowski](https://github.com/msakowski)! - Replace fragile regex-based HTML parsing in BibleTextFetcher with DOMParser for more resilient and maintainable Bible text extraction.

- [#200](https://github.com/msakowski/obsidian-library-linker/pull/200) [`d07b3fc`](https://github.com/msakowski/obsidian-library-linker/commit/d07b3fcf82b05bc489f163cc87a66f1cb958b1ed) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add build step to test workflow

- [#205](https://github.com/msakowski/obsidian-library-linker/pull/205) [`9bd47e9`](https://github.com/msakowski/obsidian-library-linker/commit/9bd47e961fbadf0acad28c892e58d2248a4c1c96) Thanks [@msakowski](https://github.com/msakowski)! - Fix Bible reference detection for book names with accented characters (e.g., Génesis, Éxodo, Levítico) by using Unicode letter matching instead of ASCII-only character classes

- [#209](https://github.com/msakowski/obsidian-library-linker/pull/209) [`dcd6bec`](https://github.com/msakowski/obsidian-library-linker/commit/dcd6bec838285a43d6a990c7fa3e9dd6d5d5f7c3) Thanks [@msakowski](https://github.com/msakowski)! - Update minimatch to patch ReDoS vulnerability in matchOne()

- [#199](https://github.com/msakowski/obsidian-library-linker/pull/199) [`d81fccf`](https://github.com/msakowski/obsidian-library-linker/commit/d81fccfec4723ae4ed0432990b31cfde3760f011) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add more logging for development

- [#214](https://github.com/msakowski/obsidian-library-linker/pull/214) [`f723a2f`](https://github.com/msakowski/obsidian-library-linker/commit/f723a2f6ee0ecdb22124db5017841f137dab0597) Thanks [@msakowski](https://github.com/msakowski)! - Always pass through error and warn calls in the logger regardless of debug mode, so real errors are visible in production.

- [#216](https://github.com/msakowski/obsidian-library-linker/pull/216) [`e4a1b0c`](https://github.com/msakowski/obsidian-library-linker/commit/e4a1b0c2564d0799ca056d5d69537a75d2592eb0) Thanks [@msakowski](https://github.com/msakowski)! - Remove duplicate BibleReferenceSuggester instantiation in plugin onload.

- [#213](https://github.com/msakowski/obsidian-library-linker/pull/213) [`11a9eee`](https://github.com/msakowski/obsidian-library-linker/commit/11a9eee61a9626cb50b2915d27b621adf9f71ca1) Thanks [@msakowski](https://github.com/msakowski)! - Remove unnecessary spoofed User-Agent headers from BibleTextFetcher. Obsidian's requestUrl runs in Electron without CORS restrictions.

- [#210](https://github.com/msakowski/obsidian-library-linker/pull/210) [`6175e94`](https://github.com/msakowski/obsidian-library-linker/commit/6175e949d9d827ccd0f7e0a3e4125e9a43d1900b) Thanks [@msakowski](https://github.com/msakowski)! - Rewrite README with clearer structure, supported languages table, and concise feature documentation

- [#211](https://github.com/msakowski/obsidian-library-linker/pull/211) [`288449e`](https://github.com/msakowski/obsidian-library-linker/commit/288449e45e7a1a795567dae9fc9e7eaeefd32d81) Thanks [@msakowski](https://github.com/msakowski)! - Use DOMParser instead of innerHTML for HTML entity decoding in cleanHtmlText, improving safety of HTML-to-text conversion.

## 0.11.3

### Patch Changes

- [#191](https://github.com/msakowski/obsidian-library-linker/pull/191) [`68057ce`](https://github.com/msakowski/obsidian-library-linker/commit/68057ce3d6bf705fd8bf8e8a43691f5ced69d75c) Thanks [@msakowski](https://github.com/msakowski)! - Fix "Insert Bible quote at cursor" command to handle multiple verse ranges on the same line. Previously, when using this command on a line with comma-separated verses (e.g., Genesis 2:9,15-17), only the first verse would be quoted and subsequent links would be deleted. Now all verse ranges on the cursor line are properly quoted.

- [#190](https://github.com/msakowski/obsidian-library-linker/pull/190) [`9f69e40`](https://github.com/msakowski/obsidian-library-linker/commit/9f69e40688ef340bf8bcab239ffbfb5c69a19ecc) Thanks [@yarko-w](https://github.com/yarko-w)! - Add icons to editor commands to improve usability of the Obsidian mobile quick action bar.

## 0.11.2

### Patch Changes

- [#182](https://github.com/msakowski/obsidian-library-linker/pull/182) [`3ad4022`](https://github.com/msakowski/obsidian-library-linker/commit/3ad4022bfbc0bb979bc25ec62ae69cebf39b6485) Thanks [@msakowski](https://github.com/msakowski)! - Fix multi-chapter references in link name and suggestion.

  Multi-chapter Bible references like "Matthew 3:1-4:11" were being incorrectly displayed as "Matthew 3:1-11" in the suggester interface. The parsing and link generation were working correctly, but the `formatBibleText` function was not handling the `endChapter` field properly for display purposes.

  **Fixed:**
  - Multi-chapter references now display correctly in suggestions (e.g., "Matthew 3:1-4:11" instead of "Matthew 3:1-11")
  - Added proper handling of `endChapter` field in `formatBibleText` function
  - Added comprehensive tests for multi-chapter reference formatting

  **Examples of fixed references:**
  - Matthew 3:1-4:11
  - Genesis 1:1-2:3
  - John 2:3-3:6

## 0.11.1

### Patch Changes

- [#178](https://github.com/msakowski/obsidian-library-linker/pull/178) [`6d0f9ab`](https://github.com/msakowski/obsidian-library-linker/commit/6d0f9abafb6d3bd77a6094e4e922425d21039a13) Thanks [@msakowski](https://github.com/msakowski)! - Fix Korean Bible book names

  Updated Korean Bible book names to match correct translations:
  - Fixed medium and short forms for books with mismatches
  - Added proper spacing in compound book names (e.g., '고린도 전서' instead of '고린도전서')
  - Corrected specific book names like '솔로몬의 노래' for Song of Songs
  - Updated abbreviations like '욘' for Jonah and '슥' for Zechariah
  - Standardized format for numbered books (e.g., '요한 1서' instead of '요한1서')

  This addresses user feedback about incorrect Korean Bible book names and ensures proper recognition of Korean Bible references.

## 0.11.0

### Minor Changes

- [#174](https://github.com/msakowski/obsidian-library-linker/pull/174) [`26fcd7b`](https://github.com/msakowski/obsidian-library-linker/commit/26fcd7b511ca91ff2f9ad1c556162ebcf6cc20aa) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Use template to format quotes

## 0.10.2

### Patch Changes

- [#175](https://github.com/msakowski/obsidian-library-linker/pull/175) [`27a4524`](https://github.com/msakowski/obsidian-library-linker/commit/27a452476c02f8cce47a7749c43f15635cc09226) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Fix having the plugin files in the root directory

## 0.10.1

### Patch Changes

- [#171](https://github.com/msakowski/obsidian-library-linker/pull/171) [`6e3f5af`](https://github.com/msakowski/obsidian-library-linker/commit/6e3f5afd54d2a764df5e7461f0aa1af1e9afc9b9) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Move generated plugin files to dist folder

- [#171](https://github.com/msakowski/obsidian-library-linker/pull/171) [`6e3f5af`](https://github.com/msakowski/obsidian-library-linker/commit/6e3f5afd54d2a764df5e7461f0aa1af1e9afc9b9) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Move translations to yaml

- [#172](https://github.com/msakowski/obsidian-library-linker/pull/172) [`73d49d4`](https://github.com/msakowski/obsidian-library-linker/commit/73d49d4b8ee280ca2e90e9cbf91085c13e6d49ac) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - move to pnpm

## 0.10.0

### Minor Changes

- [#153](https://github.com/msakowski/obsidian-library-linker/pull/153) [`e5649bd`](https://github.com/msakowski/obsidian-library-linker/commit/e5649bd6eead42ff90ac17dba9276ebf8ceb7e71) Thanks [@pedro-silva-oliveira](https://github.com/pedro-silva-oliveira)! - added pt localisation

### Patch Changes

- [#153](https://github.com/msakowski/obsidian-library-linker/pull/153) [`653a804`](https://github.com/msakowski/obsidian-library-linker/commit/653a804175a61531e43fa7c6a6f24c1a03ee2569) Thanks [@pedro-silva-oliveira](https://github.com/pedro-silva-oliveira)! - refactor: simplify aliases for Bible books in Portuguese localization

- [#166](https://github.com/msakowski/obsidian-library-linker/pull/166) [`028d7eb`](https://github.com/msakowski/obsidian-library-linker/commit/028d7eb9de3e70ab1cdc16c0f2c1eb1a76d06607) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Only include language specific characters when needed

- [#170](https://github.com/msakowski/obsidian-library-linker/pull/170) [`16f0953`](https://github.com/msakowski/obsidian-library-linker/commit/16f0953717baf1638cef60cc6384bae3bbec4457) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Use language specific regex

## 0.9.0

### Minor Changes

- [#151](https://github.com/msakowski/obsidian-library-linker/pull/151) [`48be522`](https://github.com/msakowski/obsidian-library-linker/commit/48be5222827f694d1ae347b6b18f30bbc9298e39) Thanks [@msakowski](https://github.com/msakowski)! - Add option to reconvert existing jwlibrary:// links

  Users can now enable a new "Reconvert existing links" setting to update already-converted jwlibrary:// links according to their current formatting preferences. This is useful when changing book name length, prefixes/suffixes, or other link styling options, allowing users to standardize all existing links across their notes to match the latest settings.

- [#149](https://github.com/msakowski/obsidian-library-linker/pull/149) [`6f1c307`](https://github.com/msakowski/obsidian-library-linker/commit/6f1c307e77da7cf367d6e545b29ce24075009cf6) Thanks [@msakowski](https://github.com/msakowski)! - Add support for multi-chapter Bible references

  Implements support for parsing Bible references that span multiple chapters, such as "Matt. 3:1–4:11" (Matthew chapter 3 verse 1 through chapter 4 verse 11).
  - Extended BibleReference type with optional endChapter field
  - Updated parseBibleReference to detect and parse multi-chapter format
  - Updated formatJWLibraryLink to generate correct JW Library URLs for multi-chapter references
  - Updated parseBibleReferenceFromUrl to handle multi-chapter URLs
  - Updated bibleReferenceRegex to match multi-chapter patterns
  - Added comprehensive tests for multi-chapter references
  - Added error messages in all supported languages (en, de, es, fi, nl, ko)

- [#150](https://github.com/msakowski/obsidian-library-linker/pull/150) [`cbff863`](https://github.com/msakowski/obsidian-library-linker/commit/cbff86321a52165d8d87fd178c0109a7e29a0033) Thanks [@msakowski](https://github.com/msakowski)! - Add support for single-chapter Bible books (Obadiah, Philemon, 2 John, 3 John, Jude). References can now be written as "Jude 3" instead of "Jude 1:3" and will be displayed without the chapter number. JW Library links still use chapter=1 internally as required.

## 0.8.0

### Minor Changes

- [#154](https://github.com/msakowski/obsidian-library-linker/pull/154) [`0f5c0f6`](https://github.com/msakowski/obsidian-library-linker/commit/0f5c0f618c033d93ad6bc70b1fc43c7a6a9f76da) Thanks [@msakowski](https://github.com/msakowski)! - Add French language support with complete Bible book translations and UI localization. Users can now select "Français" in the language dropdown to use the plugin with French Bible references (Genèse, Exode, Matthieu, etc.) and fully translated interface text.

### Patch Changes

- [#164](https://github.com/msakowski/obsidian-library-linker/pull/164) [`a375636`](https://github.com/msakowski/obsidian-library-linker/commit/a375636b372035dfe50872146ac3801523730460) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Fix generating quotes on android

## 0.7.2

### Patch Changes

- [#145](https://github.com/msakowski/obsidian-library-linker/pull/145) [`3056369`](https://github.com/msakowski/obsidian-library-linker/commit/3056369616a45c84c3076d8007dbf457704aa3f9) Thanks [@msakowski](https://github.com/msakowski)! - Fix systematic bug preventing extraction of verse 1 text from all Bible chapters

  Fixed a critical bug in BibleTextFetcher where the first verse of any chapter could not be extracted correctly. JW.org displays the chapter number (e.g., "3") instead of verse number ("1") for the first verse, which caused the regex pattern to fail. This affected all verse 1 references across the entire Bible (e.g., Prediger 3:1, Psalm 23:1, 1. Mose 1:1, etc.).

## 0.7.1

### Patch Changes

- [#142](https://github.com/msakowski/obsidian-library-linker/pull/142) [`ee01aea`](https://github.com/msakowski/obsidian-library-linker/commit/ee01aeaa4116fc9904fbdbe86937f9fe045eefca) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Refactor out sanitize-html to fix build on iPadOS and Android

## 0.7.0

### Minor Changes

- [#127](https://github.com/msakowski/obsidian-library-linker/pull/127) [`03f8ee8`](https://github.com/msakowski/obsidian-library-linker/commit/03f8ee85b9d9f329c8504bf9cd067f68ffe51a2f) Thanks [@msakowski](https://github.com/msakowski)! - Add citation feature that fetches Bible texts from jw.org

### Patch Changes

- [#137](https://github.com/msakowski/obsidian-library-linker/pull/137) [`33cb2bf`](https://github.com/msakowski/obsidian-library-linker/commit/33cb2bf3753128e7eeca61e4d0b18711b0564244) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Match also for name versions. Removes duplicate book names from language files.

- [#140](https://github.com/msakowski/obsidian-library-linker/pull/140) [`5fc2b62`](https://github.com/msakowski/obsidian-library-linker/commit/5fc2b62a209a671ae6b275ff7c1b5bcb34aae0e8) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Early return on silent mode

- [#139](https://github.com/msakowski/obsidian-library-linker/pull/139) [`a08015c`](https://github.com/msakowski/obsidian-library-linker/commit/a08015c3274695d20d912256a99a8af8cb088310) Thanks [@msakowski](https://github.com/msakowski)! - Fix bug where bold styled links keep the context menu open

- [#134](https://github.com/msakowski/obsidian-library-linker/pull/134) [`fdeee41`](https://github.com/msakowski/obsidian-library-linker/commit/fdeee41b151080dc20b7a5cce249cb2e7202df04) Thanks [@dependabot](https://github.com/apps/dependabot)! - Update packages

## 0.6.3

### Patch Changes

- [#135](https://github.com/msakowski/obsidian-library-linker/pull/135) [`92e2503`](https://github.com/msakowski/obsidian-library-linker/commit/92e25032c8b37ea118add0bbc751f6bc722d79ea) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Change trigger to '/b ' to prevent trigger on jwpub://b/NWTR links

## 0.6.2

### Patch Changes

- [#132](https://github.com/msakowski/obsidian-library-linker/pull/132) [`6b87fc7`](https://github.com/msakowski/obsidian-library-linker/commit/6b87fc7d4e7db7e582146a6ba24c7a0cc37a393d) Thanks [@msakowski](https://github.com/msakowski)! - fix suggestion box staying open with italic link style on macOS

- [#122](https://github.com/msakowski/obsidian-library-linker/pull/122) [`a08a6b2`](https://github.com/msakowski/obsidian-library-linker/commit/a08a6b265cc3b37da05e890d75dfd400b9b29b42) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - remove par=undefined from publication links without paragraph defined

## 0.6.1

### Patch Changes

- [#120](https://github.com/msakowski/obsidian-library-linker/pull/120) [`a93ada9`](https://github.com/msakowski/obsidian-library-linker/commit/a93ada97192a620b14c839fbf7103ef2a9690839) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add korean language support

## 0.6.0

### Minor Changes

- [#115](https://github.com/msakowski/obsidian-library-linker/pull/115) [`7775e18`](https://github.com/msakowski/obsidian-library-linker/commit/7775e18d8ca5f265bc843c86ca06b15fff7f7bd7) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Added silent mode

### Patch Changes

- [#115](https://github.com/msakowski/obsidian-library-linker/pull/115) [`7775e18`](https://github.com/msakowski/obsidian-library-linker/commit/7775e18d8ca5f265bc843c86ca06b15fff7f7bd7) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Fix missing whitespace after linking unlinked bible references

## 0.5.1

### Patch Changes

- [#110](https://github.com/msakowski/obsidian-library-linker/pull/110) [`7deeff8`](https://github.com/msakowski/obsidian-library-linker/commit/7deeff8fd110cd3ab7ef00a9880ad6a644c4658e) Thanks [@naftalivanderloon](https://github.com/naftalivanderloon)! - Add Dutch language support

## 0.5.0

### Minor Changes

- [#108](https://github.com/msakowski/obsidian-library-linker/pull/108) [`fa177aa`](https://github.com/msakowski/obsidian-library-linker/commit/fa177aaf7937ad0fa6f87ba2c5647289f8e891b8) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Combine multiple converting commands

### Patch Changes

- [#107](https://github.com/msakowski/obsidian-library-linker/pull/107) [`5c1b2d1`](https://github.com/msakowski/obsidian-library-linker/commit/5c1b2d10b9fb97a02bfa13651305e36192e6309d) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Added german books with o for matching oe

## 0.4.0

### Minor Changes

- [#97](https://github.com/msakowski/obsidian-library-linker/pull/97) [`fb2363b`](https://github.com/msakowski/obsidian-library-linker/commit/fb2363bf6104ebe57574395a67c2b33e7ea7ecbd) Thanks [@dkottis](https://github.com/dkottis)! - Add Spanish language support

### Patch Changes

- [#99](https://github.com/msakowski/obsidian-library-linker/pull/99) [`790f7fd`](https://github.com/msakowski/obsidian-library-linker/commit/790f7fdeaced9c6dedff90fdb81430b03407dd26) Thanks [@msakowski](https://github.com/msakowski)! - Fix settings duplication issue

## 0.3.1

### Patch Changes

- [#92](https://github.com/msakowski/obsidian-library-linker/pull/92) [`768ae57`](https://github.com/msakowski/obsidian-library-linker/commit/768ae572a2fd33a2eaaa0760bf4641c7d10e3ed0) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add styles.css to release

## 0.3.0

### Minor Changes

- [#89](https://github.com/msakowski/obsidian-library-linker/pull/89) [`fda4a39`](https://github.com/msakowski/obsidian-library-linker/commit/fda4a39def8d69481fff32d9ab45c07732e42303) Thanks [@msakowski](https://github.com/msakowski)! - Move styling to styles.css, fix captilization, add MarkdownComponent

## 0.2.1

### Patch Changes

- [#85](https://github.com/msakowski/obsidian-library-linker/pull/85) [`e947567`](https://github.com/msakowski/obsidian-library-linker/commit/e9475670991275f26510cbc79e850842d6b9152b) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Link contributing guidelines in readme

## 0.2.0

### Minor Changes

- [#79](https://github.com/msakowski/obsidian-library-linker/pull/79) [`7cd8eef`](https://github.com/msakowski/obsidian-library-linker/commit/7cd8eefddddb1d18f55899fce1e84f03c63be804) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add options to style links

- [#74](https://github.com/msakowski/obsidian-library-linker/pull/74) [`789950c`](https://github.com/msakowski/obsidian-library-linker/commit/789950c29ec954bc212f945e368637f854142472) Thanks [@dkottis](https://github.com/dkottis)! - Create bible links without language parameter

- [#44](https://github.com/msakowski/obsidian-library-linker/pull/44) [`79e6235`](https://github.com/msakowski/obsidian-library-linker/commit/79e62350a3c2530778e7be9d8f146afdffe743b9) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add new command to link unlinked bible texts

### Patch Changes

- [#78](https://github.com/msakowski/obsidian-library-linker/pull/78) [`4eaaebe`](https://github.com/msakowski/obsidian-library-linker/commit/4eaaebe5c216b035469184574382f473f5b407a8) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Remove unused translations

- [#62](https://github.com/msakowski/obsidian-library-linker/pull/62) [`eabdcbb`](https://github.com/msakowski/obsidian-library-linker/commit/eabdcbbe32d54ed213716f1e138c0e16cc6cfe0c) Thanks [@msakowski](https://github.com/msakowski)! - Add contributing guidelines

- [#80](https://github.com/msakowski/obsidian-library-linker/pull/80) [`609c022`](https://github.com/msakowski/obsidian-library-linker/commit/609c022e497d4aaee0cc1403b9b5177ef21c3e15) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Update linting

- [#81](https://github.com/msakowski/obsidian-library-linker/pull/81) [`eef8566`](https://github.com/msakowski/obsidian-library-linker/commit/eef85663cc74186222b98edc127e16e5c9eeb89a) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Let tests run on all the branches

- [#78](https://github.com/msakowski/obsidian-library-linker/pull/78) [`4eaaebe`](https://github.com/msakowski/obsidian-library-linker/commit/4eaaebe5c216b035469184574382f473f5b407a8) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Fix multiple ranges suggestion

## 0.1.5

### Patch Changes

- [#73](https://github.com/msakowski/obsidian-library-linker/pull/73) [`5a48c5d`](https://github.com/msakowski/obsidian-library-linker/commit/5a48c5d4e872d31460e4fa7ddf03916fa925839c) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add example preview to the settings page

- [#72](https://github.com/msakowski/obsidian-library-linker/pull/72) [`cdbf7f3`](https://github.com/msakowski/obsidian-library-linker/commit/cdbf7f336cd5130adcbfb21587bf919095d4a870) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Move BibleReferenceSuggester to own file

## 0.1.4

### Patch Changes

- [#70](https://github.com/msakowski/obsidian-library-linker/pull/70) [`64d3e84`](https://github.com/msakowski/obsidian-library-linker/commit/64d3e84e55086a2a5e80f914a2b1a2ef77434e77) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Use own release workflow

## 0.1.3

### Patch Changes

- [#66](https://github.com/msakowski/obsidian-library-linker/pull/66) [`d117bb8`](https://github.com/msakowski/obsidian-library-linker/commit/d117bb8b04a4ffe40a5adaa5f5f7a7cb5955ed5e) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Use v in manifest

## 0.1.2

### Patch Changes

- [#58](https://github.com/msakowski/obsidian-library-linker/pull/58) [`28b9a55`](https://github.com/msakowski/obsidian-library-linker/commit/28b9a55cfd3aa6bccd37644a989f2f4cbe068928) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Fix pipeline again ..

## 0.1.1

### Patch Changes

- [#46](https://github.com/msakowski/obsidian-library-linker/pull/46) [`93eca45`](https://github.com/msakowski/obsidian-library-linker/commit/93eca459ac8a19434cfc97196ff8c6fea797d638) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Sync manifest and versions with release version

- [#42](https://github.com/msakowski/obsidian-library-linker/pull/42) [`ce131e6`](https://github.com/msakowski/obsidian-library-linker/commit/ce131e6d3881f0d23ec720e844da5c261ae95798) Thanks [@msakowski](https://github.com/msakowski)! - Add dependabot to poject

- [#54](https://github.com/msakowski/obsidian-library-linker/pull/54) [`3a95a8b`](https://github.com/msakowski/obsidian-library-linker/commit/3a95a8b4f66e0c3e3c5210704ec6b20be49830ab) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add alias to philipper

## 0.1.0

### Minor Changes

- [#30](https://github.com/msakowski/obsidian-library-linker/pull/30) [`931bf8a`](https://github.com/msakowski/obsidian-library-linker/commit/931bf8ab599d9a9ccc098a59040032c6605baca2) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Refactor functions to use bible reference instead of string input

### Patch Changes

- [#41](https://github.com/msakowski/obsidian-library-linker/pull/41) [`1f2bbcd`](https://github.com/msakowski/obsidian-library-linker/commit/1f2bbcd56f0decab2878e97dada4d11d7e273c2c) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Fix missing package

- [#33](https://github.com/msakowski/obsidian-library-linker/pull/33) [`09f350c`](https://github.com/msakowski/obsidian-library-linker/commit/09f350cca03c4d010acc59b610af64674fd5110a) Thanks [@amahlaka](https://github.com/amahlaka)! - add Finnish language support and update related functionality

- [#34](https://github.com/msakowski/obsidian-library-linker/pull/34) [`441c27b`](https://github.com/msakowski/obsidian-library-linker/commit/441c27b34be47009dad53abe19e0b09cd1cb7521) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Add build to test workflow

- [#36](https://github.com/msakowski/obsidian-library-linker/pull/36) [`b85dd22`](https://github.com/msakowski/obsidian-library-linker/commit/b85dd22e2e0ce6428d9d8bb547123cc140c67fbf) Thanks [@amahlaka](https://github.com/amahlaka)! - Add link conversion for jw.org links to library

- [#32](https://github.com/msakowski/obsidian-library-linker/pull/32) [`1cd1bf2`](https://github.com/msakowski/obsidian-library-linker/commit/1cd1bf26b96ccdee8050fbad737e0b2b2270c692) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - Update packages

- [#37](https://github.com/msakowski/obsidian-library-linker/pull/37) [`979bd1f`](https://github.com/msakowski/obsidian-library-linker/commit/979bd1f935aebe0ae2637106968406a83dfa2307) Thanks [@schoenwaldnils](https://github.com/schoenwaldnils)! - edit changelog format

- [#35](https://github.com/msakowski/obsidian-library-linker/pull/35) [`aed4158`](https://github.com/msakowski/obsidian-library-linker/commit/aed41589645b24dc6bf0ed855bcd38254a846655) Thanks [@amahlaka](https://github.com/amahlaka)! - Ensure that chapter number is valid before linking.

## 0.0.0

### Patch Changes

- 49aa475: Implement changeset
