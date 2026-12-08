import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { Tour, TourItineraryDay, TourImage, TourVariant, TourWrite } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { FormField, RecordFormComponent } from '../../shared/ui/record-form.component';
import { ConfigService } from '../../core/config.service';

const TOUR_FIELDS: FormField[] = [
  { key: 'title', label: 'Title', type: 'text', required: true, full: true },
  { key: 'slug', label: 'Slug', type: 'text', required: true, hint: 'Used in the tour URL.' },
  { key: 'cardTitle', label: 'Card title', type: 'text', hint: 'Short title on the tours grid.' },
  { key: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Day trip' },
  { key: 'duration', label: 'Duration', type: 'text', placeholder: 'Full day' },
  { key: 'sortOrder', label: 'Sort order', type: 'number' },
  { key: 'imageUrl', label: 'Cover image', type: 'text', full: true, hint: '/images/... or a full https URL.' },
  { key: 'description', label: 'Description', type: 'textarea', full: true },
  { key: 'highlights', label: 'Highlights', type: 'lines', full: true, placeholder: 'One per line' },
  { key: 'inclusions', label: 'Included', type: 'lines', full: true, placeholder: 'One per line' },
  { key: 'exclusions', label: 'Not included', type: 'lines', full: true, placeholder: 'One per line' },
  { key: 'notes', label: 'Notes', type: 'lines', full: true, placeholder: 'One per line' },
  { key: 'isActive', label: 'Live on the website', type: 'checkbox' },
];

const EMPTY_TOUR: Record<string, unknown> = {
  title: '',
  slug: '',
  cardTitle: '',
  category: 'Day trip',
  duration: '',
  sortOrder: 0,
  imageUrl: '',
  description: '',
  highlights: [],
  inclusions: [],
  exclusions: [],
  notes: [],
  isActive: true,
};

@Component({
  selector: 'app-tours',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, RecordFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Tours"
      subtitle="Excursions listed on the website, with the options, day plan and photos guests see before they book.">
      <button class="btn-primary h-10" (click)="startCreate()">
        <i class="pi pi-plus mr-2 text-xs"></i>
        New tour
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
      <article *ngFor="let tour of tours()" class="dashboard-card flex flex-col gap-3 p-0">
        <div class="relative h-40 w-full overflow-hidden rounded-t-2xl bg-[var(--surface-muted)]">
          <img
            *ngIf="tour.imageUrl"
            [src]="mediaUrl(tour.imageUrl)"
            [alt]="tour.title"
            class="h-full w-full object-cover"
            loading="lazy"
            (error)="hideImage($event)" />
          <span
            class="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide"
            [ngClass]="
              tour.isActive
                ? 'bg-[var(--brand-soft)] text-[var(--brand-dark)]'
                : 'bg-slate-900/70 text-white'
            ">
            {{ tour.isActive ? 'Live' : 'Hidden' }}
          </span>
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-2 px-5 pb-5">
          <h2 class="min-w-0 text-sm font-semibold text-[var(--ink)]">{{ tour.title }}</h2>
          <p class="text-xs text-[var(--ink-muted)]">
            {{ tour.category }} · {{ tour.duration || 'no duration' }} · sort {{ tour.sortOrder ?? 0 }}
          </p>
          <p class="line-clamp-2 text-xs text-[var(--ink-muted)]">{{ tour.description }}</p>

          <div class="mt-auto flex flex-wrap items-center gap-2 pt-2">
            <button class="btn-secondary h-9 px-3 text-xs" (click)="startEdit(tour)" [disabled]="busyId() === tour.id">
              <i class="pi pi-pencil mr-1.5 text-[10px]"></i>
              Edit
            </button>
            <button class="btn-secondary h-9 px-3 text-xs" (click)="toggleActive(tour)" [disabled]="busyId() === tour.id">
              {{ tour.isActive ? 'Hide' : 'Publish' }}
            </button>
            <button
              *ngIf="pendingDelete() !== tour.id"
              class="btn-secondary h-9 px-3 text-xs text-rose-700"
              (click)="pendingDelete.set(tour.id)"
              aria-label="Delete tour">
              <i class="pi pi-trash text-[10px]"></i>
            </button>
            <ng-container *ngIf="pendingDelete() === tour.id">
              <button class="btn-primary h-9 px-3 text-xs" (click)="remove(tour)" [disabled]="busyId() === tour.id">
                Delete
              </button>
              <button class="btn-secondary h-9 px-3 text-xs" (click)="pendingDelete.set(null)">Cancel</button>
            </ng-container>
          </div>
        </div>
      </article>

      <p *ngIf="tours().length === 0" class="dashboard-card text-center text-sm text-[var(--ink-muted)]">
        No tours yet. Add the first one.
      </p>
    </div>

    <app-record-form
      *ngIf="formOpen()"
      [title]="editingId() === null ? 'New tour' : 'Edit tour'"
      [fields]="fields"
      [model]="formModel()"
      [saving]="formSaving()"
      [error]="formError()"
      [submitLabel]="editingId() === null ? 'Create tour' : 'Save tour'"
      (saved)="save($event)"
      (closed)="closeForm()">
      <!-- Options guests pick between -->
      <section class="mt-6">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
            Options (variants)
          </h3>
          <button class="btn-secondary h-8 px-3 text-xs" (click)="addVariant()">
            <i class="pi pi-plus mr-1 text-[10px]"></i>
            Add option
          </button>
        </div>
        <div class="mt-2 space-y-3">
          <div
            *ngFor="let variant of variants(); let i = index"
            class="rounded-xl border border-[var(--line)] p-3">
            <div class="grid gap-2 sm:grid-cols-2">
              <input
                class="input-field h-9 text-xs"
                [value]="variant.label"
                (input)="setVariant(i, 'label', $any($event.target).value)"
                placeholder="Label, for example Giza, Saqqara and Memphis"
                aria-label="Variant label" />
              <input
                class="input-field h-9 text-xs"
                [value]="variant.variantKey"
                (input)="setVariant(i, 'variantKey', $any($event.target).value)"
                placeholder="variant-key"
                aria-label="Variant key" />
              <input
                class="input-field h-9 text-xs"
                [value]="variant.detailsIntro ?? ''"
                (input)="setVariant(i, 'detailsIntro', $any($event.target).value)"
                placeholder="Intro line"
                aria-label="Variant intro" />
              <input
                class="input-field h-9 text-xs"
                [value]="variant.detailsOutro ?? ''"
                (input)="setVariant(i, 'detailsOutro', $any($event.target).value)"
                placeholder="Closing line"
                aria-label="Variant outro" />
            </div>
            <textarea
              class="input-field mt-2 min-h-[4rem] w-full font-mono text-xs"
              [value]="(variant.details ?? []).join('\n')"
              (input)="setVariantLines(i, 'details', $any($event.target).value)"
              placeholder="Details, one per line"
              aria-label="Variant details"></textarea>
            <div class="mt-2 flex justify-end">
              <button class="btn-secondary h-8 px-3 text-xs text-rose-700" (click)="removeVariant(i)">
                Remove option
              </button>
            </div>
          </div>
          <p *ngIf="variants().length === 0" class="text-xs text-[var(--ink-muted)]">
            No options. The tour is booked as a single choice.
          </p>
        </div>
      </section>

      <!-- Day plan -->
      <section class="mt-6">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">Day plan</h3>
          <button class="btn-secondary h-8 px-3 text-xs" (click)="addDay()">
            <i class="pi pi-plus mr-1 text-[10px]"></i>
            Add stop
          </button>
        </div>
        <div class="mt-2 space-y-2">
          <div *ngFor="let day of itinerary(); let i = index" class="flex flex-wrap items-center gap-2">
            <input
              class="input-field h-9 w-28 shrink-0 text-xs"
              [value]="day.dayLabel"
              (input)="setDay(i, 'dayLabel', $any($event.target).value)"
              placeholder="08:00"
              aria-label="Day label" />
            <input
              class="input-field h-9 min-w-0 flex-1 text-xs"
              [value]="day.description"
              (input)="setDay(i, 'description', $any($event.target).value)"
              placeholder="What happens"
              aria-label="Day description" />
            <button class="icon-button h-9 w-9 shrink-0 text-rose-600" (click)="removeDay(i)" aria-label="Remove stop">
              <i class="pi pi-trash text-xs"></i>
            </button>
          </div>
          <p *ngIf="itinerary().length === 0" class="text-xs text-[var(--ink-muted)]">No stops yet.</p>
        </div>
      </section>

      <!-- Photos -->
      <section class="mt-6">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">Tour photos</h3>
          <button class="btn-secondary h-8 px-3 text-xs" (click)="addImage()">
            <i class="pi pi-plus mr-1 text-[10px]"></i>
            Add photo
          </button>
        </div>
        <div class="mt-2 space-y-2">
          <div *ngFor="let image of gallery(); let i = index" class="flex flex-wrap items-center gap-2">
            <input
              class="input-field h-9 min-w-0 flex-1 text-xs"
              [value]="image.imageUrl"
              (input)="setImage(i, 'imageUrl', $any($event.target).value)"
              placeholder="/images/tours--giza.webp"
              aria-label="Photo path" />
            <input
              class="input-field h-9 w-48 text-xs"
              [value]="image.caption ?? ''"
              (input)="setImage(i, 'caption', $any($event.target).value)"
              placeholder="Caption"
              aria-label="Photo caption" />
            <button class="icon-button h-9 w-9 shrink-0 text-rose-600" (click)="removeImage(i)" aria-label="Remove photo">
              <i class="pi pi-trash text-xs"></i>
            </button>
          </div>
          <p *ngIf="gallery().length === 0" class="text-xs text-[var(--ink-muted)]">No photos yet.</p>
        </div>
      </section>
    </app-record-form>
  `,
})
export class ToursComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly config = inject(ConfigService);

  readonly fields = TOUR_FIELDS;
  readonly mediaUrl = (path: string | null) => this.config.mediaUrl(path);

  readonly tours = signal<Tour[]>([]);
  readonly loading = signal(true);
  readonly notice = signal<string | null>(null);
  readonly noticeIsError = signal(false);
  readonly busyId = signal<number | null>(null);
  readonly pendingDelete = signal<number | null>(null);

  readonly formOpen = signal(false);
  readonly formModel = signal<Record<string, unknown>>({});
  readonly formSaving = signal(false);
  readonly formError = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);

  readonly variants = signal<TourVariant[]>([]);
  readonly itinerary = signal<TourItineraryDay[]>([]);
  readonly gallery = signal<TourImage[]>([]);

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.api.tours().subscribe({
      next: (tours) => {
        this.tours.set(tours);
        this.loading.set(false);
      },
      error: (error) => {
        this.tours.set([]);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not load tours'));
        this.loading.set(false);
      },
    });
  }

  hideImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  startCreate(): void {
    this.editingId.set(null);
    this.formModel.set({ ...EMPTY_TOUR });
    this.variants.set([]);
    this.itinerary.set([]);
    this.gallery.set([]);
    this.formError.set(null);
    this.formOpen.set(true);
  }

  startEdit(tour: Tour): void {
    this.busyId.set(tour.id);
    this.api.tourDetail(tour.id).subscribe({
      next: (detail) => {
        this.busyId.set(null);
        this.editingId.set(tour.id);
        this.formModel.set({
          title: detail.title,
          slug: detail.slug,
          cardTitle: detail.cardTitle ?? '',
          category: detail.category,
          duration: detail.duration ?? '',
          sortOrder: detail.sortOrder ?? 0,
          imageUrl: detail.imageUrl ?? '',
          description: detail.description ?? '',
          highlights: detail.highlights ?? [],
          inclusions: detail.inclusions ?? [],
          exclusions: detail.exclusions ?? [],
          notes: detail.notes ?? [],
          isActive: detail.isActive === true,
        });
        this.variants.set((detail.variants ?? []).map((variant) => ({ ...variant, details: variant.details ?? [] })));
        this.itinerary.set(detail.itinerary ?? []);
        this.gallery.set(detail.gallery ?? []);
        this.formError.set(null);
        this.formOpen.set(true);
      },
      error: (error) => {
        this.busyId.set(null);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not open the tour'));
      },
    });
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.formSaving.set(false);
    this.editingId.set(null);
  }

  save(model: Record<string, unknown>): void {
    const body: TourWrite = {
      title: String(model['title'] ?? ''),
      slug: String(model['slug'] ?? ''),
      cardTitle: String(model['cardTitle'] ?? ''),
      category: String(model['category'] ?? ''),
      duration: String(model['duration'] ?? ''),
      sortOrder: Number(model['sortOrder'] ?? 0),
      imageUrl: String(model['imageUrl'] ?? ''),
      description: String(model['description'] ?? ''),
      highlights: (model['highlights'] as string[]) ?? [],
      inclusions: (model['inclusions'] as string[]) ?? [],
      exclusions: (model['exclusions'] as string[]) ?? [],
      notes: (model['notes'] as string[]) ?? [],
      isActive: model['isActive'] === true,
      variants: this.variants().filter((variant) => variant.label.trim().length > 0),
      itinerary: this.itinerary().filter((day) => day.dayLabel.trim() && day.description.trim()),
      gallery: this.gallery().filter((image) => image.imageUrl.trim()),
    };

    const id = this.editingId();
    this.formSaving.set(true);
    this.formError.set(null);
    const request = id === null ? this.api.createTour(body) : this.api.updateTour(id, body);
    request.subscribe({
      next: () => {
        this.formSaving.set(false);
        this.closeForm();
        this.noticeIsError.set(false);
        this.notice.set(id === null ? `Tour "${body.title}" created.` : `Tour "${body.title}" saved.`);
        this.fetch();
      },
      error: (error) => {
        this.formSaving.set(false);
        this.formError.set(apiErrorMessage(error, 'Could not save the tour'));
      },
    });
  }

  toggleActive(tour: Tour): void {
    this.busyId.set(tour.id);
    this.api.setTourActive(tour.id, !tour.isActive).subscribe({
      next: () => {
        this.busyId.set(null);
        this.fetch();
      },
      error: (error) => {
        this.busyId.set(null);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not change the tour'));
      },
    });
  }

  remove(tour: Tour): void {
    this.busyId.set(tour.id);
    this.api.deleteTour(tour.id).subscribe({
      next: () => {
        this.busyId.set(null);
        this.pendingDelete.set(null);
        this.noticeIsError.set(false);
        this.notice.set(`Tour "${tour.title}" deleted.`);
        this.fetch();
      },
      error: (error) => {
        this.busyId.set(null);
        this.noticeIsError.set(true);
        this.notice.set(apiErrorMessage(error, 'Could not delete the tour'));
      },
    });
  }

  // ---- children ------------------------------------------------------------

  addVariant(): void {
    this.variants.update((variants) => [
      ...variants,
      { variantKey: '', label: '', detailsIntro: '', details: [], detailsOutro: '', sortOrder: variants.length },
    ]);
  }

  setVariant(index: number, key: 'label' | 'variantKey' | 'detailsIntro' | 'detailsOutro', value: string): void {
    this.variants.update((variants) =>
      variants.map((variant, i) => (i === index ? { ...variant, [key]: value } : variant)),
    );
  }

  setVariantLines(index: number, key: 'details', text: string): void {
    const lines = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    this.variants.update((variants) =>
      variants.map((variant, i) => (i === index ? { ...variant, [key]: lines } : variant)),
    );
  }

  removeVariant(index: number): void {
    this.variants.update((variants) => variants.filter((_, i) => i !== index));
  }

  addDay(): void {
    this.itinerary.update((days) => [...days, { dayLabel: '', description: '', sortOrder: days.length }]);
  }

  setDay(index: number, key: 'dayLabel' | 'description', value: string): void {
    this.itinerary.update((days) => days.map((day, i) => (i === index ? { ...day, [key]: value } : day)));
  }

  removeDay(index: number): void {
    this.itinerary.update((days) => days.filter((_, i) => i !== index));
  }

  addImage(): void {
    this.gallery.update((images) => [...images, { imageUrl: '', caption: '', sortOrder: images.length }]);
  }

  setImage(index: number, key: 'imageUrl' | 'caption', value: string): void {
    this.gallery.update((images) => images.map((image, i) => (i === index ? { ...image, [key]: value } : image)));
  }

  removeImage(index: number): void {
    this.gallery.update((images) => images.filter((_, i) => i !== index));
  }
}
