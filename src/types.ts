import { LANGUAGE_CODES, LOCALES } from '@/consts/languages';

// obsidian language
export type Locale = (typeof LOCALES)[number];

// plugin language
export type Language = (typeof LANGUAGE_CODES)[number];

export interface LanguageInfo {
  code: string;
  locale: string;
  vernacular: string;
  script: string;
  name: string;
  isSignLanguage: boolean;
  isRTL: boolean;
}

export type BookLength = 'short' | 'medium' | 'long';

export interface LinkStyles {
  bookLength: BookLength;
  prefixOutsideLink: string;
  prefixInsideLink: string;
  suffixInsideLink: string;
  suffixOutsideLink: string;
  fontStyle: 'normal' | 'italic' | 'bold';
}

export type UpdatedLinkStructure = 'keepCurrentStructure' | 'usePluginSettings';

export type BibleQuoteFormat = 'short' | 'long-foldable' | 'long-expanded';

export const BIBLE_QUOTE_TEMPLATES = {
  short: '{bibleRefLinked}\n> {quote}',
  plain: '> {bibleRefLinked}\n> {quote}',
  foldable: '> [!quote]- {bibleRefLinked}\n> {quote}',
  expanded: '> [!quote]+ {bibleRefLinked}\n> {quote}',
} as const;

interface BibleQuoteSettings {
  includeVerseNumbers: boolean;
  template: string; // Template for quote formatting
  autoInsertOnLinkCreation: boolean; // Insert the quote right after the suggester created a link
}

interface OfflineBibleSettings {
  allowOnlineFallback: boolean;
}

export interface LinkReplacerSettings extends LinkStyles {
  bibleLinkMigration?: { complete: boolean; detected: number };
  language: Language;
  openAutomatically: boolean;
  updatedLinkStructure: UpdatedLinkStructure;
  noLanguageParameter: boolean;
  reconvertExistingLinks: boolean;
  bibleQuote: BibleQuoteSettings;
  offlineBible: OfflineBibleSettings;
}

export interface BibleBook {
  id: number;
  prefix?: string;
  aliases: readonly string[];
  name: Record<BookLength, string>;
  chapters: number;
}

export interface VerseRange {
  start: number;
  end: number;
  /**
   * Set only on a part split from a cross-chapter reference: the range runs
   * through the last verse of its chapter, whatever `end` says. Keeps the open
   * end apart from a verse number the user wrote.
   */
  toChapterEnd?: boolean;
}

export interface BibleReference {
  book: number;
  chapter: number;
  endChapter?: number; // For multi-chapter references (e.g., "Matt. 3:1-4:11")
  verseRanges?: VerseRange[]; // Absent for whole-chapter navigation; otherwise the verses to link/quote
}

export interface OfflineBibleCorpusMetadata {
  language: Language;
  sourceFileName: string;
  sourceFileChecksum: string;
  importedAt: string;
  contentVersion?: string;
  bookCount: number;
  chapterCount: number;
  verseCount: number;
}

export interface OfflineBibleChapter {
  language: Language;
  book: number;
  chapter: number;
  title?: string;
  verses: Record<string, string>;
  source: {
    sourceFileChecksum: string;
    importedAt: string;
  };
}

export interface BibleImportRequest {
  fileData: Uint8Array;
  sourceFileName?: string;
  language?: Language;
  overwriteExisting: boolean;
}

export interface BibleImportResult {
  success: boolean;
  language?: Language;
  warnings: string[];
  error?: string;
  metadata?: OfflineBibleCorpusMetadata;
}

type CitationSource = 'offline' | 'online';

export interface BibleCitationResult {
  success: boolean;
  source: CitationSource;
  text: string;
  citation: string;
  error?: string;
}

// A single verse in a multi-part quote still needs its number.
export type VerseNumbering = 'off' | 'auto' | 'always';

export interface BibleCitationProvider {
  getCitation(
    reference: BibleReference,
    language: Language,
    numbering?: VerseNumbering,
  ): Promise<BibleCitationResult>;
  isLanguageAvailable(language: Language): Promise<boolean>;
}

export interface OfflineBibleRepository {
  getInstalledLanguages(): Promise<Language[]>;
  getMetadata(language: Language): Promise<OfflineBibleCorpusMetadata | null>;
  getChapter(
    language: Language,
    book: number,
    chapter: number,
  ): Promise<OfflineBibleChapter | null>;
  getVerseRange(
    reference: BibleReference,
    language: Language,
    numbering?: VerseNumbering,
  ): Promise<string | null>;
  saveCorpus(metadata: OfflineBibleCorpusMetadata, chapters: OfflineBibleChapter[]): Promise<void>;
  removeLanguage(language: Language): Promise<void>;
}

export interface EpubImportService {
  importBible(request: BibleImportRequest): Promise<BibleImportResult>;
}

export interface BibleSuggestion {
  text: string;
  command: 'formatBook' | 'link' | 'open' | 'quote' | 'typing';
  description: string;
  linkIndex?: number;
}
