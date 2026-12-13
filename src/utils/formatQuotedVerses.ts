import type { VerseNumbering } from '@/types';

/** Format selected verses consistently for offline and online quotes. */
export function formatQuotedVerses(
  verses: { number: number; text: string }[],
  numbering: VerseNumbering,
): string {
  const numbered = numbering === 'always' || (numbering === 'auto' && verses.length > 1);
  return verses.map(({ number, text }) => (numbered ? `${number} ${text}` : text)).join(' ');
}
