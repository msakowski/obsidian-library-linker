# JW Library Linker for Obsidian

Instantly create, convert, and enrich Bible references with direct links to [JW Library](https://www.jw.org/en/online-help/jw-library/). Type a reference, get a clickable link — it's that simple.

JW Library 26.12.1 on macOS no longer registers `jwlibrary:///`. Starting with JW Library Linker 0.20.0, new links use `https://www.jw.org/finder`. For example, `[John 3:16](https://www.jw.org/finder?bible=43003016&wtlocale=E)` opens the English passage when the device routes the link to JW Library.

We verified this format with JW Library 26.12.1 on macOS. Older versions may also handle JW\.org sharing links. Before migrating, update JW Library and test a passage in each language you use on each device. If the app opens but stays on the previous chapter, check that a Bible is available in the linked language. The plugin still recognizes old Bible links for quotes and reconversion.

Creating, scanning and updating links work offline. Following a link, including via **Open passage** or **Link and open**, can open a browser if the OS or Obsidian handles web links there. In that case JW\.org receives the URL, including the reference and any language or publication parameters, and the page requires internet access. This is separate from the online fallback for quotes.

## Update old Bible links

1. Back up your vault and let sync finish. In **Settings → JW Library Linker**, select **Scan Vault**. This only reads Markdown notes. No notes change during a scan.
2. Check the link and note counts. Select **Open passage** to search by passage or note path and open a result using its new URL. You can leave the old links in place.
3. Choose **Rewrite all** and confirm to change the matched URLs. Cancel to leave the notes untouched. Each note is updated separately. There is no single undo for the vault.
4. The plugin scans again. If a link changed during review or a file failed, check the notes and run **Scan Vault** again. Completed edits are kept.

The scan finds manual and generated `jwlibrary:///finder?bible=…` destinations, including verse ranges and whole chapters. It checks the reference against the New World Translation and keeps the existing labels, titles, language, edition and query order. Each destination counts once, including a reference definition shared by several links. It skips non-Bible links, properties, code, ambiguous targets and unsupported parameters. It does not convert publication or media links in bulk.

If you migrated with 0.20.0 and used images as clickable Bible links, run **Scan Vault for old Bible links** again after updating. The scan can now find the link around the image. If the image and link originally shared a URL, check the image against your backup. Running migration again leaves the current image URL untouched.

After a complete scan finds no eligible links, the box disappears for this vault. Only a count and completion flag are saved in plugin settings. If older notes arrive later, run **Scan Vault for old Bible links** from the command palette. Matches bring the box back.

## Supported Languages

| Code | Language                          |
| ---- | --------------------------------- |
| E    | English / English                 |
| S    | español / Spanish                 |
| TPO  | português / Portuguese (Portugal) |
| F    | français / French                 |
| I    | Italiano / Italian                |
| X    | Deutsch / German                  |
| J    | 日本語 / Japanese                    |
| TG   | Tagalog / Tagalog                 |
| KO   | 한국어 / Korean                      |
| N    | Norsk / Norwegian                 |
| U    | русский / Russian                 |
| VT   | Tiếng Việt / Vietnamese           |

… and many more. See [LOCALIZATION.md](LOCALIZATION.md) for the full list and instructions on adding a new language.

## Features

### 1. Create Bible Reference Links

Type a Bible reference and the plugin creates a markdown link that opens directly in JW Library.

Complete references prefer exact book names and abbreviations. For example, Norwegian `Fil 1:1` resolves to Philippians; suggestions still show books matching the typed prefix.

**Command mode** — type `/b` followed by a reference:

```txt
/b mat 24:14     →  [Matthew 24:14](https://www.jw.org/finder?bible=40024014)
/b joh 3:16      →  [John 3:16](https://www.jw.org/finder?bible=43003016)
```

**Silent mode** — just type the reference directly. Once a valid reference is detected, the suggestion popup appears automatically.

**Supported reference formats:**

| Format               | Example                      | Result                    |
| -------------------- | ---------------------------- | ------------------------- |
| Single verse         | `/b mat 24:14`               | Matthew 24:14             |
| Verse range          | `/b rom 8:28-30`             | Romans 8:28-30            |
| Multiple verses      | `/b joh 1:1,2,4`             | John 1:1-2, 4             |
| Complex ranges       | `/b joh 1:1,2,4,6,7-8,12-14` | John 1:1-2, 4, 6-8, 12-14 |
| Multi-chapter        | `/b mat 3:1-4:11`            | Matthew 3:1–4:11          |
| Single-chapter books | `/b jude 3`                  | Jude 3                    |

Use `John 3` for a whole chapter, or `Jude 1:*` for the whole chapter of a single-chapter book. `Jude 5` still means verse 5. Chapter links use verse `000` as the navigation target; JW Library controls how the chapter is displayed and highlighted. Quote insertion requires specific verses and leaves whole-chapter links intact.

### 2. Insert Bible Quotes

Quotes use your imported Bible first. If a passage is unavailable and online fallback is enabled, the plugin requests the chapter from wol.jw\.org using the book, chapter and language. Disable online fallback to keep lookups local.

**Five ways to insert quotes:**

1. **Command palette** → "Insert Bible quotes for JW Library links" — processes selected text or the entire note
2. **Command palette** → "Insert Bible quote at cursor" — inserts a quote for the link at your cursor
3. **Right-click** on a JW Library link → "Insert Bible quote"
4. **Suggestions** — choose "Create link and quote" to link a verse and insert its text without opening JW Library
5. **Automatically** — turn on "Insert quote automatically" to quote verses when you choose "Create link" (off by default)

**Customizable quote templates:**

```markdown
<!-- Link + quote -->

[Matthew 6:33](https://www.jw.org/finder?bible=40006033)

> But keep on seeking first the Kingdom...

<!-- Foldable callout (collapsed by default) -->

> [!quote]- [Matthew 6:33](https://www.jw.org/finder?bible=40006033)
> But keep on seeking first the Kingdom...

<!-- Expanded callout -->

> [!quote]+ [Matthew 6:33](https://www.jw.org/finder?bible=40006033)
> But keep on seeking first the Kingdom...
```

You can also create your own template using the variables `{bibleRef}`, `{bibleRefLinked}`, and `{quote}`.

### 3. Convert Existing Links

Convert `jwpub://` links, publication links, and jw\.org web links into HTTPS finder links for JW Library.

Conversion runs entirely offline. Supported web links are HTTPS JW\.org finder links containing `bible` or `docid`, direct WOL document links without fragments, and WOL Bible links with an explicit `#v=book:chapter:verse` target (including ranges). Web-link labels and target language are preserved. WOL `/bc/` and `/pc/` citation links require online resolution and are left unchanged, as are titled Markdown web links and unsupported URL forms, fragments, or parameters.

1. Select text containing links
2. Open the command palette (Ctrl/Cmd + P)
3. Run "Convert links in selection to JW Library links"
4. Choose what to convert:
   - **All** — Bible verses, publications, and web links
   - **Bible** — Bible verse links only
   - **Publication** — Publication links only

### 4. Link Unlinked Bible References

Have plain-text Bible references in your notes? Convert them all at once.

1. Select text containing references like "John 3:16" or "Romans 8:28"
2. Open the command palette (Ctrl/Cmd + P)
3. Run "Link unlinked Bible references"

The plugin detects valid references and converts them to JW Library links.

## Settings

Requires Obsidian 1.13.0 or later. Settings are searchable by name and description in Obsidian's settings search.

### Language

Choose the language for Bible book names and link generation. The plugin UI language follows your Obsidian language setting automatically.

### Open Automatically

Moves the "Create link and open" option to the top of the suggestion list, so pressing Enter opens the link in JW Library immediately.

### Link Styling

Customize how links appear in your notes:

- **Book name length** — short (`Mat`), medium (`Matt.`), or long (`Matthew`)
- **Prefix/suffix** — add text before or after the link (e.g., parentheses)
- **Font style** — normal, _italic_, or **bold**
- **Presets** — quickly apply common styles like `(Mat 3:16)` or `📖 Mat 3:16`

### Language-Independent Links

Omits the language parameter from generated links. Links will open in JW Library's default language instead.

### Keep Link Text

When converting existing links, choose whether to preserve the original link text or reformat it using your plugin settings.

### Reconvert Existing Links

Apply current formatting to Bible links in the selection, including older `jwlibrary:///` links. This can change labels and language. For a vault-wide update that keeps both, use [Update old Bible links](#update-old-bible-links).

### Bible Quote Template

Customize the format of inserted Bible quotes with a live preview. Choose from presets or write your own template. Enable **Include verse numbers** to prefix each verse in multi-verse quotes with its number (for example, `16 First verse. 17 Next verse.`). This is off by default and works with imported offline Bibles and the allowed online fallback. Single-verse quotes stay unnumbered. Manual and automatic quotes preserve gaps and restart verse numbering at each new chapter.

### Insert Quote Automatically

Off by default. When turned on, choosing "Create link" in silent mode or with `/b` also inserts the quote. "Create link and open" never inserts a quote. "Create link and quote" works with either setting. The text is fetched in the background, so typing is never blocked, and the quote is written next to the link once it arrives. Whole chapters are skipped. References spanning more than three chapters show a notice. If a lookup fails, the link stays in place. Undo removes the automatic quote first and leaves the link intact.

- With a template containing `{bibleRefLinked}`, a reference alone on its line — including one wrapped in your configured prefix and suffix, like `(Matthew 24:14)` — is **replaced** by the quote, so the reference is not repeated above it. A reference inside a sentence keeps its place and the quote goes below.
- The cursor lands on a fresh line after the quote, ready for the next sentence. If you moved on to another paragraph in the meantime, you are left where you are.
- A collapsed callout template (`> [!quote]-`) is inserted open (`> [!quote]+`), so the quote can be read straight away and still folded by hand.

## Commands

| Command                                        | Description                                                |
| ---------------------------------------------- | ---------------------------------------------------------- |
| Scan Vault for old Bible links                 | Find old Bible links and reopen migration when needed      |
| Link unlinked Bible references                 | Convert plain text references in selection to links        |
| Convert links in selection to JW Library links | Convert jwpub/web links to JW Library format               |
| Insert Bible quotes for JW Library links       | Fetch and insert Bible text for links in selection or note |
| Insert Bible quote at cursor                   | Insert Bible text for the link at cursor position          |

## Known Issues

| Plugin                                                                                            | Issue                             | Fix                                     |
| ------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------- |
| [Iconize](obsidian://show-plugin?id=obsidian-icon-folder)                                         | Clock emoji shows when typing `:` | Change Iconize trigger from `:` to `::` |
| [Various Complements](https://tadashi-aikawa.github.io/docs-obsidian-various-complements-plugin/) | Suggestions get overwritten       | No fix available                        |

## Contributing

If you have ideas or want to help improve this plugin, take a look at our [contribution guidelines](https://github.com/msakowski/obsidian-library-linker/blob/main/CONTRIBUTING.md).

## Support

If you find this plugin useful, consider [buying me a coffee](https://buymeacoffee.com/m12i).
