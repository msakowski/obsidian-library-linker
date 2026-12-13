import { App } from 'obsidian';
import { LanguageSuggest } from '@/settings/LanguageSuggest';

describe('LanguageSuggest', () => {
  test.each(['x', 'ErMa', 'EuTs'])('finds German by code, name or vernacular with %s', (query) => {
    const suggest = new LanguageSuggest(new App(), document.createElement('input'), vi.fn());
    expect(suggest.getSuggestions(query)).toContain('X');
    expect(suggest.getSuggestions('unknown-language')).toEqual([]);
  });
});
