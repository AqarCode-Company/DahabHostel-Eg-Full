import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { Profile, ProfileWrite } from '../../core/api/models';
import { DataTableComponent, TableColumn } from '../../shared/data-table/data-table.component';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';

/**
 * Role names come from the API's own policy (guest, staff, admin). The API also
 * refuses demoting yourself or the last administrator, so a refusal here is
 * shown with the reason the API gave.
 */
@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, DataTableComponent, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Admin"
      title="Accounts"
      subtitle="Everyone who can sign in. Admin sees this console; staff is kept for front-desk accounts.">
      <div class="relative">
        <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--ink-muted)]"></i>
        <input
          class="input-field h-10 w-full pl-9 sm:w-64"
          type="search"
          placeholder="Search name or email"
          (input)="onSearch($any($event.target).value)" />
      </div>
      <button class="btn-secondary h-10" (click)="fetch()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <p
      *ngIf="notice()"
      class="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3 text-sm"
      [ngClass]="
        noticeIsError()
          ? 'border-rose-200 bg-rose-50/70 text-rose-800'
          : 'border-[var(--brand)]/30 bg-[var(--brand-soft)] text-[var(--brand-dark)]'
      ">
      <i [class]="noticeIsError() ? 'pi pi-exclamation-triangle' : 'pi pi-check-circle'"></i>
      <span class="min-w-0 flex-1">{{ notice() }}</span>
      <button class="btn-secondary h-9" (click)="notice.set(null)">Dismiss</button>
    </p>

    <app-data-table
      [columns]="columns"
      [rows]="rows()"
      [loading]="loading()"
      [error]="error()"
      [page]="page()"
      [totalPages]="totalPages()"
      [total]="total()"
      emptyTitle="No accounts match"
      emptyText="Accounts are created when someone signs up on the website."
      (pageChange)="goToPage($event)"
      (retry)="fetch()">
      <ng-template #rowActions let-row>
        <div class="flex items-center justify-end gap-1">
        <button
          class="btn-secondary h-8 px-2.5 text-xs"
          (click)="startEdit(row['id'])"
          [attr.aria-label]="'Edit ' + row.email">
          <i class="pi pi-pencil text-[11px]"></i>
        </button>
        <select
          class="input-field h-9 w-36 pr-2 text-xs"
          [disabled]="busyId() === row.id"
          (change)="changeRole(row, $any($event.target).value)"
          [attr.aria-label]="'Role for ' + row.email">
          <!-- [selected] on the option, not [value] on the select: the select's value was
               applied before ngFor rendered the options, so every row showed 'guest'. -->
          <option *ngFor="let role of roles" [value]="role" [selected]="role === row['role']">
            {{ role }}
          </option>
        </select>
        </div>
      </ng-template>
    </app-data-table>

    <app-record-form
      *ngIf="editing() as record"
      title="Edit account"
      note="Name, phone and photo are what the website shows for this person. Email and role are managed separately."
      [fields]="profileFields"
      [model]="record"
      [saving]="saving()"
      [error]="formError()"
      submitLabel="Save changes"
      (saved)="saveProfile($event)"
      (closed)="closeEdit()" />
  `,
})
function textOf(value: unknown): string | null {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length > 0 ? text : null;
}

export class UsersComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly roles = ['guest', 'staff', 'admin'];

  readonly columns: TableColumn[] = [
    { key: 'fullName', label: 'Name', width: 'min-w-[12rem]' },
    { key: 'email', label: 'Email', width: 'min-w-[16rem]' },
    { key: 'phone', label: 'Phone', hideOnMobile: true },
    { key: 'createdAt', label: 'Joined', type: 'date', hideOnMobile: true },
  ];

  readonly rows = signal<Record<string, unknown>[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly page = signal(1);
  readonly totalPages = signal(1);
  readonly total = signal(0);
  readonly busyId = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly noticeIsError = signal(false);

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

  goToPage(page: number): void {
    this.page.set(page);
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.profiles(this.page(), 20, this.search()).subscribe({
      next: (result) => {
        this.items.set(result.items);
        this.rows.set(
          result.items.map((profile: Profile) => ({
            ...profile,
            fullName: profile.fullName || 'No name',
            email: profile.email || 'No email',
          })),
        );
        this.total.set(result.total);
        this.totalPages.set(result.totalPages);
        this.loading.set(false);
      },
      error: (error) => {
        this.rows.set([]);
        this.error.set(apiErrorMessage(error, 'Could not load accounts'));
        this.loading.set(false);
      },
    });
  }

  readonly items = signal<Profile[]>([]);
  readonly editing = signal<Record<string, unknown> | null>(null);
  readonly saving = signal(false);
  readonly formError = signal<string | null>(null);

  readonly profileFields: FormField[] = [
    { key: 'fullName', label: 'Full name', type: 'text', required: true },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'avatarUrl', label: 'Photo path', type: 'text', placeholder: '/images/team/name.webp' },
  ];

  startEdit(id: string): void {
    const profile = this.items().find((item) => item.id === id);
    if (!profile) {
      return;
    }
    this.formError.set(null);
    this.editing.set({ ...profile, fullName: profile.fullName ?? '' });
  }

  closeEdit(): void {
    this.editing.set(null);
    this.formError.set(null);
  }

  saveProfile(record: Record<string, unknown>): void {
    const body: ProfileWrite = {
      fullName: String(record['fullName'] ?? '').trim(),
      phone: textOf(record['phone']),
      avatarUrl: textOf(record['avatarUrl']),
    };

    this.saving.set(true);
    this.formError.set(null);
    this.api.updateProfile(record['id'] as string, body).subscribe({
      next: (profile) => {
        this.saving.set(false);
        this.editing.set(null);
        this.noticeIsError.set(false);
        this.notice.set(`Saved ${profile.fullName ?? profile.email ?? 'the account'}.`);
        this.fetch();
      },
      error: (error) => {
        this.saving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the account'));
      },
    });
  }

  changeRole(row: Record<string, unknown>, role: string): void {
    const id = row['id'] as string;
    if (role === row['role']) {
      return;
    }
    this.busyId.set(id);
    this.api.changeRole(id, role).subscribe({
      next: () => {
        this.busyId.set(null);
        this.noticeIsError.set(false);
        this.notice.set(`${row['email']} is now ${role}.`);
        this.fetch();
      },
      error: (error) => {
        this.busyId.set(null);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not change the role'));
        this.fetch();
      },
    });
  }
}
