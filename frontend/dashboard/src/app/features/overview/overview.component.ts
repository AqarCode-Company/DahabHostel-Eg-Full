import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api/api.service';
import { Overview, RequestActivity } from '../../core/api/models';
import { requestTypeLabel } from '../../core/api/labels';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';

interface StatCard {
  label: string;
  value: number;
  hint: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Overview"
      title="Dahab Hostel at a glance"
      subtitle="Live counts from the hostel API. Requests arrive from the public site; nothing here is sampled or cached.">
      <button class="btn-secondary h-10" (click)="load()" [disabled]="loading()">
        <i class="pi pi-refresh mr-2 text-xs" [class.animate-spin]="loading()"></i>
        Refresh
      </button>
    </app-page-header>

    <div *ngIf="error()" class="dashboard-card border-rose-200 bg-rose-50/60">
      <div class="flex flex-wrap items-center gap-3 text-sm text-rose-800">
        <i class="pi pi-exclamation-triangle"></i>
        <p class="min-w-0 flex-1">{{ error() }}</p>
        <button class="btn-secondary h-9" (click)="load()">Try again</button>
      </div>
    </div>

    <ng-container *ngIf="data() as overview">
      <section class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <a
          *ngFor="let card of requestCards(overview)"
          [routerLink]="card.route"
          class="dashboard-card group flex flex-col gap-3 transition hover:-translate-y-0.5 hover:shadow-md">
          <div class="flex items-start justify-between gap-3">
            <p class="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              {{ card.label }}
            </p>
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand-dark)]">
              <i [class]="card.icon + ' text-sm'"></i>
            </span>
          </div>
          <p class="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">{{ card.value }}</p>
          <p class="text-xs text-[var(--ink-muted)]">{{ card.hint }}</p>
        </a>
      </section>

      <section class="mt-4 grid gap-4 lg:grid-cols-3">
        <div class="dashboard-card lg:col-span-2">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h2 class="text-sm font-semibold text-[var(--ink)]">
            Booking requests, last {{ overview.bookingsSeries.length }} days
          </h2>
            <a routerLink="/analytics" class="text-xs font-semibold text-[var(--brand-dark)]">
              Open analytics
            </a>
          </div>
          <div class="mt-6 overflow-x-auto pb-1">
          <div class="flex h-40 min-w-[32rem] items-end gap-1.5" role="img" aria-label="Daily booking requests">
            <div
              *ngFor="let point of overview.bookingsSeries"
              class="group relative flex h-full flex-1 items-end">
              <div
                class="w-full rounded-t-md transition"
                [ngClass]="
                  point.count === 0
                    ? 'bg-[var(--line)]'
                    : 'bg-[var(--brand)] group-hover:bg-[var(--brand-dark)]'
                "
                [style.height.%]="barHeight(point.count, maxSeries(overview))"
                [style.min-height.px]="point.count === 0 ? 4 : 6"></div>
              <span
                class="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--ink)] px-2 py-1 text-[10px] font-semibold text-white group-hover:block">
                {{ point.count }} · {{ point.date }}
              </span>
            </div>
          </div>
          </div>
          <div class="mt-2 flex justify-between text-[10px] text-[var(--ink-muted)]">
            <span>{{ overview.bookingsSeries[0]?.date }}</span>
            <span>{{ overview.bookingsSeries[overview.bookingsSeries.length - 1]?.date }}</span>
          </div>
        </div>

        <div class="dashboard-card">
          <h2 class="text-sm font-semibold text-[var(--ink)]">Requests by type</h2>
          <ul class="mt-4 space-y-3">
            <li *ngFor="let entry of overview.requestsByType">
              <div class="flex items-center justify-between text-xs text-[var(--ink)]">
                <span class="font-medium">{{ typeLabel(entry.name) }}</span>
                <span class="text-[var(--ink-muted)]">{{ entry.value }}</span>
              </div>
              <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
                <div
                  class="h-full rounded-full bg-[var(--brand)]"
                  [style.width.%]="share(entry.value, overview)"></div>
              </div>
            </li>
          </ul>

          <dl class="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--line)] pt-4 text-xs">
            <div>
              <dt class="text-[var(--ink-muted)]">Rooms live</dt>
              <dd class="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                {{ overview.counts.activeRooms }} / {{ overview.counts.totalRooms }}
              </dd>
            </div>
            <div>
              <dt class="text-[var(--ink-muted)]">Tours live</dt>
              <dd class="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                {{ overview.counts.activeTours }} / {{ overview.counts.totalTours }}
              </dd>
            </div>
            <div>
              <dt class="text-[var(--ink-muted)]">Reviews to approve</dt>
              <dd class="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                {{ overview.counts.pendingReviews }}
              </dd>
            </div>
            <div>
              <dt class="text-[var(--ink-muted)]">Published posts</dt>
              <dd class="mt-0.5 text-sm font-semibold text-[var(--ink)]">
                {{ overview.counts.publishedPosts }}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section class="mt-4 dashboard-card">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-sm font-semibold text-[var(--ink)]">Latest requests</h2>
          <p class="text-xs text-[var(--ink-muted)]">Newest first, across every request type</p>
        </div>
        <ul class="mt-4 divide-y divide-[var(--line)]">
          <li
            *ngFor="let activity of overview.recentActivity"
            class="flex flex-wrap items-start gap-3 py-3 first:pt-0 last:pb-0">
            <span
              class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-muted)] text-[var(--ink-muted)]">
              <i [class]="activityIcon(activity) + ' text-xs'"></i>
            </span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-medium text-[var(--ink)]">
                {{ activity.name }}
                <span class="font-normal text-[var(--ink-muted)]">· {{ typeLabel(activity.type) }}</span>
              </p>
              <p class="truncate text-xs text-[var(--ink-muted)]">
                {{ activity.detail || activity.email }}
              </p>
            </div>
            <span class="text-xs text-[var(--ink-muted)]">{{ activity.createdAt | date: 'd MMM, HH:mm' }}</span>
          </li>
          <li *ngIf="overview.recentActivity.length === 0" class="py-8 text-center text-sm text-[var(--ink-muted)]">
            No requests yet.
          </li>
        </ul>
      </section>
    </ng-container>

    <div *ngIf="loading() && !data()" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div *ngFor="let placeholder of [1, 2, 3, 4]" class="dashboard-card h-32 animate-pulse"></div>
    </div>
  `,
})
export class OverviewComponent implements OnInit {
  private readonly api = inject(ApiService);

  readonly data = signal<Overview | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly counts = computed(() => this.data()?.counts ?? null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api.overview().subscribe({
      next: (overview) => {
        this.data.set(overview);
        this.loading.set(false);
      },
      error: (error) => {
        this.error.set(
          error?.status === 0
            ? 'The API is not answering. Check that the backend is running and apiBaseUrl points at it.'
            : `Could not load the overview (HTTP ${error?.status}).`,
        );
        this.loading.set(false);
      },
    });
  }

  requestCards(overview: Overview): StatCard[] {
    return [
      {
        label: 'Booking requests',
        value: overview.counts.bookingRequests,
        hint: 'Room enquiries from the website',
        icon: 'pi pi-calendar',
        route: '/requests/bookings',
      },
      {
        label: 'Tour requests',
        value: overview.counts.tourRequests,
        hint: 'Excursions guests asked about',
        icon: 'pi pi-compass',
        route: '/requests/tour-requests',
      },
      {
        label: 'Airport pickups',
        value: overview.counts.airportPickups,
        hint: 'Arrival transfers requested',
        icon: 'pi pi-car',
        route: '/requests/pickups',
      },
      {
        label: 'Messages',
        value: overview.counts.contactMessages,
        hint: 'Contact form submissions',
        icon: 'pi pi-envelope',
        route: '/requests/contacts',
      },
    ];
  }

  maxSeries(overview: Overview): number {
    return Math.max(1, ...overview.bookingsSeries.map((point) => point.count));
  }

  barHeight(count: number, max: number): number {
    return count === 0 ? 2 : Math.round((count / max) * 100);
  }

  share(value: number, overview: Overview): number {
    const total = overview.requestsByType.reduce((sum, entry) => sum + entry.value, 0);
    return total === 0 ? 0 : Math.round((value / total) * 100);
  }

  typeLabel(name: string): string {
    return requestTypeLabel(name);
  }

  activityIcon(activity: RequestActivity): string {
    switch (activity.type?.toLowerCase()) {
      case 'booking':
      case 'bookings':
        return 'pi pi-calendar';
      case 'tour':
      case 'tour request':
      case 'tour-requests':
        return 'pi pi-compass';
      case 'pickup':
      case 'airport pickup':
      case 'pickups':
        return 'pi pi-car';
      default:
        return 'pi pi-envelope';
    }
  }
}
