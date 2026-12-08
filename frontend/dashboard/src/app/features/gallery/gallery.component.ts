import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { GalleryImage, GalleryWrite } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';
import { ConfigService } from '../../core/config.service';

const PHOTO_FIELDS: FormField[] = [
  {
    key: 'imageUrl',
    label: 'Image',
    type: 'text',
    required: true,
    full: true,
    hint: '/images/tours--giza.webp, or a full https URL.',
  },
  { key: 'caption', label: 'Caption', type: 'text', full: true },
  { key: 'groupTag', label: 'Group tag', type: 'text', hint: 'For example terrace, tour or rooms.' },
  { key: 'sortOrder', label: 'Sort order', type: 'number' },
];

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Gallery"
      subtitle="Photos grouped the way the website shows them. The newest uploads appear first on the site.">
      <button class="btn-primary h-10" (click)="startCreate()">
        <i class="pi pi-plus mr-2 text-xs"></i>
        Add photo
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

    <div *ngIf="loading()" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div *ngFor="let placeholder of [1, 2, 3, 4]" class="dashboard-card h-48 animate-pulse"></div>
    </div>

    <div *ngIf="!loading()" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <figure *ngFor="let image of images()" class="dashboard-card flex flex-col gap-2 p-0">
        <div class="relative h-40 w-full overflow-hidden rounded-t-2xl bg-[var(--surface-muted)]">
          <img
            [src]="mediaUrl(image.imageUrl)"
            [alt]="image.caption ?? 'Gallery photo'"
            class="h-full w-full object-cover"
            loading="lazy"
            (error)="hideImage($event)" />
        </div>
        <figcaption class="flex min-w-0 flex-1 flex-col gap-2 px-4 pb-4">
          <p class="line-clamp-2 text-xs font-semibold text-[var(--ink)]">
            {{ image.caption || 'No caption' }}
          </p>
          <p class="text-[11px] text-[var(--ink-muted)]">
            {{ image.groupTag || 'ungrouped' }} · sort {{ image.sortOrder ?? 0 }}
          </p>
          <div class="mt-auto flex items-center gap-1.5 pt-1">
            <button class="btn-secondary h-8 px-2.5 text-xs" (click)="startEdit(image)" aria-label="Edit photo">
              <i class="pi pi-pencil text-[11px]"></i>
            </button>
            <button
              *ngIf="pendingDelete() !== image.id"
              class="btn-secondary h-8 px-2.5 text-xs text-rose-700"
              (click)="pendingDelete.set(image.id)"
              aria-label="Delete photo">
              <i class="pi pi-trash text-[11px]"></i>
            </button>
            <ng-container *ngIf="pendingDelete() === image.id">
              <button class="btn-primary h-8 px-2.5 text-xs" (click)="remove(image)">Delete</button>
              <button class="btn-secondary h-8 px-2.5 text-xs" (click)="pendingDelete.set(null)">Cancel</button>
            </ng-container>
          </div>
        </figcaption>
      </figure>

      <p *ngIf="images().length === 0" class="dashboard-card text-center text-sm text-[var(--ink-muted)]">
        No photos yet. Add the first one.
      </p>
    </div>

    <app-record-form
      *ngIf="formOpen()"
      [title]="editingId() === null ? 'Add photo' : 'Edit photo'"
      [fields]="fields"
      [model]="formModel()"
      [saving]="formSaving()"
      [error]="formError()"
      [submitLabel]="editingId() === null ? 'Add photo' : 'Save photo'"
      (saved)="save($event)"
      (closed)="closeForm()" />
  `,
})
export class GalleryComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly config = inject(ConfigService);

  readonly fields = PHOTO_FIELDS;
  readonly mediaUrl = (path: string | null) => this.config.mediaUrl(path);

  readonly images = signal<GalleryImage[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly notice = signal<string | null>(null);
  readonly noticeIsError = signal(false);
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
    this.api.gallery().subscribe({
      next: (images) => {
        this.images.set(images);
        this.loading.set(false);
      },
      error: (error) => {
        this.images.set([]);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not load the gallery'));
        this.loading.set(false);
      },
    });
  }

  hideImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  startCreate(): void {
    this.editingId.set(null);
    this.formModel.set({ imageUrl: '', caption: '', groupTag: '', sortOrder: 0 });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  startEdit(image: GalleryImage): void {
    this.editingId.set(image.id);
    this.formModel.set({
      imageUrl: image.imageUrl,
      caption: image.caption ?? '',
      groupTag: image.groupTag ?? '',
      sortOrder: image.sortOrder ?? 0,
    });
    this.formError.set(null);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.formSaving.set(false);
  }

  save(model: Record<string, unknown>): void {
    const body: GalleryWrite = {
      imageUrl: String(model['imageUrl'] ?? ''),
      caption: String(model['caption'] ?? ''),
      groupTag: String(model['groupTag'] ?? ''),
      sortOrder: Number(model['sortOrder'] ?? 0),
    };

    const id = this.editingId();
    this.formSaving.set(true);
    this.formError.set(null);
    const request = id === null ? this.api.createGalleryImage(body) : this.api.updateGalleryImage(id, body);
    request.subscribe({
      next: () => {
        this.formSaving.set(false);
        this.formOpen.set(false);
        this.noticeIsError.set(false);
        this.notice.set(id === null ? 'Photo added.' : 'Photo saved.');
        this.fetch();
      },
      error: (error) => {
        this.formSaving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the photo'));
      },
    });
  }

  remove(image: GalleryImage): void {
    this.api.deleteGalleryImage(image.id).subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.noticeIsError.set(false);
        this.notice.set('Photo deleted.');
        this.fetch();
      },
      error: (error) => {
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not delete the photo'));
      },
    });
  }
}
