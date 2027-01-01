import { isOmittedVerse } from '@/consts/omittedVerses';
import type { Nodes } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { getFrontMatterInfo } from 'obsidian';
import { bibleTarget, FINDER, LEGACY_FINDER } from '@/utils/finder';

export interface LegacyLink {
  offset: number;
  url: string;
}

export function replacement(url: string): string {
  return FINDER + url.slice(LEGACY_FINDER.length);
}

// Use source offsets, never serialize the syntax tree. Obsidian syntax, titles,
// whitespace, and line endings outside the URL must survive byte for byte.
export function legacyBibleLinks(source: string): LegacyLink[] {
  if (!/jwlibrary:\/\/\/finder\?/i.test(source)) return [];
  const start = getFrontMatterInfo(source).contentStart;
  const body = source.slice(start);
  const links: LegacyLink[] = [];
  const comments = body.matchAll(/%%[\s\S]*?(?:%%|$)/g);
  let comment = comments.next().value;
  function add(offset: number, url: string) {
    while (comment && comment.index + comment[0].length <= offset) comment = comments.next().value;
    if (comment && comment.index <= offset) return;
    if (!url.toLowerCase().startsWith(LEGACY_FINDER)) return;
    const target = bibleTarget(url, 'rewrite');
    if (!target) return;
    // Keep ambiguous NWT omissions out of the automatic rewrite while still
    // allowing the normal reader to recognize links to other editions.
    if (
      target
        .split('-')
        .some((code) =>
          isOmittedVerse(Number(code.slice(0, 2)), Number(code.slice(2, 5)), Number(code.slice(5))),
        )
    )
      return;
    links.push({ offset: start + offset, url });
  }
  function visit(node: Nodes) {
    const from = node.position?.start.offset;
    const to = node.position?.end.offset;
    if (from === undefined || to === undefined) return;
    if (node.type === 'link' || node.type === 'definition') {
      if (!node.url.toLowerCase().startsWith(LEGACY_FINDER)) return;
      // The label may itself contain an image with the same destination.
      // Start at the end of the parsed label, before any optional title.
      let offset = from;
      if (node.type === 'definition') {
        const prefix = /^\[(?:\\.|[^\]\\])*\]:\s*<?/.exec(body.slice(from, to));
        if (!prefix) return;
        offset += prefix[0].length;
      } else if (body[from] === '<') {
        offset++;
      } else {
        const labelEnd = node.children[node.children.length - 1]?.position?.end.offset ?? from + 1;
        const prefix = /^\]\(\s*<?/.exec(body.slice(labelEnd, to));
        if (!prefix) return;
        offset = labelEnd + prefix[0].length;
      }
      if (body.startsWith(node.url, offset)) add(offset, node.url);
      return;
    }
    if (node.type === 'text') {
      for (const match of body
        .slice(from, to)
        .matchAll(/(?:^|[\s(|])(jwlibrary:\/\/\/finder\?[^\s<>()\]|]+)/gi)) {
        const url = match[1].replace(/[.,;:!?]+$/, '');
        add(from + match.index + match[0].length - match[1].length, url);
      }
    } else if ('children' in node && node.type !== 'linkReference') {
      for (const child of node.children) visit(child);
    }
  }
  visit(fromMarkdown(body));
  return links;
}

export function rewriteLinks(source: string, links: LegacyLink[]): string {
  let cursor = 0;
  let result = '';
  for (const { offset, url } of links) {
    result += source.slice(cursor, offset) + replacement(url);
    cursor = offset + url.length;
  }
  return result + source.slice(cursor);
}
