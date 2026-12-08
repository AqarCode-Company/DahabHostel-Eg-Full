import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { apiErrorMessage } from '../../core/api/errors';
import { Analytics } from '../../core/api/models';
import { requestTypeLabel } from '../../core/api/labels';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Overview"
      title="Analytics"
      subtitle="Demand over the period you pick, straight from the API's own aggregation.">
      <div class="flex items-center gap-1 rounded-full border border-[var(--line)] p-1">
        <button
          *ngFor="let option of ranges"
          class="rounded-full px-3 py-1.5 text-xs font-semibold transition"
          [ngClass]="
            option === days()
              ? 'bg-[var(--brand-soft)] text-[var(--brand-dark)]'
              : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
          "
          (click)="setRange(option)">
          {{ option }} days
        </button>
      </div>
    </app-page-header>

    <p
      *ngIf="error()"
      class="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-800">
      <i class="pi pi-exclamation-triangle"></i>
      <span class="min-w-0 flex-1">{{ error() }}</span>
      <button class="btn-secondary h-9" (click)="fetch()">Try again</button>
    </p>

    <div *ngIf="data() as analytics">
      <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div *ngFor="let tile of tiles(analytics)" class="dashboard-card">
          <p class="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">{{ tile.label }}</p>
          <p class="mt-2 text-2xl font-semibold tracking-tight text-[var(--ink)]">{{ tile.value }}</p>
          <p class="mt-1 text-xs text-[var(--ink-muted)]">{{ tile.hint }}</p>
        </div>
      </section>

      <section class="mt-4 grid gap-4 lg:grid-cols-3">
        <div class="dashboard-card lg:col-span-2">
          <h2 class="text-sm font-semibold text-[var(--ink)]">
            Booking requests per day, last {{ analytics.days }} days
          </h2>
          <div class="mt-6 overflow-x-auto pb-1">
          <div class="flex h-48 min-w-[36rem] items-end gap-1" role="img" aria-label="Booking requests per day">
            <div *ngFor="let point of analytics.bookingsSeries" class="group relative flex h-full flex-1 items-end">
              <div
                class="w-full rounded-t transition"
                [ngClass]="
                  point.count === 0
                    ? 'bg-[var(--line)]'
                    : 'bg-[var(--brand)] group-hover:bg-[var(--brand-dark)]'
                "
                [style.height.%]="barHeight(point.count, analytics)"
                [style.min-height.px]="point.count === 0 ? 4 : 6"></div>
              <span
                class="pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--ink)] px-2 py-1 text-[10px] font-semibold text-white group-hover:block">
                {{ point.date }} · {{ point.count }}
              </span>
            </div>
          </div>
          </div>
          <div class="mt-2 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>{{ analytics.bookingsSeries[0]?.date }}</span>
            <span>{{ analytics.bookingsSeries[analytics.bookingsSeries.length - 1]?.date }}</span>
          </div>
        </div>

        <div class="dashboard-card">
          <h2 class="text-sm font-semibold text-[var(--ink)]">Requests by type</h2>
          <ul class="mt-4 space-y-3">
            <li *ngFor="let entry of analytics.requestsByType">
              <div class="flex items-center justify-between text-xs text-[var(--ink)]">
                <span class="font-medium">{{ typeLabel(entry.name) }}</span>
                <span class="text-[var(--ink-muted)]">{{ entry.value }}</span>
              </div>
              <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div class="h-full rounded-full bg-[var(--brand)]" [style.width.%]="share(entry.value, analytics)"></div>
              </div>
            </li>
            <li *ngIf="analytics.requestsByType.length === 0" class="text-xs text-[var(--ink-muted)]">
              No requests in this period.
            </li>
          </ul>
        </div>
      </section>
    </div>

    <div *ngIf="loading() && !data()" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div *ngFor="let placeholder of [1, 2, 3, 4]" class="dashboard-card h-28 animate-pulse"></div>
    </div>
  `,
})
export class AnalyticsComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly ranges = [7, 14, 30, 90];
  readonly days = signal(30);
  readonly data = signal<Analytics | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.fetch();
  }

  setRange(days: number): void {
    if (days === this.days()) {
      return;
    }
    this.days.set(days);
    this.fetch();
  }

  fetch(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.analytics(this.days()).subscribe({
      next: (analytics) => {
        this.data.set(analytics);
        this.loading.set(false);
      },
      error: (error) => {
        this.error.set(apiErrorMessage(error, 'Could not load analytics'));
        this.loading.set(false);
      },
    });
  }

  typeLabel(name: string): string {
    return requestTypeLabel(name);
  }

  tiles(analytics: Analytics) {
    return [
      {
        label: 'Requests in period',
        value: analytics.totalRequests,
        hint: 'Bookings, tours, pickups and messages',
      },
      {
        label: 'Rooms',
        value: analytics.rooms,
        hint: `${analytics.activeGuestCapacity} guest beds available`,
      },
      {
        label: 'Tours',
        value: analytics.tours,
        hint: `${analytics.activeTours} live on the website`,
      },
      {
        label: 'Average rating',
        value: analytics.averageRating ? analytics.averageRating.toFixed(1) : '—',
        hint: `${analytics.totalReviews} reviews received`,
      },
    ];
  }

  barHeight(count: number, analytics: Analytics): number {
    const max = Math.max(1, ...analytics.bookingsSeries.map((point) => point.count));
    return count === 0 ? 0 : Math.round((count / max) * 100);
  }

  share(value: number, analytics: Analytics): number {
    const total = analytics.requestsByType.reduce((sum, entry) => sum + entry.value, 0);
    return total === 0 ? 0 : Math.round((value / total) * 100);
  }
}
