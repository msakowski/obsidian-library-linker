import { EditorState } from '@codemirror/state';
import { EditorView, runScopeHandlers } from '@codemirror/view';
import { describe, expect, test } from 'vitest';
import {
  continueListAfterQuote,
  createListQuoteEnterExtension,
} from '@/services/listQuoteEnterExtension';

const LINK = '[John 3:16](https://www.jw.org/finder?bible=43003016&wtlocale=E)';

// Presses Enter with the cursor at the first `|` and returns the note, cursor shown as `|`.
function enter(textWithCursor: string): string | null {
  const cursor = textWithCursor.indexOf('|');
  if (cursor < 0) throw new Error('Missing cursor marker');
  const state = EditorState.create({
    doc: textWithCursor.slice(0, cursor) + textWithCursor.slice(cursor + 1),
    selection: { anchor: cursor },
  });
  const spec = continueListAfterQuote(state);
  if (!spec) return null;

  const next = state.update(spec).state;
  const head = next.selection.main.head;
  const doc = next.doc.toString();
  return doc.slice(0, head) + '|' + doc.slice(head);
}

describe('continueListAfterQuote', () => {
  test('adds the next item after the quote of the item', () => {
    expect(enter(`- ${LINK}|\n  > [!quote]+ ${LINK}\n  > For God loved the world.\n- Next`)).toBe(
      `- ${LINK}\n  > [!quote]+ ${LINK}\n  > For God loved the world.\n- |\n- Next`,
    );
  });

  test('preserves literal pipes in the quote when adding the next item', () => {
    expect(enter(`- ${LINK}|\n  > ${LINK}\n  > A | B`)).toBe(
      `- ${LINK}\n  > ${LINK}\n  > A | B\n- |`,
    );
  });

  test('keeps the indentation, the marker and the task box of the item', () => {
    expect(enter(`\t- [x] See ${LINK}|\n\t  > [!quote]+ ${LINK}\n\t  > Text.`)).toBe(
      `\t- [x] See ${LINK}\n\t  > [!quote]+ ${LINK}\n\t  > Text.\n\t- [ ] |`,
    );
  });

  test('numbers the next item of an ordered list', () => {
    expect(enter(`9) ${LINK}|\n   ${LINK}\n   > Text.`)).toBe(
      `9) ${LINK}\n   ${LINK}\n   > Text.\n10) |`,
    );
  });

  test('renumbers the items that follow, as Obsidian does', () => {
    expect(
      enter(
        `1. ${LINK}|\n   > ${LINK}\n   > Text.\n2. b\n   - nested\n3. c\n\nAfter\n1. other list`,
      ),
    ).toBe(
      `1. ${LINK}\n   > ${LINK}\n   > Text.\n2. |\n3. b\n   - nested\n4. c\n\nAfter\n1. other list`,
    );
  });

  test('goes past several quotes of the item', () => {
    expect(enter(`- ${LINK}|\n  > ${LINK}\n  > One.\n\n  > ${LINK}\n  > Two.\n\nAfter`)).toBe(
      `- ${LINK}\n  > ${LINK}\n  > One.\n\n  > ${LINK}\n  > Two.\n- |\n\nAfter`,
    );
  });

  test('leaves Enter alone without a quote below the item', () => {
    expect(enter(`- ${LINK}|\n- Next`)).toBeNull();
    expect(enter(`- Parent|\n  - Child`)).toBeNull();
    expect(enter(`- Parent|\n  > A quote without a link`)).toBeNull();
  });

  test('does not skip a nested sub-list whose quote comes further down', () => {
    expect(enter(`- Parent|\n  - ${LINK}\n    > ${LINK}\n    > Text.\n- Next`)).toBeNull();
    expect(
      enter(`- ${LINK}|\n  > ${LINK}\n  > Text.\n  - Child ${LINK}\n    > Text.\n- Next`),
    ).toBe(`- ${LINK}\n  > ${LINK}\n  > Text.\n  - Child ${LINK}\n    > Text.\n- |\n- Next`);
  });

  test('keeps the sub-list of the item with it, after its quote', () => {
    expect(enter(`- item ${LINK}|\n  > ${LINK}\n  > Text.\n\n  - sub-point\n- Next`)).toBe(
      `- item ${LINK}\n  > ${LINK}\n  > Text.\n\n  - sub-point\n- |\n- Next`,
    );
  });

  test('leaves Enter alone before the end of the line or outside a list', () => {
    expect(enter(`- ${LINK.slice(0, 5)}|${LINK.slice(5)}\n  > ${LINK}\n  > Text.`)).toBeNull();
    expect(enter(`${LINK}|\n> ${LINK}\n> Text.`)).toBeNull();
  });
});

describe('createListQuoteEnterExtension', () => {
  const doc = `- ${LINK}\n  > ${LINK}\n  > Text.`;

  // Presses Enter in a real editor view at the end of the first line.
  function pressEnter(enabled: () => boolean): boolean {
    const view = new EditorView({
      state: EditorState.create({
        doc,
        selection: { anchor: doc.indexOf('\n') },
        extensions: createListQuoteEnterExtension(enabled),
      }),
    });
    const handled = runScopeHandlers(
      view,
      new KeyboardEvent('keydown', { key: 'Enter' }),
      'editor',
    );
    view.destroy();
    return handled;
  }

  test('handles Enter while automatic quotes are on', () => {
    expect(pressEnter(() => true)).toBe(true);
  });

  test('leaves Enter untouched while automatic quotes are off', () => {
    expect(pressEnter(() => false)).toBe(false);
  });

  test('follows the setting as it changes, without a reload', () => {
    let enabled = true;
    const view = new EditorView({
      state: EditorState.create({
        doc,
        selection: { anchor: doc.indexOf('\n') },
        extensions: createListQuoteEnterExtension(() => enabled),
      }),
    });
    const enter = () =>
      runScopeHandlers(view, new KeyboardEvent('keydown', { key: 'Enter' }), 'editor');

    enabled = false;
    expect(enter()).toBe(false);
    expect(view.state.doc.toString()).toBe(doc);

    enabled = true;
    expect(enter()).toBe(true);
    view.destroy();
  });
});
