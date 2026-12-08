import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { Review, ReviewWrite } from '../../core/api/models';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, DataTableComponent, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Guest reviews"
      subtitle="Approve a review to publish it on the website. Unapproved reviews stay hidden.">
      <div class="relative">
        <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--ink-muted)]"></i>
        <input
          class="input-field h-10 w-full pl-9 sm:w-64"
          type="search"
          placeholder="Search author or text"
          (input)="onSearch($any($event.target).value)" />
      </div>
      <button class="btn-primary h-10" (click)="startNew()">
        <i class="pi pi-plus mr-2 text-xs"></i>
        Add a review
      </button>
      <button class="btn-secondary h-10" (click)="fetch()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <p
      *ngIf="notice()"
      class="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--brand)]/30 bg-[var(--brand-soft)] px-4 py-3 text-sm text-[var(--brand-dark)]">
      <i class="pi pi-check-circle"></i>
      <span class="min-w-0 flex-1">{{ notice() }}</span>
      <button class="btn-secondary h-9" (click)="notice.set(null)">Dismiss</button>
    </p>

    <div class="mb-4 flex flex-wrap gap-2">
      <button
        *ngFor="let option of statuses"
        class="rounded-full border px-3 py-1.5 text-xs font-semibold transition"
        [ngClass]="
          option.value === status()
            ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)]'
            : 'border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
        "
        (click)="setStatus(option.value)">
        {{ option.label }}
      </button>
    </div>

    <app-data-table
      [columns]="columns"
      [rows]="rows()"
      [loading]="loading()"
      [error]="error()"
      [page]="page()"
      [totalPages]="totalPages()"
      [total]="total()"
      emptyTitle="No reviews in this filter"
      emptyText="Guests can leave a review on the website after a stay."
      (pageChange)="goToPage($event)"
      (retry)="fetch()">
      <ng-template #rowActions let-row>
        <div class="flex items-center justify-end gap-1">
          <button
            class="btn-secondary h-8 px-2.5 text-xs"
            (click)="startEdit(row.id)"
            [attr.aria-label]="'Edit review by ' + row.authorName">
            <i class="pi pi-pencil text-[11px]"></i>
          </button>
          <button
            class="btn-secondary h-8 px-2.5 text-xs"
            [ngClass]="row.isApproved ? 'text-[var(--ink-muted)]' : 'text-[var(--brand-dark)]'"
            (click)="toggleApproval(row)"
            [attr.aria-label]="row.isApproved ? 'Unpublish review' : 'Approve review'">
            <i [class]="row.isApproved ? 'pi pi-eye-slash text-[11px]' : 'pi pi-check text-[11px]'"></i>
          </button>
          <ng-container *ngIf="pendingDelete() !== row.id; else confirmBlock">
            <button
              class="btn-secondary h-8 px-2.5 text-xs text-rose-600"
              (click)="pendingDelete.set(row.id)"
              aria-label="Delete review">
              <i class="pi pi-trash text-[11px]"></i>
            </button>
          </ng-container>
          <ng-template #confirmBlock>
            <button class="btn-secondary h-8 px-2 text-xs text-rose-600" (click)="remove(row.id)">
              Delete
            </button>
            <button class="btn-secondary h-8 px-2 text-xs" (click)="pendingDelete.set(null)">
              Cancel
            </button>
          </ng-template>
        </div>
      </ng-template>
    </app-data-table>

    <app-record-form
      *ngIf="editing() as record"
      [title]="record['id'] ? 'Edit review' : 'Add a review'"
      note="Published reviews appear on the website straight away. Keep the guest's own words."
      [fields]="reviewFields"
      [model]="record"
      [saving]="saving()"
      [error]="formError()"
      [submitLabel]="record['id'] ? 'Save changes' : 'Add review'"
      (saved)="saveReview($event)"
      (closed)="closeEdit()" />
  `,
})
export class ReviewsComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly statuses = [
    { value: 'pending', label: 'Awaiting approval' },
    { value: 'approved', label: 'Published' },
    { value: 'all', label: 'All' },
  ];

  readonly columns: TableColumn[] = [
    { key: 'authorName', label: 'Guest', width: 'min-w-[11rem]' },
    { key: 'rating', label: 'Rating', type: 'badge', align: 'center', width: 'w-24' },
    { key: 'title', label: 'Headline', width: 'min-w-[10rem]', hideOnMobile: true },
    { key: 'body', label: 'Review', type: 'wrap' },
    { key: 'state', label: 'State', type: 'badge', width: 'w-28' },
    { key: 'createdAt', label: 'Left', type: 'date', hideOnMobile: true },
  ];

  readonly rows = signal<Record<string, unknown>[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly status = signal('pending');
  readonly page = signal(1);
  readonly totalPages = signal(1);
  readonly total = signal(0);
  readonly pendingDelete = signal<number | null>(null);
  private readonly search = signal('');
  private readonly searchInput = new Subject<string>();

  constructor() {
    this.searchInput.pipe(debounceTime(300), distinctUntilChanged()).subscribe((value) => {
      this.search.set(value);
      this.page.set(1);
      this.fetch();
    });
  }

  ngOnInit(): void {
    this.fetch();
  }

  onSearch(value: string): void {
    this.searchInput.next(value);
  }

  setStatus(value: string): void {
    this.status.set(value);
    this.page.set(1);
    this.fetch();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.reviews(this.status(), this.page(), 20, this.search()).subscribe({
      next: (result) => {
        this.items.set(result.items);
        this.rows.set(result.items.map((review) => toRow(review)));
        this.total.set(result.total);
        this.totalPages.set(result.totalPages);
        this.loading.set(false);
      },
      error: (error) => {
        this.rows.set([]);
        this.error.set(`Could not load reviews (HTTP ${error?.status ?? 'unknown'}).`);
        this.loading.set(false);
      },
    });
  }

  readonly items = signal<Review[]>([]);
  readonly editing = signal<Record<string, unknown> | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly notice = signal<string | null>(null);

  readonly reviewFields: FormField[] = [
    { key: 'authorName', label: 'Guest name', type: 'text', required: true },
    { key: 'authorEmail', label: 'Email', type: 'text', hint: 'Optional, kept private.' },
    { key: 'rating', label: 'Rating', type: 'number', hint: '1 to 5. Leave empty for no score.' },
    { key: 'title', label: 'Headline', type: 'text', hint: 'Optional one-line summary.' },
    { key: 'body', label: 'Review', type: 'textarea', required: true },
    { key: 'isApproved', label: 'Publish on the website', type: 'checkbox' },
  ];

  startNew(): void {
    this.formError.set(null);
    this.editing.set({ authorName: '', authorEmail: '', rating: 5, title: '', body: '', isApproved: true });
  }

  startEdit(id: number): void {
    const review = this.items().find((item) => item.id === id);
    if (!review) {
      return;
    }
    this.formError.set(null);
    this.editing.set({ ...review });
  }

  closeEdit(): void {
    this.editing.set(null);
    this.formError.set(null);
  }

  saveReview(record: Record<string, unknown>): void {
    const id = record['id'] as number | undefined;
    const body: ReviewWrite = {
      authorName: String(record['authorName'] ?? '').trim(),
      body: String(record['body'] ?? '').trim(),
      authorEmail: textOf(record['authorEmail']),
      rating: numberOf(record['rating']),
      title: textOf(record['title']),
      isApproved: record['isApproved'] === true,
    };

    this.saving.set(true);
    this.formError.set(null);
    const request = id ? this.api.updateReview(id, body) : this.api.createReview(body);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(null);
        this.notice.set(id ? 'Review saved.' : 'Review added. It is listed under the filter you are on.');
        this.fetch();
      },
      error: (error) => {
        this.saving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the review'));
      },
    });
  }

  toggleApproval(row: Record<string, unknown>): void {
    const id = row['id'] as number;
    const approved = row['isApproved'] as boolean;
    this.api.setReviewApproved(id, !approved).subscribe({
      next: () => this.fetch(),
      error: (error) => this.error.set(`Could not update the review (HTTP ${error?.status ?? 'unknown'}).`),
    });
  }

  remove(id: number): void {
    this.pendingDelete.set(null);
    this.api.deleteReview(id).subscribe({
      next: () => this.fetch(),
      error: (error) => this.error.set(`Could not delete the review (HTTP ${error?.status ?? 'unknown'}).`),
    });
  }
}

function textOf(value: unknown): string | null {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 ? text : null;
}

function numberOf(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function toRow(review: Review): Record<string, unknown> {
  return {
    ...review,
    rating: {
      text: review.rating ? `${review.rating} / 5` : 'No score',
      tone: review.rating && review.rating >= 4 ? 'positive' : review.rating ? 'warning' : 'neutral',
    },
    state: {
      text: review.isApproved ? 'Published' : 'Pending',
      tone: review.isApproved ? 'positive' : 'warning',
    },
  };
}
