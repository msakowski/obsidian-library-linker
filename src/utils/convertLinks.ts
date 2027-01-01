import { convertWebLink } from '@/utils/convertWebLink';
import { convertPublicationReference } from '@/utils/convertPublicationReference';
import { parseBibleReferenceFromUrl } from '@/utils/parseBibleReference';
import type { LinkReplacerSettings } from '@/types';
import { convertBibleTextToMarkdownLink } from '@/utils/convertBibleTextToMarkdownLink';
import { parseJWLibraryLink } from '@/utils/findJWLibraryLinks';

export type ConversionType = 'bible' | 'publication' | 'all';

export function convertLinks(
  content: string,
  type: ConversionType = 'all',
  settings: LinkReplacerSettings,
): string {
  const wikiLinkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

  return content.replace(wikiLinkRegex, (match, text: string, url: string) => {
    // Explicit sharing and edition parameters belong to the web converter.
    // Reformat only plain finder references, where no edition can be lost.
    if (
      settings.reconvertExistingLinks &&
      type !== 'publication' &&
      !/[?&](?:pub|srcid|prefer)=/.test(url)
    ) {
      const reference = parseJWLibraryLink(url, 'rewrite');
      if (reference) {
        const convertedLink = convertBibleTextToMarkdownLink(reference, settings, text);
        if (convertedLink) {
          return convertedLink;
        }
      }
    }

    // Handle Bible references
    if (url.startsWith('jwpub://b/') && (type === 'bible' || type === 'all')) {
      const reference = parseBibleReferenceFromUrl(url);
      const convertedLink = convertBibleTextToMarkdownLink(reference, settings, text);
      if (convertedLink) {
        return convertedLink;
      }
      return match;
    }
    // Handle publication references
    if (url.startsWith('jwpub://p/') && (type === 'publication' || type === 'all')) {
      return `[${text}](${convertPublicationReference(url)})`;
    }
    const webLink = convertWebLink(url, type);
    return webLink ? `[${text}](${webLink})` : match;
  });
}
