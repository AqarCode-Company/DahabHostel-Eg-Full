import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ConfigService } from '../config.service';
import {
  Analytics,
  BlogPost,
  FeeGroup,
  GalleryImage,
  Overview,
  Paged,
  Profile,
  RequestKind,
  RequestRow,
  Review,
  Room,
  SiteSetting,
  Tour,
} from './models';

/**
 * One typed method per API route in
 * backend/src/DahabHostel.Api/Endpoints/AdminEndpoints.cs.
 *
 * Auth is not handled here: the auth interceptor attaches the Supabase access
 * token, and the API decides admin rights from profiles.role. The client never
 * re-implements that check.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ConfigService);

  private url(path: string): string {
    return `${this.config.apiBaseUrl}${path}`;
  }

  /** GET /health is outside the version prefix. */
  health(): Observable<{ status: string; service: string }> {
    return this.http.get<{ status: string; service: string }>(
      `${this.config.apiBaseUrl.replace(/\/api\/v1$/, '')}/health`,
    );
  }

  overview(): Observable<Overview> {
    return this.http.get<Overview>(this.url('/admin/overview'));
  }

  analytics(days: number): Observable<Analytics> {
    return this.http.get<Analytics>(this.url('/admin/analytics'), {
      params: new HttpParams().set('days', days),
    });
  }

  requests(kind: RequestKind, page = 1, pageSize = 20, search = ''): Observable<Paged<RequestRow>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Paged<RequestRow>>(this.url(`/admin/requests/${kind}`), { params });
  }

  deleteRequest(kind: RequestKind, id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/requests/${kind}/${id}`));
  }

  reviews(status: string, page = 1, pageSize = 20, search = ''): Observable<Paged<Review>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (status && status !== 'all') {
      params = params.set('status', status);
    }
    if (search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Paged<Review>>(this.url('/admin/reviews'), { params });
  }

  setReviewApproved(id: number, approved: boolean): Observable<{ id: number; isApproved: boolean }> {
    return this.http.post<{ id: number; isApproved: boolean }>(
      this.url(`/admin/reviews/${id}/${approved ? 'approve' : 'unapprove'}`),
      {},
    );
  }

  deleteReview(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/reviews/${id}`));
  }

  rooms(): Observable<Room[]> {
    return this.http.get<Room[]>(this.url('/admin/rooms'));
  }

  setRoomActive(id: number, isActive: boolean): Observable<{ id: number; isActive: boolean }> {
    return this.http.patch<{ id: number; isActive: boolean }>(this.url(`/admin/rooms/${id}/active`), {
      isActive,
    });
  }

  tours(): Observable<Tour[]> {
    return this.http.get<Tour[]>(this.url('/admin/tours'));
  }

  setTourActive(id: number, isActive: boolean): Observable<{ id: number; isActive: boolean }> {
    return this.http.patch<{ id: number; isActive: boolean }>(this.url(`/admin/tours/${id}/active`), {
      isActive,
    });
  }

  blogPosts(): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(this.url('/admin/blog-posts'));
  }

  gallery(): Observable<GalleryImage[]> {
    return this.http.get<GalleryImage[]>(this.url('/admin/gallery'));
  }

  fees(): Observable<FeeGroup[]> {
    return this.http.get<FeeGroup[]>(this.url('/admin/fees'));
  }

  settings(): Observable<SiteSetting[]> {
    return this.http.get<SiteSetting[]>(this.url('/admin/settings'));
  }

  putSetting(key: string, rawJson: string): Observable<SiteSetting> {
    return this.http.put<SiteSetting>(this.url(`/admin/settings/${encodeURIComponent(key)}`), rawJson, {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  profiles(page = 1, pageSize = 20, search = ''): Observable<Paged<Profile>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Paged<Profile>>(this.url('/admin/profiles'), { params });
  }

  changeRole(id: string, role: string): Observable<{ id: string; role: string }> {
    return this.http.put<{ id: string; role: string }>(this.url(`/admin/profiles/${id}/role`), { role });
  }
}
