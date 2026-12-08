import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { Room, RoomWrite } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';
import { ConfigService } from '../../core/config.service';

const ROOM_FIELDS: FormField[] = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  {
    key: 'slug',
    label: 'Slug',
    type: 'text',
    required: true,
    hint: 'Lowercase letters, numbers and dashes, for example deluxe-double.',
  },
  { key: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Dorm or Private' },
  { key: 'priceEgp', label: 'Price (EGP)', type: 'number' },
  { key: 'priceLabel', label: 'Price label', type: 'text', placeholder: 'per night' },
  { key: 'capacity', label: 'Sleeps', type: 'number' },
  { key: 'sortOrder', label: 'Sort order', type: 'number' },
  {
    key: 'imageUrl',
    label: 'Image path',
    type: 'text',
    full: true,
    hint: '/images/room.webp, or a full https URL.',
  },
  { key: 'description', label: 'Description', type: 'textarea', full: true },
  { key: 'amenities', label: 'Amenities', type: 'lines', full: true, placeholder: 'One per line' },
  { key: 'isActive', label: 'Live on the website', type: 'checkbox' },
];

const EMPTY_ROOM: Record<string, unknown> = {
  name: '',
  slug: '',
  category: '',
  priceEgp: 0,
  priceLabel: 'per night',
  capacity: 1,
  sortOrder: 0,
  imageUrl: '',
  description: '',
  amenities: [],
  isActive: true,
};

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Rooms"
      subtitle="What the website shows for each room. Hiding a room takes it off the public pages without deleting it.">
      <button class="btn-primary h-10" (click)="startCreate()">
        <i class="pi pi-plus mr-2 text-xs"></i>
        New room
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

    <div *ngIf="loading()" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <div *ngFor="let placeholder of [1, 2, 3, 4, 5, 6]" class="dashboard-card h-64 animate-pulse"></div>
    </div>

    <div *ngIf="!loading()" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article *ngFor="let room of rooms()" class="dashboard-card flex flex-col gap-3 p-0">
        <div
          class="relative h-40 w-full overflow-hidden rounded-t-2xl bg-[var(--surface-muted)] bg-cover bg-center"
          style="background-image: url('images/room-placeholder.svg')">
          <span class="absolute inset-0 flex items-center justify-center text-[var(--ink-muted)]">
            <i class="pi pi-image text-2xl"></i>
          </span>
          <img
            *ngIf="room.imageUrl"
            [src]="mediaUrl(room.imageUrl)"
            [alt]="room.name"
            class="relative h-full w-full object-cover"
            loading="lazy"
            (error)="hideImage($event)" />
          <span
            class="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide"
            [ngClass]="
              room.isActive
                ? 'bg-[var(--brand-soft)] text-[var(--brand-dark)]'
                : 'bg-slate-900/70 text-white'
            ">
            {{ room.isActive ? 'Live' : 'Hidden' }}
          </span>
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-2 px-5 pb-5">
          <div class="flex items-start justify-between gap-2">
            <h2 class="min-w-0 text-sm font-semibold text-[var(--ink)]">{{ room.name }}</h2>
            <span class="shrink-0 rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[10px] font-semibold text-[var(--ink-muted)]">
              {{ room.category }}
            </span>
          </div>
          <p class="text-xs text-[var(--ink-muted)]">
            {{ room.priceEgp }} EGP · {{ room.priceLabel }} · sleeps {{ room.capacity ?? '—' }}
          </p>
          <p class="line-clamp-3 text-xs text-[var(--ink-muted)]">{{ room.description }}</p>

          <div class="mt-auto flex flex-wrap items-center gap-2 pt-2">
            <button class="btn-secondary h-9 px-3 text-xs" (click)="startEdit(room)">
              <i class="pi pi-pencil mr-1.5 text-[10px]"></i>
              Edit
            </button>
            <button class="btn-secondary h-9 px-3 text-xs" (click)="toggleActive(room)" [disabled]="busyId() === room.id">
              {{ room.isActive ? 'Hide' : 'Publish' }}
            </button>
            <button
              *ngIf="pendingDelete() !== room.id"
              class="btn-secondary h-9 px-3 text-xs text-rose-700"
              (click)="pendingDelete.set(room.id)">
              <i class="pi pi-trash text-[10px]"></i>
            </button>
            <ng-container *ngIf="pendingDelete() === room.id">
              <button class="btn-primary h-9 px-3 text-xs" (click)="remove(room)" [disabled]="busyId() === room.id">
                Delete
              </button>
              <button class="btn-secondary h-9 px-3 text-xs" (click)="pendingDelete.set(null)">Cancel</button>
            </ng-container>
          </div>
        </div>
      </article>

      <p *ngIf="rooms().length === 0" class="dashboard-card text-center text-sm text-[var(--ink-muted)]">
        No rooms yet. Add the first one.
      </p>
    </div>

    <app-record-form
      *ngIf="formOpen()"
      [title]="editingId() === null ? 'New room' : 'Edit room'"
      [fields]="fields"
      [model]="formModel()"
      [saving]="formSaving()"
      [error]="formError()"
      [submitLabel]="editingId() === null ? 'Create room' : 'Save room'"
      (saved)="save($event)"
      (closed)="closeForm()" />
  `,
})
export class RoomsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly config = inject(ConfigService);

  readonly fields = ROOM_FIELDS;
  readonly mediaUrl = (path: string | null) => this.config.mediaUrl(path);

  readonly rooms = signal<Room[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly noticeIsError = signal(false);
  readonly busyId = signal<number | null>(null);
  readonly pendingDelete = signal<number | null>(null);

  readonly formOpen = signal(false);
  readonly formModel = signal<Record<string, unknown>>({});
  readonly formSaving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.rooms().subscribe({
      next: (rooms) => {
        this.rooms.set(rooms);
        this.loading.set(false);
      },
      error: (error) => {
        this.rooms.set([]);
        this.error.set(apiErrorMessage(error, 'Could not load rooms'));
        this.loading.set(false);
      },
    });
  }

  /** The website's image host may not serve us directly; keep the placeholder. */
  hideImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  startCreate(): void {
    this.editingId.set(null);
    this.formModel.set({ ...EMPTY_ROOM });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  startEdit(room: Room): void {
    this.editingId.set(room.id);
    this.formModel.set({
      name: room.name,
      slug: room.slug,
      category: room.category,
      priceEgp: room.priceEgp,
      priceLabel: room.priceLabel,
      capacity: room.capacity ?? null,
      sortOrder: room.sortOrder ?? 0,
      imageUrl: room.imageUrl ?? '',
      description: room.description ?? '',
      amenities: room.amenities ?? [],
      isActive: room.isActive === true,
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.formSaving.set(false);
  }

  save(model: Record<string, unknown>): void {
    const body: RoomWrite = {
      name: String(model['name'] ?? ''),
      slug: String(model['slug'] ?? ''),
      category: String(model['category'] ?? ''),
      priceEgp: Number(model['priceEgp'] ?? 0),
      priceLabel: String(model['priceLabel'] ?? ''),
      capacity: model['capacity'] === null || model['capacity'] === '' ? null : Number(model['capacity']),
      sortOrder: Number(model['sortOrder'] ?? 0),
      imageUrl: String(model['imageUrl'] ?? ''),
      description: String(model['description'] ?? ''),
      amenities: (model['amenities'] as string[]) ?? [],
      isActive: model['isActive'] === true,
    };

    const id = this.editingId();
    this.formSaving.set(true);
    this.formError.set(null);
    const request = id === null ? this.api.createRoom(body) : this.api.updateRoom(id, body);
    request.subscribe({
      next: () => {
        this.formSaving.set(false);
        this.formOpen.set(false);
        this.noticeIsError.set(false);
        this.notice.set(id === null ? `Room "${body.name}" created.` : `Room "${body.name}" saved.`);
        this.fetch();
      },
      error: (error) => {
        this.formSaving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the room'));
      },
    });
  }

  toggleActive(room: Room): void {
    this.busyId.set(room.id);
    this.api.setRoomActive(room.id, !room.isActive).subscribe({
      next: () => {
        this.busyId.set(null);
        this.fetch();
      },
      error: (error) => {
        this.busyId.set(null);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not change the room'));
      },
    });
  }

  remove(room: Room): void {
    this.busyId.set(room.id);
    this.api.deleteRoom(room.id).subscribe({
      next: () => {
        this.busyId.set(null);
        this.pendingDelete.set(null);
        this.noticeIsError.set(false);
        this.notice.set(`Room "${room.name}" deleted.`);
        this.fetch();
      },
      error: (error) => {
        this.busyId.set(null);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not delete the room'));
      },
    });
  }
}
