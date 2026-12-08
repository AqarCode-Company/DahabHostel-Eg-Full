import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen items-center justify-center bg-[var(--canvas)] px-4 py-10">
      <div class="w-full max-w-md">
        <div class="mb-6 flex items-center gap-3">
          <span
            class="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--brand-dark)] text-white">
            <i class="pi pi-compass"></i>
          </span>
          <div>
            <p class="text-base font-semibold text-[var(--ink)]">Dahab Hostel</p>
            <p class="text-xs text-[var(--ink-muted)]">Admin console</p>
          </div>
        </div>

        <div class="dashboard-card">
          <h1 class="text-lg font-semibold text-[var(--ink)]">Sign in</h1>
          <p class="mt-1 text-sm text-[var(--ink-muted)]">
            Use the same account as the website. Only accounts with the admin role can open
            this console.
          </p>

          <p
            *ngIf="expired"
            class="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Your session ended. Sign in again to continue.
          </p>

          <form class="mt-5 space-y-4" [formGroup]="form" (ngSubmit)="submit()">
            <label class="block">
              <span class="mb-1.5 block text-xs font-semibold text-[var(--ink)]">Email</span>
              <input
                class="input-field h-11 w-full"
                type="email"
                formControlName="email"
                autocomplete="username"
                placeholder="you@dahabhostel.com" />
            </label>

            <label class="block">
              <span class="mb-1.5 block text-xs font-semibold text-[var(--ink)]">Password</span>
              <input
                class="input-field h-11 w-full"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="current-password"
                placeholder="Your password" />
              <button
                type="button"
                class="mt-1.5 text-[11px] font-semibold text-[var(--brand-dark)]"
                (click)="showPassword.set(!showPassword())">
                {{ showPassword() ? 'Hide password' : 'Show password' }}
              </button>
            </label>

            <p
              *ngIf="auth.signInError()"
              class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {{ auth.signInError() }}
            </p>

            <button
              class="btn-primary h-11 w-full"
              type="submit"
              [disabled]="form.invalid || auth.signingIn()">
              <i class="pi pi-sign-in mr-2 text-xs"></i>
              {{ auth.signingIn() ? 'Signing in…' : 'Sign in' }}
            </button>
          </form>
        </div>

        <p class="mt-5 text-center text-[11px] text-[var(--ink-muted)]">
          Accounts are managed in Supabase Auth. An owner sets the admin role in
          <code class="rounded bg-[var(--surface-muted)] px-1 py-0.5">profiles</code>.
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly auth = inject(AuthService);

  readonly showPassword = signal(false);
  readonly expired = this.route.snapshot.queryParamMap.get('expired') === '1';

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit(): void {
    if (this.form.invalid || this.auth.signingIn()) {
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.auth.signIn(email, password).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/overview';
        void this.router.navigateByUrl(returnUrl);
      },
      error: () => {
        // The service already put the message on screen.
      },
    });
  }
}
