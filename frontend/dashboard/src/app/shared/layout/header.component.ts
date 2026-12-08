import { Component, ChangeDetectionStrategy, inject, signal, effect, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { SidebarService } from '../../services/sidebar.service';
import { TooltipComponent } from '../ui/tooltip.component';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, TooltipComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The host is the sticky element: an inner <header> could only stick inside
  // the host's own height, which is why the bar scrolled away with the page.
  styles: [
    `
      :host {
        display: block;
        position: sticky;
        top: 0;
        z-index: 40;
      }
    `,
  ],
  template: `
    <header class="border-b border-[var(--line)] bg-[var(--canvas)]/95 backdrop-blur-md">
      <div class="flex h-16 w-full items-center gap-3 px-4 sm:px-6 xl:px-10">
        <button
          (click)="toggleMobileSidebar()"
          class="icon-button md:hidden"
          aria-label="Open navigation">
          <i class="pi pi-bars text-lg"></i>
        </button>

        <a routerLink="/overview" class="flex items-center gap-2.5 md:hidden">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-dark)] text-white">
            <i class="pi pi-compass text-sm"></i>
          </span>
          <span class="text-sm font-bold tracking-tight text-[var(--ink)]">Dahab Hostel</span>
        </a>

        <p class="hidden text-sm text-[var(--ink-muted)] md:block">
          Admin console
          <span class="mx-2 text-[var(--line)]">/</span>
          <span class="text-[var(--ink)]">dahabhostel.com</span>
        </p>

        <div class="ml-auto flex items-center gap-1.5 sm:gap-2">
          <app-tooltip [text]="isDarkMode() ? 'Light mode' : 'Dark mode'" position="bottom">
            <button
              (click)="toggleDarkMode()"
              class="icon-button hover:text-[var(--ink)]"
              aria-label="Toggle colour mode">
              <i [class]="isDarkMode() ? 'pi pi-sun' : 'pi pi-moon'"></i>
            </button>
          </app-tooltip>

          <div class="mx-1 hidden h-7 w-px bg-[var(--line)] sm:block"></div>

          <div class="relative">
            <button
              (click)="toggleProfileMenu()"
              class="flex items-center gap-2 rounded-full p-1 pr-2 transition hover:bg-[var(--surface-muted)]"
              aria-label="Open account menu"
              [attr.aria-expanded]="showProfileMenu()">
              <span
                class="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand-soft)] text-xs font-bold text-[var(--brand-dark)]">
                {{ initials() }}
              </span>
              <span class="hidden max-w-[14rem] truncate text-xs font-semibold text-[var(--ink)] sm:block">
                {{ auth.email() }}
              </span>
              <i class="pi pi-angle-down hidden text-[10px] text-[var(--ink-muted)] sm:block"></i>
            </button>

            <div
              *ngIf="showProfileMenu()"
              class="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xl">
              <div class="border-b border-[var(--line)] px-4 py-3">
                <p class="text-[11px] uppercase tracking-wide text-[var(--ink-muted)]">Signed in as</p>
                <p class="mt-0.5 truncate text-sm font-semibold text-[var(--ink)]">{{ auth.email() }}</p>
              </div>
              <div class="p-2">
                <a
                  routerLink="/settings"
                  (click)="closeProfileMenu()"
                  class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--ink)] transition hover:bg-[var(--surface-muted)]">
                  <i class="pi pi-cog text-[var(--ink-muted)]"></i>
                  Site settings
                </a>
                <button
                  (click)="signOut()"
                  class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-rose-600 transition hover:bg-rose-50">
                  <i class="pi pi-sign-out"></i>
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  protected readonly auth = inject(AuthService);
  private readonly sidebarService = inject(SidebarService);

  readonly showProfileMenu = signal(false);
  readonly isDarkMode = signal(this.getInitialDarkMode());

  constructor() {
    effect(() => {
      const dark = this.isDarkMode();
      document.documentElement.classList.toggle('dark', dark);
      localStorage.setItem('dahab.theme', dark ? 'dark' : 'light');
    });
  }

  initials(): string {
    const email = this.auth.email();
    return email ? email.slice(0, 2).toUpperCase() : 'DH';
  }

  toggleProfileMenu(): void {
    this.showProfileMenu.update((value) => !value);
  }

  closeProfileMenu(): void {
    this.showProfileMenu.set(false);
  }

  toggleMobileSidebar(): void {
    this.sidebarService.toggleMobileSidebar();
  }

  toggleDarkMode(): void {
    this.isDarkMode.update((value) => !value);
  }

  signOut(): void {
    this.closeProfileMenu();
    this.auth.signOut();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('[aria-label="Open account menu"], [aria-expanded]')) {
      this.closeProfileMenu();
    }
  }

  private getInitialDarkMode(): boolean {
    const saved = localStorage.getItem('dahab.theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
}
