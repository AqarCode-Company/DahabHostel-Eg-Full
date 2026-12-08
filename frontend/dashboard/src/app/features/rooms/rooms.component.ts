import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api/api.service';
import { Room } from '../../core/api/models';
import { PageHeaderComponent } from '../../shared/ui/page-header.component';
import { ConfigService } from '../../core/config.service';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page-header
      eyebrow="Content"
      title="Rooms"
      subtitle="What the website shows for each room. Hiding a room takes it off the public pages without deleting it.">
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

        <div class="flex flex-1 flex-col gap-2 px-4 pb-4">
          <div class="flex items-start justify-between gap-2">
            <h2 class="text-sm font-semibold text-[var(--ink)]">{{ room.name }}</h2>
            <p class="shrink-0 text-sm font-semibold text-[var(--brand-dark)]">{{ room.priceLabel }}</p>
          </div>
          <p class="text-xs text-[var(--ink-muted)]">
            {{ room.category }}<span *ngIf="room.capacity"> · sleeps {{ room.capacity }}</span>
          </p>
          <p *ngIf="room.description" class="line-clamp-2 text-xs text-[var(--ink-muted)]">
            {{ room.description }}
          </p>
          <div class="flex flex-wrap gap-1.5">
            <span
              *ngFor="let amenity of room.amenities.slice(0, 4)"
              class="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] text-[var(--ink-muted)]">
              {{ amenity }}
            </span>
          </div>
          <button
            class="btn-secondary mt-auto h-9 text-xs"
            [disabled]="busyId() === room.id"
            (click)="toggleActive(room)">
            {{ room.isActive ? 'Hide from website' : 'Show on website' }}
          </button>
        </div>
      </article>
    </div>
  `,
})
export class RoomsComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly config = inject(ConfigService);

  readonly mediaUrl = (path: string | null) => this.config.mediaUrl(path);

  readonly rooms = signal<Room[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly busyId = signal<number | null>(null);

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
        this.error.set(`Could not load rooms (HTTP ${error?.status ?? 'unknown'}).`);
        this.loading.set(false);
      },
    });
  }

  /** The website's image host may not serve us directly; keep the placeholder. */
  hideImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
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
        this.error.set(`Could not change the room (HTTP ${error?.status ?? 'unknown'}).`);
      },
    });
  }
}
