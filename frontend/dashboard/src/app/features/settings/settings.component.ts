import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { SiteSetting } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';

/** One row of an object setting, ready for an input of the right type. */
interface Field {
  key: string;
  type: 'text' | 'number' | 'boolean';
  value: string | number | boolean;
}

/**
 * Site settings are JSON documents keyed by name; the website reads them as they
 * are. Most of them are a list of lines (airport prices, fee notes, amenities)
 * or a record of contact details, so the editor renders those as real fields and
 * keeps the raw JSON behind a toggle for anything else.
 */
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Admin"
      title="Site settings"
      subtitle="The documents the website reads for contact details, hero text, prices and toggles. Changes go live as soon as they are saved.">
      <button class="btn-secondary h-10" (click)="fetch()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <p
      *ngIf="error()"
      class="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-800">
      <i class="pi pi-exclamation-triangle"></i>
      <span class="min-w-0 flex-1">{{ error() }}</span>
      <button class="btn-secondary h-9" (click)="fetch()">Try again</button>
    </p>

    <div *ngIf="loading()" class="space-y-3">
      <div *ngFor="let placeholder of [1, 2, 3]" class="dashboard-card h-24 animate-pulse"></div>
    </div>

    <div *ngIf="!loading()" class="space-y-3">
      <article *ngFor="let setting of settings()" class="dashboard-card">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="min-w-0">
            <h2 class="truncate text-sm font-semibold text-[var(--ink)]">{{ setting.key }}</h2>
            <p class="text-[11px] text-[var(--ink-muted)]">
              Updated {{ setting.updatedAt | date: 'd MMM y, HH:mm' }}
              <span class="mx-1">·</span>
              {{ summary(setting) }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <span
              *ngIf="savedKey() === setting.key"
              class="text-[11px] font-semibold text-[var(--brand-dark)]">
              Saved
            </span>
            <button class="btn-secondary h-9 px-3 text-xs" (click)="startEdit(setting)">
              {{ editingKey() === setting.key ? 'Close' : 'Edit' }}
            </button>
          </div>
        </div>

        <!-- Read-only view: a real list or a table of fields, never raw JSON. -->
        <div *ngIf="editingKey() !== setting.key" class="mt-3">
          <ul *ngIf="listOf(setting) as items" class="space-y-1.5">
            <li
              *ngFor="let item of items"
              class="flex items-start gap-2 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--ink)]">
              <i class="pi pi-circle-fill mt-1 text-[5px] text-[var(--brand)]"></i>
              <span class="min-w-0 flex-1 break-words">{{ item }}</span>
            </li>
            <li *ngIf="items.length === 0" class="text-xs text-[var(--ink-muted)]">
              This list is empty.
            </li>
          </ul>

          <dl *ngIf="fieldsOf(setting) as fields" class="grid gap-2 sm:grid-cols-2">
            <div
              *ngFor="let field of fields"
              class="min-w-0 rounded-xl bg-[var(--surface-muted)] px-3 py-2">
              <dt class="text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                {{ field.key }}
              </dt>
              <dd class="mt-0.5 break-words text-xs text-[var(--ink)]">{{ field.value }}</dd>
            </div>
          </dl>

          <pre
            *ngIf="!listOf(setting) && !fieldsOf(setting)"
            class="mt-1 max-h-40 overflow-auto rounded-xl bg-[var(--surface-muted)] p-3 text-[11px] leading-relaxed text-[var(--ink-muted)]">{{ pretty(setting.value) }}</pre>
        </div>

        <!-- Editor -->
        <div *ngIf="editingKey() === setting.key" class="mt-3 space-y-3">
          <ng-container *ngIf="!rawMode()">
            <!-- A list of lines -->
            <div *ngIf="stringItems() as items" class="space-y-2">
              <div *ngFor="let item of items; let i = index" class="flex items-center gap-2">
                <input
                  class="input-field h-9 min-w-0 flex-1 text-xs"
                  [value]="item"
                  (input)="setItem(i, $any($event.target).value)"
                  [attr.aria-label]="'Item ' + (i + 1)" />
                <button
                  class="icon-button h-9 w-9 shrink-0"
                  (click)="moveItem(i, -1)"
                  [disabled]="i === 0"
                  aria-label="Move up">
                  <i class="pi pi-arrow-up text-xs"></i>
                </button>
                <button
                  class="icon-button h-9 w-9 shrink-0"
                  (click)="moveItem(i, 1)"
                  [disabled]="i === items.length - 1"
                  aria-label="Move down">
                  <i class="pi pi-arrow-down text-xs"></i>
                </button>
                <button
                  class="icon-button h-9 w-9 shrink-0 text-rose-600"
                  (click)="removeItem(i)"
                  aria-label="Remove item">
                  <i class="pi pi-trash text-xs"></i>
                </button>
              </div>
              <p *ngIf="items.length === 0" class="text-xs text-[var(--ink-muted)]">
                No lines yet. Add the first one below.
              </p>
              <button class="btn-secondary h-9 px-3 text-xs" (click)="addItem()">
                <i class="pi pi-plus mr-1.5 text-[10px]"></i>
                Add line
              </button>
            </div>

            <!-- A record of named fields -->
            <div *ngIf="objectFields() as fields" class="space-y-2">
              <div *ngFor="let field of fields; let i = index" class="flex flex-wrap items-center gap-2">
                <input
                  class="input-field h-9 w-40 shrink-0 text-xs font-semibold"
                  [value]="field.key"
                  (input)="setFieldKey(i, $any($event.target).value)"
                  [attr.aria-label]="'Field name ' + (i + 1)" />
                <select
                  *ngIf="field.type === 'boolean'"
                  class="input-field h-9 w-32 text-xs"
                  (change)="setFieldValue(i, $any($event.target).value === 'true')"
                  [attr.aria-label]="field.key">
                  <option value="true" [selected]="field.value === true">true</option>
                  <option value="false" [selected]="field.value === false">false</option>
                </select>
                <input
                  *ngIf="field.type !== 'boolean'"
                  class="input-field h-9 min-w-0 flex-1 text-xs"
                  [type]="field.type === 'number' ? 'number' : 'text'"
                  [value]="field.value"
                  (input)="setFieldValue(i, $any($event.target).value)"
                  [attr.aria-label]="field.key" />
                <button
                  class="icon-button h-9 w-9 shrink-0 text-rose-600"
                  (click)="removeField(i)"
                  aria-label="Remove field">
                  <i class="pi pi-trash text-xs"></i>
                </button>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <input
                  class="input-field h-9 w-40 text-xs"
                  [value]="newFieldKey()"
                  (input)="newFieldKey.set($any($event.target).value)"
                  placeholder="new_field"
                  aria-label="New field name" />
                <button class="btn-secondary h-9 px-3 text-xs" (click)="addField()">
                  <i class="pi pi-plus mr-1.5 text-[10px]"></i>
                  Add field
                </button>
              </div>
            </div>
          </ng-container>

          <textarea
            *ngIf="rawMode()"
            class="input-field min-h-[10rem] w-full font-mono text-xs leading-relaxed"
            [value]="draft()"
            (input)="draft.set($any($event.target).value)"
            spellcheck="false"
            aria-label="Raw JSON"></textarea>

          <p *ngIf="draftError()" class="text-xs text-rose-700">{{ draftError() }}</p>

          <div class="flex flex-wrap items-center gap-2">
            <button class="btn-primary h-9 px-4 text-xs" [disabled]="saving()" (click)="save(setting)">
              {{ saving() ? 'Saving…' : 'Save' }}
            </button>
            <button class="btn-secondary h-9 px-4 text-xs" (click)="cancel()">Cancel</button>
            <button class="btn-secondary h-9 px-4 text-xs" (click)="toggleRaw()">
              {{ rawMode() ? 'Back to fields' : 'Edit raw JSON' }}
            </button>
          </div>
        </div>
      </article>

      <p *ngIf="settings().length === 0" class="dashboard-card text-center text-sm text-[var(--ink-muted)]">
        No settings are stored yet.
      </p>
    </div>
  `,
})
export class SettingsComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly settings = signal<SiteSetting[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly editingKey = signal<string | null>(null);
  readonly savedKey = signal<string | null>(null);
  readonly saving = signal(false);
  readonly draftError = signal<string | null>(null);

  /** The parsed document being edited, kept in its own shape (array or object). */
  readonly model = signal<unknown>(null);
  readonly rawMode = signal(false);
  readonly draft = signal('');
  readonly newFieldKey = signal('');

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.settings().subscribe({
      next: (settings) => {
        this.settings.set(settings);
        this.loading.set(false);
      },
      error: (error) => {
        this.settings.set([]);
        this.error.set(apiErrorMessage(error, 'Could not load settings'));
        this.loading.set(false);
      },
    });
  }

  // ---- read-only rendering -------------------------------------------------

  pretty(value: string): string {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }

  private parse(value: string): unknown {
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  /** The setting as a list of lines, when it is an array of strings. */
  listOf(setting: SiteSetting): string[] | null {
    const value = this.parse(setting.value);
    return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : null;
  }

  /** The setting as named fields, when it is a record of plain values. */
  fieldsOf(setting: SiteSetting): Field[] | null {
    const value = this.parse(setting.value);
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return null;
    }
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.some(([, item]) => item !== null && typeof item === 'object')) {
      return null;
    }
    return entries.map(([key, item]) => ({
      key,
      type: typeof item === 'number' ? 'number' : typeof item === 'boolean' ? 'boolean' : 'text',
      value: item as string | number | boolean,
    }));
  }

  summary(setting: SiteSetting): string {
    const value = this.parse(setting.value);
    if (Array.isArray(value)) {
      return `${value.length} ${value.length === 1 ? 'line' : 'lines'}`;
    }
    if (value && typeof value === 'object') {
      return `${Object.keys(value as object).length} fields`;
    }
    return 'single value';
  }

  // ---- editing -------------------------------------------------------------

  startEdit(setting: SiteSetting): void {
    if (this.editingKey() === setting.key) {
      this.cancel();
      return;
    }
    this.editingKey.set(setting.key);
    this.savedKey.set(null);
    this.draftError.set(null);
    this.rawMode.set(false);
    this.newFieldKey.set('');
    this.draft.set(this.pretty(setting.value));
    const parsed = this.parse(setting.value);
    // Lists and records get the field editor; anything else stays raw JSON.
    this.model.set(
      Array.isArray(parsed) || (parsed && typeof parsed === 'object') ? parsed : null,
    );
    this.rawMode.set(this.model() === null);
  }

  cancel(): void {
    this.editingKey.set(null);
    this.draftError.set(null);
    this.rawMode.set(false);
  }

  toggleRaw(): void {
    if (this.rawMode()) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(this.draft());
      } catch {
        this.draftError.set('That is not valid JSON. Fix it before switching back.');
        return;
      }
      if (!parsed || typeof parsed !== 'object') {
        this.draftError.set('This setting is a single value, so it stays in raw JSON.');
        return;
      }
      this.model.set(parsed);
      this.rawMode.set(false);
      this.draftError.set(null);
      return;
    }
    this.draft.set(JSON.stringify(this.model(), null, 2));
    this.rawMode.set(true);
    this.draftError.set(null);
  }

  /** The array being edited, or null when the document is a record. */
  stringItems(): string[] | null {
    const model = this.model();
    if (!Array.isArray(model)) {
      return null;
    }
    return model.map((item) => (typeof item === 'string' ? item : JSON.stringify(item)));
  }

  /** The record being edited, or null when the document is a list. */
  objectFields(): Field[] | null {
    const model = this.model();
    if (!model || typeof model !== 'object' || Array.isArray(model)) {
      return null;
    }
    return Object.entries(model as Record<string, unknown>).map(([key, item]) => ({
      key,
      type: typeof item === 'number' ? 'number' : typeof item === 'boolean' ? 'boolean' : 'text',
      value: item as string | number | boolean,
    }));
  }

  setItem(index: number, value: string): void {
    const items = [...(this.stringItems() ?? [])];
    items[index] = value;
    this.model.set(items);
  }

  addItem(): void {
    this.model.set([...(this.stringItems() ?? []), '']);
  }

  removeItem(index: number): void {
    this.model.set((this.stringItems() ?? []).filter((_, i) => i !== index));
  }

  moveItem(index: number, delta: number): void {
    const items = [...(this.stringItems() ?? [])];
    const target = index + delta;
    if (target < 0 || target >= items.length) {
      return;
    }
    const moved = items[index];
    const displaced = items[target];
    if (moved === undefined || displaced === undefined) {
      return;
    }
    items[index] = displaced;
    items[target] = moved;
    this.model.set(items);
  }

  setFieldKey(index: number, key: string): void {
    const fields = this.objectFields() ?? [];
    if (!key.trim()) {
      return;
    }
    const next: Record<string, unknown> = {};
    fields.forEach((field, i) => {
      next[i === index ? key : field.key] = field.value;
    });
    this.model.set(next);
  }

  setFieldValue(index: number, value: string | number | boolean): void {
    const fields = this.objectFields() ?? [];
    const next: Record<string, unknown> = {};
    fields.forEach((field, i) => {
      if (i !== index) {
        next[field.key] = field.value;
        return;
      }
      next[field.key] =
        field.type === 'number' ? Number(value) : field.type === 'boolean' ? value : value;
    });
    this.model.set(next);
  }

  removeField(index: number): void {
    const next: Record<string, unknown> = {};
    (this.objectFields() ?? []).forEach((field, i) => {
      if (i !== index) {
        next[field.key] = field.value;
      }
    });
    this.model.set(next);
  }

  addField(): void {
    const key = this.newFieldKey().trim();
    if (!key) {
      this.draftError.set('Give the new field a name first.');
      return;
    }
    const next: Record<string, unknown> = {};
    (this.objectFields() ?? []).forEach((field) => {
      next[field.key] = field.value;
    });
    if (key in next) {
      this.draftError.set(`"${key}" is already in this setting.`);
      return;
    }
    next[key] = '';
    this.model.set(next);
    this.newFieldKey.set('');
    this.draftError.set(null);
  }

  save(setting: SiteSetting): void {
    let raw: string;
    if (this.rawMode()) {
      raw = this.draft();
      try {
        JSON.parse(raw);
      } catch {
        this.draftError.set('That is not valid JSON. Fix it before saving.');
        return;
      }
    } else {
      const fields = this.objectFields();
      if (fields?.some((field) => !field.key.trim())) {
        this.draftError.set('Every field needs a name.');
        return;
      }
      raw = JSON.stringify(this.model());
    }

    this.draftError.set(null);
    this.saving.set(true);
    this.api.putSetting(setting.key, raw).subscribe({
      next: () => {
        this.saving.set(false);
        this.editingKey.set(null);
        this.savedKey.set(setting.key);
        this.fetch();
      },
      error: (error) => {
        this.saving.set(false);
        this.draftError.set(apiErrorMessage(error, 'Could not save the setting'));
      },
    });
  }
}
