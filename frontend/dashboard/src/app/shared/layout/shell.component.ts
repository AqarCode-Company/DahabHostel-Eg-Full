import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './header.component';
import { SidebarComponent } from './sidebar.component';
import { FooterComponent } from './footer.component';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, SidebarComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col bg-[var(--canvas)]">
      <app-header />
      <div class="flex min-h-0 flex-1">
        <app-sidebar />
        <div class="flex min-w-0 flex-1 flex-col">
          <main class="min-w-0 flex-1">
            <div class="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 xl:px-10">
              <div
                *ngIf="auth.forbidden()"
                class="mb-6 flex flex-wrap items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
                role="alert">
                <i class="pi pi-lock mt-0.5 text-base"></i>
                <div class="min-w-0 flex-1">
                  <p class="font-semibold">This account is not an admin.</p>
                  <p class="mt-0.5 text-amber-800">
                    The API refused the request for {{ auth.email() }}. Ask an owner to set
                    <code class="rounded bg-white/70 px-1">profiles.role</code> to
                    <code class="rounded bg-white/70 px-1">admin</code>, then sign in again.
                  </p>
                </div>
                <button class="btn-secondary h-9 shrink-0" (click)="auth.forbidden.set(false)">
                  Dismiss
                </button>
              </div>
              <router-outlet />
            </div>
          </main>
          <app-footer />
        </div>
      </div>
    </div>
  `,
})
export class ShellComponent {
  protected readonly auth = inject(AuthService);
}
