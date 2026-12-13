import { afterEach, describe, expect, test, vi } from 'vitest';
import { App, Setting } from 'obsidian';
import type { SettingDefinition, SettingDefinitionGroup, ToggleComponent } from 'obsidian';
import JWLibraryLinkerPlugin, { DEFAULT_SETTINGS } from '@/main';
import { TranslationService } from '@/services/TranslationService';
import { JWLibraryLinkerSettings } from './JWLibraryLinkerSettings';

afterEach((): void => {
  vi.restoreAllMocks();
});

async function createTab(): Promise<JWLibraryLinkerSettings> {
  const app = new App();
  const plugin = new JWLibraryLinkerPlugin(app, {
    id: 'jw-library-linker',
    name: 'JW Library Linker',
    version: '0.16.2',
    minAppVersion: '1.13.0',
    description: '',
    author: '',
  });
  plugin.settings = structuredClone(DEFAULT_SETTINGS);
  const translations = new TranslationService();
  await translations.initialize('en');
  vi.spyOn(plugin, 'getTranslationService').mockReturnValue(translations);
  return new JWLibraryLinkerSettings(app, plugin);
}

function getGroups(tab: JWLibraryLinkerSettings): SettingDefinitionGroup[] {
  return tab
    .getSettingDefinitions()
    .filter((item): item is SettingDefinitionGroup => 'type' in item && item.type === 'group');
}

function findDefinition(tab: JWLibraryLinkerSettings, name: string): SettingDefinition {
  const definition = getGroups(tab)
    .flatMap((group) => group.items ?? [])
    .find((item): item is SettingDefinition => 'name' in item && item.name === name);
  if (!definition) throw new Error(`Missing definition: ${name}`);
  return definition;
}

describe('searchable settings', (): void => {
  test('indexes every setting without rendering or reading the offline repository', async (): Promise<void> => {
    const tab = await createTab();
    const repository = vi.spyOn(tab.plugin, 'getOfflineBibleRepository');
    const groups = getGroups(tab);
    expect(groups.map((group) => group.items?.length)).toEqual([5, 8, 5, 3]);
    expect(
      groups.flatMap((group) => group.items ?? []).map((item) => ('name' in item ? item.name : '')),
    ).toEqual([
      'Language',
      'Open links automatically',
      'Keep link text',
      'Create links language independent',
      'Reconvert existing links',
      'Link text length',
      'Prefix outside link',
      'Prefix inside link',
      'Suffix inside link',
      'Suffix outside link',
      'Font style',
      'Style presets',
      'Link preview',
      'Include verse numbers',
      'Insert quote automatically',
      'Quote template',
      'Template presets',
      'Bible quote preview',
      'Allow online fallback',
      'Offline Bible actions',
      'Installed offline Bibles',
    ]);
    expect(findDefinition(tab, 'Quote template').desc).toContain('{quote}');
    expect(repository).not.toHaveBeenCalled();
  });

  test('rebuilds search labels when the UI locale changes', async (): Promise<void> => {
    const tab = await createTab();
    await tab.plugin.getTranslationService().setLocale('de');
    expect(getGroups(tab)[0]?.items?.[0]).toMatchObject({ name: tab.t('settings.language.name') });
    expect(tab.t('settings.language.name')).not.toBe('Language');
  });

  test('offers only the online fallback switch and persists changes', async (): Promise<void> => {
    const tab = await createTab();
    const save = vi.spyOn(tab.plugin, 'saveSettings').mockResolvedValue();
    let change: ((value: boolean) => void | Promise<void>) | undefined;
    const toggle = {
      setValue: vi.fn().mockReturnThis(),
      setDisabled: vi.fn().mockReturnThis(),
      onChange: vi.fn((callback: (value: boolean) => void | Promise<void>) => {
        change = callback;
        return toggle;
      }),
    };
    const setting = new Setting(document.createElement('div'));
    vi.spyOn(setting, 'addToggle').mockImplementation((callback) => {
      callback(toggle as unknown as ToggleComponent);
      return setting;
    });
    const definition = findDefinition(tab, 'Allow online fallback');
    const listEl = document.createElement('div');
    const group = {
      listEl: Object.assign(listEl, { createDiv: () => document.createElement('div') }),
    };
    if (!definition.render) throw new Error('Expected custom control renderer');
    definition.render(setting, group as unknown as import('obsidian').SettingGroup);
    expect(toggle.setDisabled).not.toHaveBeenCalled();
    await change?.(false);
    expect(tab.plugin.settings.offlineBible).toEqual({ allowOnlineFallback: false });
    expect(save).toHaveBeenCalledOnce();
    expect(() => findDefinition(tab, 'Prefer offline quotes')).toThrow();
    expect(() => findDefinition(tab, 'Enable offline Bible')).toThrow();
  });
});

describe('offline Bible settings migration', (): void => {
  test.each([
    {
      saved: { enabled: false, preferOffline: false, allowOnlineFallback: false },
      expected: false,
    },
    { saved: { enabled: true, preferOffline: false, allowOnlineFallback: true }, expected: true },
    { saved: undefined, expected: true },
  ])('keeps only allowOnlineFallback from $saved', async ({ saved, expected }): Promise<void> => {
    const tab = await createTab();
    vi.spyOn(tab.plugin, 'loadData').mockResolvedValue(saved ? { offlineBible: saved } : null);
    vi.spyOn(tab.plugin, 'saveSettings').mockResolvedValue();
    await tab.plugin.loadSettings();
    expect(tab.plugin.settings.offlineBible).toEqual({ allowOnlineFallback: expected });
  });
});

test.each([
  undefined,
  { template: 'Custom {quote}' },
  { template: 'Custom {quote}', includeVerseNumbers: true },
])('loads verse number preferences compatibly: %s', async (bibleQuote) => {
  const tab = await createTab();
  vi.spyOn(tab.plugin, 'loadData').mockResolvedValue(bibleQuote ? { bibleQuote } : null);
  await tab.plugin.loadSettings();
  expect(tab.plugin.settings.bibleQuote.includeVerseNumbers).toBe(
    bibleQuote?.includeVerseNumbers ?? false,
  );
  expect(tab.plugin.settings.bibleQuote.template).toBe(
    bibleQuote?.template ?? DEFAULT_SETTINGS.bibleQuote.template,
  );
});

test('persists the verse-number toggle and refreshes the preview', async () => {
  const tab = await createTab();
  const save = vi.spyOn(tab.plugin, 'saveSettings').mockResolvedValue();
  const preview = vi.spyOn(tab, 'updateBibleQuotePreview').mockImplementation(() => {});
  let change: ((value: boolean) => void | Promise<void>) | undefined;
  const toggle = {
    setValue: vi.fn().mockReturnThis(),
    onChange: vi.fn((callback: (value: boolean) => void | Promise<void>) => {
      change = callback;
      return toggle;
    }),
  };
  const setting = new Setting(document.createElement('div'));
  vi.spyOn(setting, 'addToggle').mockImplementation((callback) => {
    callback(toggle as unknown as ToggleComponent);
    return setting;
  });
  const definition = findDefinition(tab, 'Include verse numbers');
  if (!definition.render) throw new Error('Expected toggle renderer');
  definition.render(setting, {} as import('obsidian').SettingGroup);
  expect(toggle.setValue).toHaveBeenCalledWith(false);
  expect(change).toBeDefined();
  await change?.(true);
  expect(tab.plugin.settings.bibleQuote.includeVerseNumbers).toBe(true);
  expect(save).toHaveBeenCalledOnce();
  expect(preview).toHaveBeenCalledOnce();
});
