import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { SiteSetting } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';

/**
 * Site settings are JSON documents keyed by name; the website reads them as they
 * are. The editor validates the JSON before sending so a stray comma cannot
 * break the public pages.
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
      subtitle="The JSON documents the website reads for contact details, hero text and toggles. Changes go live as soon as they are saved.">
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

        <pre
          *ngIf="editingKey() !== setting.key"
          class="mt-3 max-h-40 overflow-auto rounded-xl bg-[var(--surface-muted)] p-3 text-[11px] leading-relaxed text-[var(--ink-muted)]">{{ pretty(setting.value) }}</pre>

        <div *ngIf="editingKey() === setting.key" class="mt-3">
          <label class="block">
            <span class="mb-1.5 block text-xs font-semibold text-[var(--ink)]">Value (JSON)</span>
            <textarea
              class="input-field min-h-[10rem] w-full font-mono text-xs leading-relaxed"
              [value]="draft()"
              (input)="draft.set($any($event.target).value)"
              spellcheck="false"></textarea>
          </label>
          <p *ngIf="draftError()" class="mt-2 text-xs text-rose-700">{{ draftError() }}</p>
          <div class="mt-3 flex items-center gap-2">
            <button class="btn-primary h-9 px-4 text-xs" [disabled]="saving()" (click)="save(setting)">
              {{ saving() ? 'Saving…' : 'Save' }}
            </button>
            <button class="btn-secondary h-9 px-4 text-xs" (click)="cancel()">Cancel</button>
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
  readonly draft = signal('');
  readonly draftError = signal<string | null>(null);
  readonly saving = signal(false);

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

  pretty(value: string): string {
    try {
      return JSON.stringify(JSON.parse(value), null, 2);
    } catch {
      return value;
    }
  }

  startEdit(setting: SiteSetting): void {
    if (this.editingKey() === setting.key) {
      this.cancel();
      return;
    }
    this.editingKey.set(setting.key);
    this.savedKey.set(null);
    this.draftError.set(null);
    this.draft.set(this.pretty(setting.value));
  }

  cancel(): void {
    this.editingKey.set(null);
    this.draftError.set(null);
  }

  save(setting: SiteSetting): void {
    const raw = this.draft();
    try {
      JSON.parse(raw);
    } catch {
      this.draftError.set('That is not valid JSON. Fix it before saving.');
      return;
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
