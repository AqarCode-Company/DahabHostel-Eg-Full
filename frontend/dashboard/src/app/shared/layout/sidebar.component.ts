import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SidebarService } from '../../services/sidebar.service';
import { ConfigService } from '../../core/config.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      *ngIf="isMobileSidebarOpen()"
      class="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] md:hidden"
      (click)="closeMobileSidebar()"
      aria-hidden="true"></div>

    <aside
      class="fixed inset-y-0 left-0 z-50 flex w-[17rem] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--surface)] transition-transform duration-200 md:sticky md:top-16 md:z-0 md:h-[calc(100vh-4rem)] md:translate-x-0"
      [class.-translate-x-full]="!isMobileSidebarOpen()"
      [class.translate-x-0]="isMobileSidebarOpen()"
      aria-label="Main navigation">
      <div class="flex h-16 items-center gap-2.5 px-5">
        <span
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-dark)] text-white">
          <i class="pi pi-compass text-sm"></i>
        </span>
        <div class="min-w-0">
          <p class="truncate text-sm font-bold tracking-tight text-[var(--ink)]">Dahab Hostel</p>
          <p class="truncate text-[11px] text-[var(--ink-muted)]">Admin console</p>
        </div>
        <button
          (click)="closeMobileSidebar()"
          class="icon-button ml-auto md:hidden"
          aria-label="Close navigation">
          <i class="pi pi-times"></i>
        </button>
      </div>

      <nav class="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <div *ngFor="let group of groups" class="mt-3 first:mt-0">
          <p class="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            {{ group.title }}
          </p>
          <a
            *ngFor="let item of group.items"
            [routerLink]="item.route"
            routerLinkActive="is-active"
            [routerLinkActiveOptions]="{ exact: item.route === '/overview' }"
            (click)="closeMobileSidebar()"
            class="nav-item group mb-0.5 flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[var(--ink)] transition hover:bg-[var(--surface-muted)]">
            <i [class]="item.icon + ' text-[15px] text-[var(--ink-muted)] group-[.is-active]:text-[var(--brand-dark)]'"></i>
            <span class="truncate">{{ item.label }}</span>
          </a>
        </div>
      </nav>

      <div class="border-t border-[var(--line)] p-2.5">
        <div class="rounded-xl bg-[var(--brand-soft)] px-3 py-2">
          <p class="text-[10px] font-semibold uppercase tracking-wide text-[var(--brand-dark)]">
            API endpoint
          </p>
          <p class="mt-1 break-all text-[11px] leading-relaxed text-[var(--brand-dark)]/80">
            {{ apiHost }}
          </p>
        </div>
      </div>
    </aside>
  `,
  styles: [
    `
      .nav-item.is-active {
        background: var(--brand-soft);
        color: var(--brand-dark);
        font-weight: 600;
      }
    `,
  ],
})
export class SidebarComponent {
  private readonly sidebarService = inject(SidebarService);
  private readonly config = inject(ConfigService);

  readonly isMobileSidebarOpen = this.sidebarService.isMobileSidebarOpen;
  readonly apiHost = this.config.apiBaseUrl;

  readonly groups: NavGroup[] = [
    {
      title: 'Overview',
      items: [
        { label: 'Overview', route: '/overview', icon: 'pi pi-th-large' },
        { label: 'Analytics', route: '/analytics', icon: 'pi pi-chart-line' },
      ],
    },
    {
      title: 'Requests',
      items: [
        { label: 'Bookings', route: '/requests/bookings', icon: 'pi pi-calendar' },
        { label: 'Tour requests', route: '/requests/tour-requests', icon: 'pi pi-compass' },
        { label: 'Airport pickups', route: '/requests/pickups', icon: 'pi pi-car' },
        { label: 'Messages', route: '/requests/contacts', icon: 'pi pi-envelope' },
      ],
    },
    {
      title: 'Content',
      items: [
        { label: 'Reviews', route: '/reviews', icon: 'pi pi-star' },
        { label: 'Rooms', route: '/rooms', icon: 'pi pi-building' },
        { label: 'Tours', route: '/tours', icon: 'pi pi-map' },
        { label: 'Blog', route: '/blog', icon: 'pi pi-pencil' },
        { label: 'Gallery', route: '/gallery', icon: 'pi pi-images' },
        { label: 'Fees', route: '/fees', icon: 'pi pi-wallet' },
      ],
    },
    {
      title: 'Admin',
      items: [
        { label: 'Users', route: '/users', icon: 'pi pi-users' },
        { label: 'Settings', route: '/settings', icon: 'pi pi-cog' },
      ],
    },
  ];

  closeMobileSidebar(): void {
    this.sidebarService.closeMobileSidebar();
  }
}
