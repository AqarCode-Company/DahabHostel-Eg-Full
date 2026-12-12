import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, input, output, signal } from '@angular/core';

export type FormFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'checkbox'
  | 'select'
  | 'lines'
  | 'date';

export interface FormField {
  key: string;
  label: string;
  type: FormFieldType;
  options?: { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
  /** Span both columns. */
  full?: boolean;
  required?: boolean;
}

/**
 * One modal form for every catalog record: the screen declares the fields, the
 * form collects them and hands the whole record back on save. Lists (amenities,
 * highlights, notes) are edited one item per line.
 */
@Component({
  selector: 'app-record-form',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px] sm:p-8"
      (click)="closed.emit()"
      tabindex="0"
      (keydown.escape)="closed.emit()">
      <div
        class="my-auto w-full max-w-3xl rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-2xl"
        (click)="$event.stopPropagation()">
        <div class="flex items-start justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
          <div class="min-w-0">
            <h2 class="truncate text-base font-semibold text-[var(--ink)]">{{ title() }}</h2>
            <p class="mt-0.5 text-[11px] text-[var(--ink-muted)]">
              {{ note() }}
            </p>
          </div>
          <button class="icon-button h-9 w-9" (click)="closed.emit()" aria-label="Close">
            <i class="pi pi-times text-sm"></i>
          </button>
        </div>

        <div class="max-h-[70vh] overflow-y-auto px-5 py-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <ng-container *ngFor="let field of fields()">
              <label
                class="block min-w-0"
                [ngClass]="{ 'sm:col-span-2': field.full || field.type === 'textarea' || field.type === 'lines' }">
                <span class="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]">
                  {{ field.label }}
                  <span *ngIf="field.required" class="text-rose-600">*</span>
                </span>

                <textarea
                  *ngIf="field.type === 'textarea'"
                  class="input-field min-h-[6rem] w-full text-sm"
                  [value]="draft()[field.key] ?? ''"
                  (input)="set(field.key, $any($event.target).value)"
                  [placeholder]="field.placeholder ?? ''"></textarea>

                <textarea
                  *ngIf="field.type === 'lines'"
                  class="input-field min-h-[6rem] w-full font-mono text-xs leading-relaxed"
                  [value]="linesOf(field.key)"
                  (input)="setLines(field.key, $any($event.target).value)"
                  [placeholder]="field.placeholder ?? 'One per line'"></textarea>

                <select
                  *ngIf="field.type === 'select'"
                  class="input-field h-10 w-full text-sm"
                  (change)="set(field.key, $any($event.target).value)">
                  <option
                    *ngFor="let option of field.options"
                    [value]="option.value"
                    [selected]="draft()[field.key] === option.value">
                    {{ option.label }}
                  </option>
                </select>

                <input
                  *ngIf="field.type === 'checkbox'"
                  type="checkbox"
                  class="mt-1 h-5 w-5 rounded border-[var(--line)]"
                  [checked]="draft()[field.key] === true"
                  (change)="set(field.key, $any($event.target).checked)" />

                <input
                  *ngIf="field.type === 'number'"
                  type="number"
                  class="input-field h-10 w-full text-sm"
                  [value]="draft()[field.key] ?? ''"
                  (input)="set(field.key, numberFrom($any($event.target).value))"
                  [placeholder]="field.placeholder ?? ''" />

                <input
                  *ngIf="field.type === 'date'"
                  type="date"
                  class="input-field h-10 w-full text-sm"
                  [value]="draft()[field.key] ?? ''"
                  (input)="set(field.key, $any($event.target).value)" />

                <input
                  *ngIf="field.type === 'text'"
                  type="text"
                  class="input-field h-10 w-full text-sm"
                  [value]="draft()[field.key] ?? ''"
                  (input)="set(field.key, $any($event.target).value)"
                  [placeholder]="field.placeholder ?? ''" />

                <span *ngIf="field.hint" class="mt-1 block text-[11px] text-[var(--ink-muted)]">
                  {{ field.hint }}
                </span>
              </label>
            </ng-container>
          </div>

          <ng-content />
        </div>

        <div class="border-t border-[var(--line)] px-5 py-3">
          <p *ngIf="error()" class="mb-2 text-xs text-rose-700">{{ error() }}</p>
          <div class="flex items-center justify-end gap-2">
            <button class="btn-secondary h-9 px-4 text-xs" (click)="closed.emit()">Cancel</button>
            <button class="btn-primary h-9 px-4 text-xs" [disabled]="saving()" (click)="submit()">
              {{ saving() ? 'Saving…' : submitLabel() }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class RecordFormComponent implements OnInit {
  readonly title = input('Edit record');
  readonly note = input('Everything here is what the website shows.');
  readonly fields = input<FormField[]>([]);
  readonly model = input<Record<string, unknown>>({});
  readonly saving = input(false);
  readonly error = input<string | null>(null);
  readonly submitLabel = input('Save');

  readonly saved = output<Record<string, unknown>>();
  readonly closed = output<void>();

  readonly draft = signal<Record<string, unknown>>({});

  ngOnInit(): void {
    this.draft.set({ ...this.model() });
  }

  set(key: string, value: unknown): void {
    this.draft.update((draft) => ({ ...draft, [key]: value }));
  }

  /** A number field's input: empty clears it, anything else becomes a number. */
  numberFrom(value: unknown): number | null {
    const text = String(value ?? '').trim();
    return text === '' ? null : Number(text);
  }

  /** A list field shown as one item per line. */
  linesOf(key: string): string {
    const value = this.draft()[key];
    return Array.isArray(value) ? (value as string[]).join('\n') : ((value as string) ?? '');
  }

  setLines(key: string, text: string): void {
    this.set(
      key,
      text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
    );
  }

  submit(): void {
    this.saved.emit({ ...this.draft() });
  }
}
