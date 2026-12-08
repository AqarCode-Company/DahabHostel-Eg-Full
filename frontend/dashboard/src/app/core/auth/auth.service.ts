import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, tap, throwError } from 'rxjs';
import { ConfigService } from '../config.service';

export interface AdminSession {
  accessToken: string;
  refreshToken?: string;
  email: string;
  userId: string;
  expiresAt: number;
}

interface SupabaseTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  user?: { id: string; email?: string };
}

const STORAGE_KEY = 'dahab.admin.session';

/**
 * Supabase Auth over its REST endpoints.
 *
 * The dashboard signs in with the same accounts the public site uses, then sends
 * the access token to the API as a bearer token. The API looks the account up in
 * profiles and applies its own admin policy, so nothing here decides who is an
 * admin: a 403 from the API is the answer, surfaced as `forbidden`.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly config = inject(ConfigService);

  private readonly session = signal<AdminSession | null>(readStoredSession());
  readonly user = this.session.asReadonly();
  readonly isAuthenticated = computed(() => !!this.session()?.accessToken);
  readonly email = computed(() => this.session()?.email ?? '');
  readonly signInError = signal<string | null>(null);
  readonly signingIn = signal(false);
  readonly forbidden = signal(false);
  readonly expiredNotice = signal(false);

  token(): string | null {
    const current = this.session();
    return current?.accessToken ?? null;
  }

  signIn(email: string, password: string): Observable<SupabaseTokenResponse> {
    this.signingIn.set(true);
    this.signInError.set(null);
    this.forbidden.set(false);
    const url = `${this.config.supabaseUrl}/auth/v1/token?grant_type=password`;
    return this.http
      .post<SupabaseTokenResponse>(
        url,
        { email, password },
        { headers: { apikey: this.config.supabaseAnonKey, 'Content-Type': 'application/json' } },
      )
      .pipe(
        tap((response) => {
          this.persist({
            accessToken: response.access_token,
            refreshToken: response.refresh_token,
            email: response.user?.email ?? email,
            userId: response.user?.id ?? '',
            expiresAt: Date.now() + (response.expires_in ?? 3600) * 1000,
          });
          this.expiredNotice.set(false);
        }),
        catchError((error) => {
          const detail =
            error?.error?.error_description ||
            error?.error?.msg ||
            error?.error?.message ||
            (error?.status === 0 ? 'Cannot reach Supabase from this origin.' : 'Sign-in failed.');
          this.signInError.set(detail);
          return throwError(() => error);
        }),
        finalize(() => this.signingIn.set(false)),
      );
  }

  /** Exchanges the refresh token so a long session does not just die. */
  refresh(): Observable<SupabaseTokenResponse> {
    const current = this.session();
    const url = `${this.config.supabaseUrl}/auth/v1/token?grant_type=refresh_token`;
    return this.http
      .post<SupabaseTokenResponse>(
        url,
        { refresh_token: current?.refreshToken },
        { headers: { apikey: this.config.supabaseAnonKey, 'Content-Type': 'application/json' } },
      )
      .pipe(
        tap((response) =>
          this.persist({
            accessToken: response.access_token,
            refreshToken: response.refresh_token ?? current?.refreshToken,
            email: response.user?.email ?? current?.email ?? '',
            userId: response.user?.id ?? current?.userId ?? '',
            expiresAt: Date.now() + (response.expires_in ?? 3600) * 1000,
          }),
        ),
      );
  }

  /** Called by the error interceptor when the API answers 401. */
  sessionExpired(): void {
    this.clear();
    this.expiredNotice.set(true);
    void this.router.navigate(['/login'], { queryParams: { expired: '1' } });
  }

  signOut(): void {
    this.clear();
    void this.router.navigate(['/login']);
  }

  private persist(session: AdminSession): void {
    this.session.set(session);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Private-mode storage is optional; the in-memory session still works.
    }
  }

  private clear(): void {
    this.session.set(null);
    this.forbidden.set(false);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Nothing to clear.
    }
  }
}

function readStoredSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed?.accessToken) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
