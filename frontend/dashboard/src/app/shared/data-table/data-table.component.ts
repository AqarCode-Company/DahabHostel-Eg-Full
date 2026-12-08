import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  EventEmitter,
  Input,
  Output,
  TemplateRef,
} from '@angular/core';

export interface TableColumn {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  /** Tailwind width utility, e.g. 'w-40' or 'min-w-[16rem]'. */
  width?: string;
  /** How the cell is rendered: plain text, a date, a yes/no badge or wrapped prose. */
  type?: 'text' | 'date' | 'badge' | 'wrap' | 'number';
  hideOnMobile?: boolean;
}

export interface TableCell {
  text: string;
  tone?: 'positive' | 'neutral' | 'warning' | 'danger';
}

/**
 * The one table used by every list screen: loading skeleton, error with retry,
 * empty state and paging in a single place so the screens stay about their data.
 */
@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dashboard-card relative overflow-hidden p-0">
      <div class="relative overflow-x-auto">
        <table class="data-table w-full min-w-[52rem] border-collapse text-sm">
          <thead>
            <tr>
              <th
                *ngFor="let column of columns"
                [class]="columnClass(column)"
                scope="col">
                {{ column.label }}
              </th>
              <th *ngIf="rowActions" class="w-40 text-right" scope="col">
                <span class="sr-only">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody *ngIf="!loading && !error">
            <tr *ngFor="let row of rows" class="border-t border-[var(--line)] align-top">
              <td *ngFor="let column of columns" [class]="cellClass(column)">
                <ng-container [ngSwitch]="column.type">
                  <span
                    *ngSwitchCase="'badge'"
                    class="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    [ngClass]="badgeClass(cell(row, column).tone)">
                    {{ cell(row, column).text }}
                  </span>
                  <p
                    *ngSwitchCase="'wrap'"
                    class="line-clamp-3 max-w-[26rem] whitespace-pre-line break-words">
                    {{ cell(row, column).text }}
                  </p>
                  <span *ngSwitchDefault class="whitespace-nowrap">{{ cell(row, column).text }}</span>
                </ng-container>
              </td>
              <td *ngIf="rowActions" class="whitespace-nowrap py-3 pl-3 pr-4 text-right">
                <ng-container
                  [ngTemplateOutlet]="rowActions"
                  [ngTemplateOutletContext]="{ $implicit: row }" />
              </td>
            </tr>

            <tr *ngIf="rows.length === 0">
              <td [attr.colspan]="columns.length + (rowActions ? 1 : 0)" class="px-4 py-14 text-center">
                <div class="mx-auto flex max-w-sm flex-col items-center gap-2 text-[var(--ink-muted)]">
                  <i class="pi pi-inbox text-2xl"></i>
                  <p class="text-sm font-medium text-[var(--ink)]">{{ emptyTitle }}</p>
                  <p class="text-xs">{{ emptyText }}</p>
                </div>
              </td>
            </tr>
          </tbody>

          <tbody *ngIf="loading">
            <tr *ngFor="let placeholder of skeletonPlaceholders" class="border-t border-[var(--line)]">
              <td *ngFor="let column of columns" class="px-4 py-4">
                <span class="block h-3 animate-pulse rounded bg-[var(--surface-muted)]"></span>
              </td>
              <td *ngIf="rowActions" class="px-4 py-4">
                <span class="block h-3 w-16 animate-pulse rounded bg-[var(--surface-muted)]"></span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div
        *ngIf="error"
        class="flex flex-wrap items-center gap-3 border-t border-[var(--line)] bg-rose-50/60 px-4 py-4 text-sm text-rose-800">
        <i class="pi pi-exclamation-triangle"></i>
        <p class="min-w-0 flex-1">{{ error }}</p>
        <button class="btn-secondary h-9 shrink-0" (click)="retry.emit()">Try again</button>
      </div>

      <div
        *ngIf="!error && (total > 0 || page > 1)"
        class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] px-4 py-3 text-xs text-[var(--ink-muted)]">
        <p>
          Page {{ page }} of {{ totalPages || 1 }}
          <span class="mx-1">·</span>
          {{ total }} {{ total === 1 ? 'record' : 'records' }}
        </p>
        <div class="flex items-center gap-2">
          <button
            class="btn-secondary h-9 px-3"
            [disabled]="page <= 1 || loading"
            (click)="pageChange.emit(page - 1)">
            Previous
          </button>
          <button
            class="btn-secondary h-9 px-3"
            [disabled]="page >= (totalPages || 1) || loading"
            (click)="pageChange.emit(page + 1)">
            Next
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 0;
      }
    `,
  ],
})
export class DataTableComponent<T = Record<string, unknown>> {
  @Input() columns: TableColumn[] = [];
  @Input() rows: T[] = [];
  @Input() loading = false;
  @Input() error: string | null = null;
  @Input() page = 1;
  @Input() totalPages = 1;
  @Input() total = 0;
  @Input() emptyTitle = 'Nothing here yet';
  @Input() emptyText = 'Records will appear as they arrive.';
  @Input() skeletonRows = 5;

  @Output() pageChange = new EventEmitter<number>();
  @Output() retry = new EventEmitter<void>();

  /** Row count for the loading skeleton, as an iterable for *ngFor. */
  get skeletonPlaceholders(): number[] {
    return Array.from({ length: this.skeletonRows }, (_, index) => index);
  }

  @ContentChild('rowActions', { static: false })
  // The row is handed to the caller's template, which knows its own shape.
  rowActions?: TemplateRef<{ $implicit: any }>;

  columnClass(column: TableColumn): string {
    const align =
      column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left';
    return ['px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]', align, column.width ?? '', column.hideOnMobile ? 'hidden md:table-cell' : ''].join(' ');
  }

  cellClass(column: TableColumn): string {
    const align =
      column.align === 'right' ? 'text-right' : column.align === 'center' ? 'text-center' : 'text-left';
    return ['px-4 py-3 text-[var(--ink)]', align, column.hideOnMobile ? 'hidden md:table-cell' : ''].join(' ');
  }

  /** A row can expose raw values, or `{text, tone}` when the column is a badge. */
  cell(row: T, column: TableColumn): TableCell {
    const raw = (row as Record<string, unknown>)[column.key];
    if (raw && typeof raw === 'object' && 'text' in (raw as Record<string, unknown>)) {
      return raw as TableCell;
    }
    if (raw === null || raw === undefined || raw === '') {
      return { text: '—' };
    }
    if (column.type === 'date') {
      return { text: formatDate(raw as string) };
    }
    return { text: String(raw) };
  }

  badgeClass(tone: TableCell['tone']): string {
    switch (tone) {
      case 'positive':
        return 'bg-[var(--brand-soft)] text-[var(--brand-dark)]';
      case 'warning':
        return 'bg-amber-100 text-amber-800';
      case 'danger':
        return 'bg-rose-100 text-rose-700';
      default:
        return 'bg-[var(--surface-muted)] text-[var(--ink-muted)]';
    }
  }
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}
