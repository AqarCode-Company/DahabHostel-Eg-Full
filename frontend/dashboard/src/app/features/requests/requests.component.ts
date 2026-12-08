import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { RequestKind, RequestRow, RequestWrite } from '../../core/api/models';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';

interface KindConfig {
  title: string;
  eyebrow: string;
  subtitle: string;
  columns: TableColumn[];
}

const KINDS: Record<RequestKind, KindConfig> = {
  bookings: {
    title: 'Booking requests',
    eyebrow: 'Requests',
    subtitle: 'Room enquiries submitted on the website. Each one needs a reply from reception.',
    columns: [
      { key: 'name', label: 'Guest', width: 'min-w-[12rem]' },
      { key: 'email', label: 'Email', width: 'min-w-[14rem]', hideOnMobile: true },
      { key: 'room', label: 'Room', width: 'min-w-[9rem]' },
      { key: 'checkIn', label: 'Check in', type: 'date' },
      { key: 'checkOut', label: 'Check out', type: 'date', hideOnMobile: true },
      { key: 'guests', label: 'Guests', type: 'number', align: 'right', hideOnMobile: true },
      { key: 'message', label: 'Message', type: 'wrap', width: 'min-w-[18rem]', hideOnMobile: true },
      { key: 'createdAt', label: 'Received', type: 'date' },
    ],
  },
  'tour-requests': {
    title: 'Tour requests',
    eyebrow: 'Requests',
    subtitle: 'Excursion enquiries with the dates and destinations the guest asked for.',
    columns: [
      { key: 'name', label: 'Guest', width: 'min-w-[12rem]' },
      { key: 'email', label: 'Email', width: 'min-w-[14rem]', hideOnMobile: true },
      { key: 'period', label: 'Period', width: 'min-w-[10rem]' },
      { key: 'destinations', label: 'Destinations', type: 'wrap', width: 'min-w-[14rem]', hideOnMobile: true },
      { key: 'message', label: 'Message', type: 'wrap', width: 'min-w-[18rem]', hideOnMobile: true },
      { key: 'createdAt', label: 'Received', type: 'date' },
    ],
  },
  pickups: {
    title: 'Airport pickups',
    eyebrow: 'Requests',
    subtitle: 'Arrival transfers: flight, time and party size, ready to hand to the driver.',
    columns: [
      { key: 'name', label: 'Guest', width: 'min-w-[12rem]' },
      { key: 'phone', label: 'Phone', width: 'min-w-[9rem]' },
      { key: 'airport', label: 'Airport', width: 'min-w-[9rem]' },
      { key: 'arrivalDate', label: 'Arrival', type: 'date' },
      { key: 'arrivalTime', label: 'Time', hideOnMobile: true },
      { key: 'flightNo', label: 'Flight', hideOnMobile: true },
      { key: 'persons', label: 'People', type: 'number', align: 'right', hideOnMobile: true },
      { key: 'createdAt', label: 'Received', type: 'date' },
    ],
  },
  contacts: {
    title: 'Messages',
    eyebrow: 'Requests',
    subtitle: 'Contact form submissions from the public site.',
    columns: [
      { key: 'name', label: 'From', width: 'min-w-[12rem]' },
      { key: 'email', label: 'Email', width: 'min-w-[14rem]' },
      { key: 'subject', label: 'Subject', width: 'min-w-[12rem]', hideOnMobile: true },
      { key: 'message', label: 'Message', type: 'wrap', width: 'min-w-[20rem]' },
      { key: 'createdAt', label: 'Received', type: 'date' },
    ],
  },
};

@Component({
  selector: 'app-requests',
  standalone: true,
  imports: [CommonModule, RouterLink, DataTableComponent, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header [eyebrow]="config().eyebrow" [title]="config().title" [subtitle]="config().subtitle">
      <div class="relative">
        <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--ink-muted)]"></i>
        <input
          class="input-field h-10 w-full pl-9 sm:w-64"
          type="search"
          placeholder="Search requests"
          [value]="search()"
          (input)="onSearch($any($event.target).value)" />
      </div>
      <button class="btn-secondary h-10" (click)="reload()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <div class="mb-4 flex flex-wrap gap-2">
      <a
        *ngFor="let tab of tabs"
        [routerLink]="['/requests', tab.kind]"
        class="rounded-full border px-3 py-1.5 text-xs font-semibold transition"
        [ngClass]="
          tab.kind === kind()
            ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)]'
            : 'border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
        ">
        {{ tab.label }}
      </a>
    </div>

    <!-- Phones get a card per request instead of a scrolling table. -->
    <div class="space-y-3 md:hidden">
      <article
        *ngFor="let row of rows()"
        class="dashboard-card flex flex-col gap-2 p-4">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-[var(--ink)]">{{ row.name }}</p>
            <p class="truncate text-xs text-[var(--ink-muted)]">{{ row.email }}</p>
          </div>
          <span class="shrink-0 text-[11px] text-[var(--ink-muted)]">{{ row.createdAt | date: 'd MMM' }}</span>
        </div>

        <dl class="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
          <div *ngFor="let field of mobileFields(row)" class="min-w-0">
            <dt class="text-[10px] uppercase tracking-wide text-[var(--ink-muted)]">{{ field.label }}</dt>
            <dd class="truncate text-[var(--ink)]">{{ field.value }}</dd>
          </div>
        </dl>

        <p *ngIf="row.message" class="text-xs leading-relaxed text-[var(--ink-muted)]">
          {{ row.message }}
        </p>

        <div class="mt-1 flex items-center gap-2">
          <a class="btn-secondary h-9 flex-1 px-3 text-xs" [href]="'mailto:' + row.email">
            <i class="pi pi-envelope text-[11px]"></i> Reply
          </a>
          <button class="btn-secondary h-9 px-3 text-xs" (click)="startEdit(row)" aria-label="Edit request">
            <i class="pi pi-pencil text-[11px]"></i>
          </button>
          <button
            *ngIf="pendingDelete() !== row.id"
            class="btn-secondary h-9 px-3 text-xs text-rose-600"
            (click)="pendingDelete.set(row.id)">
            <i class="pi pi-trash text-[11px]"></i>
          </button>
          <ng-container *ngIf="pendingDelete() === row.id">
            <button class="btn-secondary h-9 px-3 text-xs text-rose-600" (click)="remove(row.id)">Delete</button>
            <button class="btn-secondary h-9 px-3 text-xs" (click)="pendingDelete.set(null)">Cancel</button>
          </ng-container>
        </div>
      </article>

      <p *ngIf="!loading && rows().length === 0" class="dashboard-card text-center text-sm text-[var(--ink-muted)]">
        No requests yet. New submissions from the website land here within a minute.
      </p>
      <p *ngIf="error()" class="dashboard-card border-rose-200 bg-rose-50/70 text-sm text-rose-800">
        {{ error() }}
        <button class="btn-secondary mt-3 h-9" (click)="reload()">Try again</button>
      </p>
    </div>

    <div class="hidden md:block">
    <app-data-table
      [columns]="config().columns"
      [rows]="rows()"
      [loading]="loading()"
      [error]="error()"
      [page]="page()"
      [totalPages]="totalPages()"
      [total]="total()"
      emptyTitle="No requests yet"
      emptyText="New submissions from the website land here within a minute."
      (pageChange)="goToPage($event)"
      (retry)="reload()">
      <ng-template #rowActions let-row>
        <div class="flex items-center justify-end gap-1">
          <ng-container *ngIf="pendingDelete() !== row.id; else confirmBlock">
            <a
              class="btn-secondary h-8 px-2.5 text-xs"
              [href]="'mailto:' + row.email"
              [attr.aria-label]="'Email ' + row.name">
              <i class="pi pi-envelope text-[11px]"></i>
            </a>
            <button
              class="btn-secondary h-8 px-2.5 text-xs"
              (click)="startEdit(row)"
              [attr.aria-label]="'Edit request from ' + row.name">
              <i class="pi pi-pencil text-[11px]"></i>
            </button>
            <button
              class="btn-secondary h-8 px-2.5 text-xs text-rose-600"
              (click)="pendingDelete.set(row.id)"
              [attr.aria-label]="'Delete request from ' + row.name">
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
    </div>

    <app-record-form
      *ngIf="editing() as record"
      [title]="editTitle()"
      note="Fixing a request here only changes this record. The guest is not emailed."
      [fields]="editFields()"
      [model]="record"
      [saving]="saving()"
      [error]="formError()"
      submitLabel="Save changes"
      (saved)="saveEdit($event)"
      (closed)="closeEdit()" />
  `,
})
export class RequestsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);

  readonly tabs: { kind: RequestKind; label: string }[] = [
    { kind: 'bookings', label: 'Bookings' },
    { kind: 'tour-requests', label: 'Tour requests' },
    { kind: 'pickups', label: 'Airport pickups' },
    { kind: 'contacts', label: 'Messages' },
  ];

  readonly kind = signal<RequestKind>('bookings');
  readonly config = signal<KindConfig>(KINDS.bookings);
  readonly rows = signal<RequestRow[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly page = signal(1);
  readonly totalPages = signal(1);
  readonly total = signal(0);
  readonly search = signal('');
  readonly pendingDelete = signal<number | null>(null);

  private readonly searchInput = new Subject<string>();

  constructor() {
    this.searchInput.pipe(debounceTime(300), distinctUntilChanged()).subscribe((value) => {
      this.search.set(value);
      this.page.set(1);
      this.fetch();
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const requested = (params.get('kind') ?? 'bookings') as RequestKind;
      const kind: RequestKind = KINDS[requested] ? requested : 'bookings';
      this.kind.set(kind);
      this.config.set(KINDS[kind]);
      this.page.set(1);
      this.pendingDelete.set(null);
      this.fetch();
    });
  }

  /** Two short facts per request, chosen for the request kind. */
  mobileFields(row: RequestRow): { label: string; value: string }[] {
    const value = (input: string | number | null | undefined) =>
      input === null || input === undefined || input === '' ? '—' : String(input);
    switch (this.kind()) {
      case 'bookings':
        return [
          { label: 'Room', value: value(row.room) },
          { label: 'Guests', value: value(row.guests) },
          { label: 'Check in', value: formatDay(row.checkIn) },
          { label: 'Check out', value: formatDay(row.checkOut) },
        ];
      case 'tour-requests':
        return [
          { label: 'Period', value: value(row.period) },
          { label: 'Guests', value: value(row.guests) },
          { label: 'Destinations', value: value(row.destinations) },
        ];
      case 'pickups':
        return [
          { label: 'Airport', value: value(row.airport) },
          { label: 'Flight', value: value(row.flightNo) },
          { label: 'Arrival', value: formatDay(row.arrivalDate) },
          { label: 'Time', value: value(row.arrivalTime) },
          { label: 'People', value: value(row.persons) },
          { label: 'Phone', value: value(row.phone) },
        ];
      default:
        return [{ label: 'Subject', value: value(row.subject) }];
    }
  }

  onSearch(value: string): void {
    this.searchInput.next(value);
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.fetch();
  }

  reload(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.requests(this.kind(), this.page(), 20, this.search()).subscribe({
      next: (result) => {
        this.rows.set(result.items);
        this.total.set(result.total);
        this.totalPages.set(result.totalPages);
        this.loading.set(false);
      },
      error: (error) => {
        this.rows.set([]);
        this.error.set(describeError(error, 'requests'));
        this.loading.set(false);
      },
    });
  }

  readonly editing = signal<Record<string, unknown> | null>(null);
  readonly editFields = signal<FormField[]>([]);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editTitle = computed(() => `Edit ${this.config().title.replace(/s$/, '').toLowerCase()}`);

  /** The fields one request kind actually has, so the form never offers a blank column. */
  private fieldsFor(kind: RequestKind): FormField[] {
    const person: FormField[] = [
      { key: 'name', label: 'Guest name', type: 'text', required: true },
      { key: 'email', label: 'Email', type: 'text', required: true },
    ];

    switch (kind) {
      case 'bookings':
        return [
          ...person,
          { key: 'room', label: 'Room', type: 'text' },
          { key: 'guests', label: 'Guests', type: 'number' },
          { key: 'checkIn', label: 'Check in', type: 'date' },
          { key: 'checkOut', label: 'Check out', type: 'date' },
          { key: 'message', label: 'Message', type: 'textarea' },
        ];
      case 'tour-requests':
        return [
          ...person,
          { key: 'period', label: 'Period', type: 'text' },
          { key: 'guests', label: 'Guests', type: 'number' },
          { key: 'destinations', label: 'Destinations', type: 'text' },
          { key: 'message', label: 'Message', type: 'textarea' },
        ];
      case 'pickups':
        return [
          ...person,
          { key: 'phone', label: 'Phone', type: 'text' },
          { key: 'airport', label: 'Airport', type: 'text' },
          { key: 'arrivalDate', label: 'Arrival date', type: 'text', placeholder: '2026-01-20' },
          { key: 'arrivalTime', label: 'Arrival time', type: 'text', placeholder: '14:30' },
          { key: 'flightNo', label: 'Flight number', type: 'text' },
          { key: 'persons', label: 'People', type: 'number' },
        ];
      default:
        return [
          ...person,
          { key: 'subject', label: 'Subject', type: 'text' },
          { key: 'message', label: 'Message', type: 'textarea', required: true },
        ];
    }
  }

  startEdit(row: RequestRow): void {
    this.editFields.set(this.fieldsFor(this.kind()));
    this.formError.set(null);
    this.editing.set({ ...row });
  }

  closeEdit(): void {
    this.editing.set(null);
    this.formError.set(null);
  }

  saveEdit(record: Record<string, unknown>): void {
    const body: RequestWrite = {
      name: String(record['name'] ?? '').trim(),
      email: String(record['email'] ?? '').trim(),
      room: textOf(record['room']),
      checkIn: textOf(record['checkIn']),
      checkOut: textOf(record['checkOut']),
      guests: numberOf(record['guests']),
      message: textOf(record['message']),
      period: textOf(record['period']),
      destinations: textOf(record['destinations']),
      phone: textOf(record['phone']),
      airport: textOf(record['airport']),
      arrivalDate: textOf(record['arrivalDate']),
      arrivalTime: textOf(record['arrivalTime']),
      flightNo: textOf(record['flightNo']),
      persons: numberOf(record['persons']),
      subject: textOf(record['subject']),
    };

    this.saving.set(true);
    this.formError.set(null);
    this.api.updateRequest(this.kind(), record['id'] as number, body).subscribe({
      next: () => {
        this.saving.set(false);
        this.editing.set(null);
        this.fetch();
      },
      error: (error) => {
        this.saving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the request'));
      },
    });
  }

  remove(id: number): void {
    this.pendingDelete.set(null);
    this.api.deleteRequest(this.kind(), id).subscribe({
      next: () => this.fetch(),
      error: (error) => this.error.set(describeError(error, 'delete the request')),
    });
  }
}

/** Empty form fields arrive as empty strings; the API wants null for "not set". */
function textOf(value: unknown): string | null {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 ? text : null;
}

function numberOf(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function formatDay(input: string | null | undefined): string {
  if (!input) {
    return '—';
  }
  const date = new Date(input);
  return Number.isNaN(date.getTime())
    ? input
    : date.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
}

function describeError(error: { status?: number; statusText?: string }, action: string): string {
  if (error?.status === 0) {
    return 'The API is not answering. Check that the backend is running and apiBaseUrl points at it.';
  }
  if (error?.status === 403) {
    return `This account is not allowed to ${action}. The API needs an admin role.`;
  }
  return `Could not ${action} (HTTP ${error?.status ?? 'unknown'}).`;
}
