import { FuzzySuggestModal, Modal, Notice, Setting, type SettingDefinitionGroup } from 'obsidian';
import { scanVault, migrateNotes, type MigrationScan } from '@/services/BibleLinkMigration';
import type { SettingsTabContext } from '@/settings/types';
import { replacement } from '@/utils/legacyBibleLinks';
import { parseJWLibraryLink } from '@/utils/findJWLibraryLinks';
import { formatBibleText } from '@/utils/formatBibleText';
import { logger } from '@/utils/logger';

type Translate = SettingsTabContext['t'];
type Preview = { label: string; url: string };

function counts(t: Translate, scan: MigrationScan): string {
  return t('migration.count', { links: String(scan.count), notes: String(scan.notes.length) });
}

class OpenPassage extends FuzzySuggestModal<Preview> {
  private readonly items: Preview[];
  constructor(tab: SettingsTabContext, scan: MigrationScan) {
    super(tab.app);
    this.setPlaceholder(tab.t('migration.open'));
    const language = tab.plugin.settings.language;
    this.items = scan.notes.flatMap(({ path, links }) =>
      links.map(({ url }) => {
        const reference = parseJWLibraryLink(url);
        const passage = reference ? formatBibleText(reference, 'long', language) : url;
        const locale = new URL(url).searchParams.get('wtlocale');
        return {
          label: [passage, locale, path].filter(Boolean).join(' · '),
          url: replacement(url),
        };
      }),
    );
  }
  getItems(): Preview[] {
    return this.items;
  }
  getItemText(item: Preview): string {
    return item.label;
  }
  onChooseItem(item: Preview): void {
    window.open(item.url);
  }
}

class ConfirmMigration extends Modal {
  constructor(
    private tab: SettingsTabContext,
    private scan: MigrationScan,
    private confirm: () => void,
  ) {
    super(tab.app);
  }

  onOpen(): void {
    const { t } = this.tab;
    this.setTitle(t('migration.title'));
    this.contentEl.createEl('p', { text: counts(t, this.scan) });
    this.contentEl.createEl('p', { text: t('migration.warning') });
    new Setting(this.contentEl)
      .addButton((button) =>
        button.setButtonText(t('migration.cancel')).onClick(() => this.close()),
      )
      .addButton((button) =>
        button
          .setButtonText(t('migration.rewrite'))
          .setDestructive()
          .setCta()
          .onClick(() => {
            this.close();
            this.confirm();
          }),
      );
  }
}

export class BibleLinkMigration {
  private scan?: MigrationScan;
  private running = false;
  private failed = false;
  private readonly controller = new AbortController();

  constructor(private tab: SettingsTabContext) {
    tab.plugin.register(() => {
      this.controller.abort();
      this.scan = undefined;
    });
  }

  definitions(): SettingDefinitionGroup[] {
    const { t, plugin } = this.tab;
    if (plugin.settings.bibleLinkMigration?.complete && !this.running && !this.failed) return [];
    const scan = this.scan;
    const desc = this.running
      ? t('migration.busy')
      : scan
        ? counts(t, scan)
        : t('migration.description');
    return [
      {
        type: 'group',
        cls: 'jw-link-migration',
        items: [
          {
            name: t('migration.title'),
            desc: this.failed ? desc + ' ' + t('migration.retry') : desc,
            render: (setting): void => {
              setting.addButton((button) =>
                button
                  .setButtonText(t('migration.scan'))
                  .setDisabled(this.running)
                  .onClick(() => this.run()),
              );
              if (scan?.count && !this.running) {
                setting.addButton((button) =>
                  button.setButtonText(t('migration.open')).onClick(() => this.review(scan)),
                );
                if (!scan.failures)
                  setting.addButton((button) =>
                    button
                      .setButtonText(t('migration.rewrite'))
                      .setCta()
                      .onClick(() => {
                        new ConfirmMigration(this.tab, scan, () => {
                          void this.run(scan);
                        }).open();
                      }),
                  );
              }
            },
          },
        ],
      },
    ];
  }

  private review(scan: MigrationScan): void {
    new OpenPassage(this.tab, scan).open();
  }

  async scanFromCommand(): Promise<void> {
    await this.run(undefined, true);
  }

  async run(approved?: MigrationScan, fromCommand = false): Promise<void> {
    const { plugin, app, t } = this.tab;
    const { signal } = this.controller;
    if (signal.aborted || this.running || (approved && approved !== this.scan)) return;
    this.running = true;
    this.failed = false;
    this.scan = undefined;
    this.tab.update();
    try {
      const skipped = approved ? await migrateNotes(app, approved.notes, signal) : 0;
      const result = await scanVault(app, signal);
      if (signal.aborted) return;
      this.scan = result;
      this.failed = !!(skipped || result.failures);
      const complete = !this.failed && result.count === 0;
      const previous = plugin.settings.bibleLinkMigration;
      plugin.settings.bibleLinkMigration = { complete, detected: approved?.count ?? result.count };
      try {
        await plugin.saveSettings();
      } catch (error) {
        plugin.settings.bibleLinkMigration = previous;
        throw error;
      }
      if (signal.aborted) return;
      if (this.failed) new Notice(t('migration.retry'));
      else if (complete) new Notice(t('migration.done'));
      else if (fromCommand || approved) new Notice(counts(t, result));
      if (fromCommand && result.count) this.review(result);
    } catch {
      if (!signal.aborted) {
        logger.error('Bible link migration could not finish');
        this.failed = true;
        new Notice(t('migration.retry'));
      }
    } finally {
      this.running = false;
      if (!signal.aborted) this.tab.update();
    }
  }
}
