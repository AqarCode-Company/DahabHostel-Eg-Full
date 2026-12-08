import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { GalleryImage } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { ConfigService } from '../../core/config.service';

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Gallery"
      subtitle="Photos grouped the way the website shows them. The newest uploads appear first on the site.">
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

    <div class="mb-4 flex flex-wrap gap-2" *ngIf="groups().length">
      <button
        *ngFor="let group of groups()"
        class="rounded-full border px-3 py-1.5 text-xs font-semibold transition"
        [ngClass]="
          group === activeGroup()
            ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand-dark)]'
            : 'border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
        "
        (click)="activeGroup.set(group)">
        {{ group }}
      </button>
    </div>

    <div *ngIf="loading()" class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      <div *ngFor="let placeholder of [1, 2, 3, 4, 5, 6, 7, 8]" class="aspect-[4/3] animate-pulse rounded-2xl bg-[var(--surface-muted)]"></div>
    </div>

    <div *ngIf="!loading()" class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      <figure
        *ngFor="let image of visible()"
        class="group overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
        <div class="relative aspect-[4/3] overflow-hidden bg-[var(--surface-muted)]">
          <span class="absolute inset-0 flex items-center justify-center text-[var(--ink-muted)]">
            <i class="pi pi-image"></i>
          </span>
          <img
            [src]="mediaUrl(image.imageUrl)"
            [alt]="image.caption || 'Hostel photo'"
            class="relative h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
            (error)="hideImage($event)" />
        </div>
        <figcaption class="flex items-center justify-between gap-2 px-3 py-2 text-[11px] text-[var(--ink-muted)]">
          <span class="truncate">{{ image.caption || 'Untitled' }}</span>
          <span *ngIf="image.groupTag" class="shrink-0 rounded-full bg-[var(--surface-muted)] px-2 py-0.5">
            {{ image.groupTag }}
          </span>
        </figcaption>
      </figure>
      <p *ngIf="visible().length === 0" class="col-span-full py-12 text-center text-sm text-[var(--ink-muted)]">
        No photos in this group yet.
      </p>
    </div>
  `,
})
export class GalleryComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly config = inject(ConfigService);

  readonly mediaUrl = (path: string | null) => this.config.mediaUrl(path);

  readonly images = signal<GalleryImage[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly activeGroup = signal('All');

  readonly groups = computed(() => {
    const tags = new Set(this.images().map((image) => image.groupTag).filter(Boolean) as string[]);
    return ['All', ...Array.from(tags).sort()];
  });

  readonly visible = computed(() => {
    const group = this.activeGroup();
    return group === 'All'
      ? this.images()
      : this.images().filter((image) => image.groupTag === group);
  });

  ngOnInit(): void {
    this.fetch();
  }

  hideImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.gallery().subscribe({
      next: (images) => {
        this.images.set(images);
        this.activeGroup.set('All');
        this.loading.set(false);
      },
      error: (error) => {
        this.images.set([]);
        this.error.set(`Could not load the gallery (HTTP ${error?.status ?? 'unknown'}).`);
        this.loading.set(false);
      },
    });
  }
}
