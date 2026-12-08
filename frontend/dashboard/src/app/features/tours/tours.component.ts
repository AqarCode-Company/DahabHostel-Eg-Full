import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { Tour } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { ConfigService } from '../../core/config.service';

@Component({
  selector: 'app-tours',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Tours"
      subtitle="Excursions listed on the website, with the highlights guests see before they book.">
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

    <div *ngIf="loading()" class="grid gap-4 md:grid-cols-2">
      <div *ngFor="let placeholder of [1, 2, 3, 4]" class="dashboard-card h-56 animate-pulse"></div>
    </div>

    <div *ngIf="!loading()" class="grid gap-4 md:grid-cols-2">
      <article *ngFor="let tour of tours()" class="dashboard-card flex gap-4">
        <div class="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--surface-muted)] sm:h-28 sm:w-28">
          <span class="absolute inset-0 flex items-center justify-center text-[var(--ink-muted)]">
            <i class="pi pi-image"></i>
          </span>
          <img
            *ngIf="tour.imageUrl"
            [src]="mediaUrl(tour.imageUrl)"
            [alt]="tour.title"
            class="relative h-full w-full object-cover"
            loading="lazy"
            (error)="hideImage($event)" />
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <div class="flex items-start justify-between gap-2">
            <h2 class="min-w-0 text-sm font-semibold text-[var(--ink)]">{{ tour.cardTitle || tour.title }}</h2>
            <span
              class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
              [ngClass]="
                tour.isActive
                  ? 'bg-[var(--brand-soft)] text-[var(--brand-dark)]'
                  : 'bg-[var(--surface-muted)] text-[var(--ink-muted)]'
              ">
              {{ tour.isActive ? 'Live' : 'Hidden' }}
            </span>
          </div>
          <p class="text-xs text-[var(--ink-muted)]">
            {{ tour.category }}<span *ngIf="tour.duration"> · {{ tour.duration }}</span>
          </p>
          <p *ngIf="tour.description" class="line-clamp-2 text-xs text-[var(--ink-muted)]">
            {{ tour.description }}
          </p>
          <p *ngIf="tour.highlights.length" class="truncate text-[11px] text-[var(--ink-muted)]">
            <i class="pi pi-check-circle mr-1 text-[var(--brand)]"></i>{{ tour.highlights.join(' · ') }}
          </p>
          <button
            class="btn-secondary mt-auto h-8 w-fit px-3 text-xs"
            [disabled]="busyId() === tour.id"
            (click)="toggleActive(tour)">
            {{ tour.isActive ? 'Hide from website' : 'Show on website' }}
          </button>
        </div>
      </article>
    </div>
  `,
})
export class ToursComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly config = inject(ConfigService);

  readonly mediaUrl = (path: string | null) => this.config.mediaUrl(path);

  readonly tours = signal<Tour[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly busyId = signal<number | null>(null);

  ngOnInit(): void {
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.tours().subscribe({
      next: (tours) => {
        this.tours.set(tours);
        this.loading.set(false);
      },
      error: (error) => {
        this.tours.set([]);
        this.error.set(`Could not load tours (HTTP ${error?.status ?? 'unknown'}).`);
        this.loading.set(false);
      },
    });
  }

  hideImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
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
        this.error.set(`Could not change the tour (HTTP ${error?.status ?? 'unknown'}).`);
      },
    });
  }
}
