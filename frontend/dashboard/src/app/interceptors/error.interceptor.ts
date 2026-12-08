import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ConfigService } from '../core/config.service';
import { AuthService } from '../core/auth/auth.service';

/**
 * Turns API failures into the two states the screens care about: the session is
 * gone (401 -> sign in again) or this account is not allowed here (403 -> the
 * API's admin policy said no, which the shell shows as a banner).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const config = inject(ConfigService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isApi = req.url.startsWith(config.apiBaseUrl);
      if (isApi && error.status === 401 && auth.isAuthenticated()) {
        auth.sessionExpired();
      }
      if (isApi && error.status === 403) {
        auth.forbidden.set(true);
      }
      if (isApi && error.status === 0 && !router.url.startsWith('/login')) {
        // The API is not answering at all; screens render their own retry state.
      }
      return throwError(() => error);
    }),
  );
};
