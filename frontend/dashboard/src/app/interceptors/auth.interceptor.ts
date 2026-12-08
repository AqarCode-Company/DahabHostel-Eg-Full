import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ConfigService } from '../core/config.service';
import { AuthService } from '../core/auth/auth.service';

/**
 * Attaches the Supabase access token to API calls only. Requests to Supabase
 * itself (sign-in) and to asset files are left untouched.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const config = inject(ConfigService);
  if (!req.url.startsWith(config.apiBaseUrl)) {
    return next(req);
  }
  const token = auth.token();
  return next(
    token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req,
  );
};
