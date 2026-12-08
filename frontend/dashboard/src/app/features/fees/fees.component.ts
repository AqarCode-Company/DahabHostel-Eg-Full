import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { FeeGroup, FeeGroupWrite, FeeItem, FeeItemWrite } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';

const GROUP_FIELDS: FormField[] = [
  { key: 'groupName', label: 'Group name', type: 'text', required: true, full: true },
  { key: 'tagline', label: 'Tagline', type: 'text', full: true },
  { key: 'note', label: 'Note', type: 'textarea', full: true },
  { key: 'sortOrder', label: 'Sort order', type: 'number' },
];

const ITEM_FIELDS: FormField[] = [
  { key: 'siteName', label: 'Site or service', type: 'text', required: true, full: true },
  { key: 'price', label: 'Price', type: 'text', required: true, placeholder: 'EGP 700' },
  { key: 'sortOrder', label: 'Sort order', type: 'number' },
  { key: 'isAddon', label: 'This is an add-on', type: 'checkbox' },
];

@Component({
  selector: 'app-fees',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Fees and prices"
      subtitle="The price tables the website shows for trips and services.">
      <button class="btn-primary h-10" (click)="startCreateGroup()">
        <i class="pi pi-plus mr-2 text-xs"></i>
        New fee group
      </button>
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

    <div *ngIf="loading()" class="space-y-3">
      <div *ngFor="let placeholder of [1, 2, 3]" class="dashboard-card h-40 animate-pulse"></div>
    </div>

    <div *ngIf="!loading()" class="space-y-4">
      <article *ngFor="let group of groups()" class="dashboard-card">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <h2 class="text-sm font-semibold text-[var(--ink)]">{{ group.groupName }}</h2>
            <p *ngIf="group.tagline" class="text-xs text-[var(--ink-muted)]">{{ group.tagline }}</p>
            <p *ngIf="group.note" class="mt-1 text-[11px] text-[var(--ink-muted)]">{{ group.note }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button class="btn-secondary h-8 px-2.5 text-xs" (click)="startAddItem(group)" aria-label="Add a price line">
              <i class="pi pi-plus mr-1 text-[10px]"></i>
              Line
            </button>
            <button class="btn-secondary h-8 px-2.5 text-xs" (click)="startEditGroup(group)" aria-label="Edit group">
              <i class="pi pi-pencil text-[11px]"></i>
            </button>
            <button
              *ngIf="pendingDelete() !== 'group:' + group.id"
              class="btn-secondary h-8 px-2.5 text-xs text-rose-700"
              (click)="pendingDelete.set('group:' + group.id)"
              aria-label="Delete group">
              <i class="pi pi-trash text-[11px]"></i>
            </button>
            <ng-container *ngIf="pendingDelete() === 'group:' + group.id">
              <button class="btn-primary h-8 px-2.5 text-xs" (click)="removeGroup(group)">Delete</button>
              <button class="btn-secondary h-8 px-2.5 text-xs" (click)="pendingDelete.set(null)">Cancel</button>
            </ng-container>
          </div>
        </div>

        <div class="mt-3 overflow-x-auto">
          <table class="w-full min-w-[34rem] border-collapse text-sm">
            <thead>
              <tr>
                <th class="px-3 py-2 text-left text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">Service</th>
                <th class="px-3 py-2 text-left text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">Price</th>
                <th class="px-3 py-2 text-left text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">Add-on</th>
                <th class="px-3 py-2 text-right text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of group.items" class="border-t border-[var(--line)]">
                <td class="px-3 py-2 text-[var(--ink)]">{{ item.siteName }}</td>
                <td class="px-3 py-2 text-[var(--ink-muted)]">{{ item.price }}</td>
                <td class="px-3 py-2 text-[var(--ink-muted)]">{{ item.isAddon ? 'Yes' : '—' }}</td>
                <td class="px-3 py-2">
                  <div class="flex items-center justify-end gap-1.5">
                    <button class="btn-secondary h-8 px-2.5 text-xs" (click)="startEditItem(group, item)" aria-label="Edit line">
                      <i class="pi pi-pencil text-[11px]"></i>
                    </button>
                    <button
                      *ngIf="pendingDelete() !== 'item:' + item.id"
                      class="btn-secondary h-8 px-2.5 text-xs text-rose-700"
                      (click)="pendingDelete.set('item:' + item.id)"
                      aria-label="Delete line">
                      <i class="pi pi-trash text-[11px]"></i>
                    </button>
                    <ng-container *ngIf="pendingDelete() === 'item:' + item.id">
                      <button class="btn-primary h-8 px-2.5 text-xs" (click)="removeItem(item)">Delete</button>
                      <button class="btn-secondary h-8 px-2.5 text-xs" (click)="pendingDelete.set(null)">Cancel</button>
                    </ng-container>
                  </div>
                </td>
              </tr>
              <tr *ngIf="group.items.length === 0" class="border-t border-[var(--line)]">
                <td colspan="4" class="px-3 py-4 text-center text-xs text-[var(--ink-muted)]">
                  No lines in this group yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <p *ngIf="groups().length === 0" class="dashboard-card text-center text-sm text-[var(--ink-muted)]">
        No fee groups yet. Add the first one.
      </p>
    </div>

    <app-record-form
      *ngIf="formKind() === 'group'"
      [title]="editingId() === null ? 'New fee group' : 'Edit fee group'"
      [fields]="groupFields"
      [model]="formModel()"
      [saving]="formSaving()"
      [error]="formError()"
      [submitLabel]="editingId() === null ? 'Create group' : 'Save group'"
      (saved)="saveGroup($event)"
      (closed)="closeForm()" />

    <app-record-form
      *ngIf="formKind() === 'item'"
      [title]="editingId() === null ? 'New price line' : 'Edit price line'"
      [fields]="itemFields"
      [model]="formModel()"
      [saving]="formSaving()"
      [error]="formError()"
      [submitLabel]="editingId() === null ? 'Add line' : 'Save line'"
      (saved)="saveItem($event)"
      (closed)="closeForm()" />
  `,
})
export class FeesComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly groupFields = GROUP_FIELDS;
  readonly itemFields = ITEM_FIELDS;

  readonly groups = signal<FeeGroup[]>([]);
  readonly loading = signal(true);
  readonly notice = signal<string | null>(null);
  readonly noticeIsError = signal(false);
  readonly pendingDelete = signal<string | null>(null);

  readonly formKind = signal<'group' | 'item' | null>(null);
  readonly formModel = signal<Record<string, unknown>>({});
  readonly formSaving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);
  private activeGroupId: number | null = null;

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.api.fees().subscribe({
      next: (groups) => {
        this.groups.set(groups);
        this.loading.set(false);
      },
      error: (error) => {
        this.groups.set([]);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not load the fee tables'));
        this.loading.set(false);
      },
    });
  }

  closeForm(): void {
    this.formKind.set(null);
    this.formSaving.set(false);
    this.editingId.set(null);
    this.activeGroupId = null;
  }

  // ---- groups --------------------------------------------------------------

  startCreateGroup(): void {
    this.formKind.set('group');
    this.editingId.set(null);
    this.formModel.set({ groupName: '', tagline: '', note: '', sortOrder: this.groups().length });
    this.formError.set(null);
  }

  startEditGroup(group: FeeGroup): void {
    this.formKind.set('group');
    this.editingId.set(group.id);
    this.formModel.set({
      groupName: group.groupName,
      tagline: group.tagline ?? '',
      note: group.note ?? '',
      sortOrder: group.sortOrder ?? 0,
    });
    this.formError.set(null);
  }

  saveGroup(model: Record<string, unknown>): void {
    const body: FeeGroupWrite = {
      groupName: String(model['groupName'] ?? ''),
      tagline: String(model['tagline'] ?? ''),
      note: String(model['note'] ?? ''),
      sortOrder: Number(model['sortOrder'] ?? 0),
    };

    const id = this.editingId();
    this.formSaving.set(true);
    this.formError.set(null);
    const request = id === null ? this.api.createFeeGroup(body) : this.api.updateFeeGroup(id, body);
    request.subscribe({
      next: () => {
        this.formSaving.set(false);
        this.closeForm();
        this.noticeIsError.set(false);
        this.notice.set(id === null ? `Group "${body.groupName}" created.` : `Group "${body.groupName}" saved.`);
        this.fetch();
      },
      error: (error) => {
        this.formSaving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the fee group'));
      },
    });
  }

  removeGroup(group: FeeGroup): void {
    this.api.deleteFeeGroup(group.id).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.noticeIsError.set(false);
        this.notice.set(`Group "${group.groupName}" deleted with its lines.`);
        this.fetch();
      },
      error: (error) => {
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not delete the fee group'));
      },
    });
  }

  // ---- lines ---------------------------------------------------------------

  startAddItem(group: FeeGroup): void {
    this.formKind.set('item');
    this.editingId.set(null);
    this.activeGroupId = group.id;
    this.formModel.set({ siteName: '', price: '', sortOrder: group.items.length, isAddon: false });
    this.formError.set(null);
  }

  startEditItem(group: FeeGroup, item: FeeItem): void {
    this.formKind.set('item');
    this.editingId.set(item.id);
    this.activeGroupId = group.id;
    this.formModel.set({
      siteName: item.siteName,
      price: item.price,
      sortOrder: item.sortOrder ?? 0,
      isAddon: item.isAddon === true,
    });
    this.formError.set(null);
  }

  saveItem(model: Record<string, unknown>): void {
    const body: FeeItemWrite = {
      groupId: this.activeGroupId ?? 0,
      siteName: String(model['siteName'] ?? ''),
      price: String(model['price'] ?? ''),
      isAddon: model['isAddon'] === true,
      sortOrder: Number(model['sortOrder'] ?? 0),
    };

    const id = this.editingId();
    this.formSaving.set(true);
    this.formError.set(null);
    const request = id === null ? this.api.createFeeItem(body) : this.api.updateFeeItem(id, body);
    request.subscribe({
      next: () => {
        this.formSaving.set(false);
        this.closeForm();
        this.noticeIsError.set(false);
        this.notice.set(id === null ? `Line "${body.siteName}" added.` : `Line "${body.siteName}" saved.`);
        this.fetch();
      },
      error: (error) => {
        this.formSaving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the line'));
      },
    });
  }

  removeItem(item: FeeItem): void {
    this.api.deleteFeeItem(item.id).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.noticeIsError.set(false);
        this.notice.set(`Line "${item.siteName}" deleted.`);
        this.fetch();
      },
      error: (error) => {
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not delete the line'));
      },
    });
  }
}
