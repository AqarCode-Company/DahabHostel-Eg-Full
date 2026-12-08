import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ConfigService } from '../config.service';
import {
  Analytics,
  BlogPost,
  BlogPostWrite,
  FeeGroup,
  FeeGroupWrite,
  FeeItem,
  FeeItemWrite,
  GalleryImage,
  GalleryWrite,
  Overview,
  Paged,
  Profile,
  ProfileWrite,
  RequestKind,
  RequestRow,
  RequestWrite,
  Review,
  ReviewWrite,
  Room,
  RoomWrite,
  SiteSetting,
  Tour,
  TourDetail,
  TourWrite,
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

  /** Correct a request reception typed in wrong. The body is the whole row for that kind. */
  updateRequest(kind: RequestKind, id: number, body: RequestWrite): Observable<void> {
    return this.http.put<void>(this.url(`/admin/requests/${kind}/${id}`), body);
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

  createReview(body: ReviewWrite): Observable<Review> {
    return this.http.post<Review>(this.url('/admin/reviews'), body);
  }

  updateReview(id: number, body: ReviewWrite): Observable<Review> {
    return this.http.put<Review>(this.url(`/admin/reviews/${id}`), body);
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

  // ---- writes -------------------------------------------------------------

  createRoom(body: RoomWrite): Observable<Room> {
    return this.http.post<Room>(this.url('/admin/rooms'), body);
  }

  updateRoom(id: number, body: RoomWrite): Observable<Room> {
    return this.http.put<Room>(this.url(`/admin/rooms/${id}`), body);
  }

  deleteRoom(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/rooms/${id}`));
  }

  tourDetail(id: number): Observable<TourDetail> {
    return this.http.get<TourDetail>(this.url(`/admin/tours/${id}`));
  }

  createTour(body: TourWrite): Observable<Tour> {
    return this.http.post<Tour>(this.url('/admin/tours'), body);
  }

  updateTour(id: number, body: TourWrite): Observable<Tour> {
    return this.http.put<Tour>(this.url(`/admin/tours/${id}`), body);
  }

  deleteTour(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/tours/${id}`));
  }

  createBlogPost(body: BlogPostWrite): Observable<BlogPost> {
    return this.http.post<BlogPost>(this.url('/admin/blog-posts'), body);
  }

  updateBlogPost(id: number, body: BlogPostWrite): Observable<BlogPost> {
    return this.http.put<BlogPost>(this.url(`/admin/blog-posts/${id}`), body);
  }

  deleteBlogPost(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/blog-posts/${id}`));
  }

  createGalleryImage(body: GalleryWrite): Observable<GalleryImage> {
    return this.http.post<GalleryImage>(this.url('/admin/gallery'), body);
  }

  updateGalleryImage(id: number, body: GalleryWrite): Observable<GalleryImage> {
    return this.http.put<GalleryImage>(this.url(`/admin/gallery/${id}`), body);
  }

  deleteGalleryImage(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/gallery/${id}`));
  }

  createFeeGroup(body: FeeGroupWrite): Observable<FeeGroup> {
    return this.http.post<FeeGroup>(this.url('/admin/fee-groups'), body);
  }

  updateFeeGroup(id: number, body: FeeGroupWrite): Observable<FeeGroup> {
    return this.http.put<FeeGroup>(this.url(`/admin/fee-groups/${id}`), body);
  }

  deleteFeeGroup(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/fee-groups/${id}`));
  }

  createFeeItem(body: FeeItemWrite): Observable<FeeItem> {
    return this.http.post<FeeItem>(this.url('/admin/fee-items'), body);
  }

  updateFeeItem(id: number, body: FeeItemWrite): Observable<FeeItem> {
    return this.http.put<FeeItem>(this.url(`/admin/fee-items/${id}`), body);
  }

  deleteFeeItem(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/admin/fee-items/${id}`));
  }

  profiles(page = 1, pageSize = 20, search = ''): Observable<Paged<Profile>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (search.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Paged<Profile>>(this.url('/admin/profiles'), { params });
  }

  updateProfile(id: string, body: ProfileWrite): Observable<Profile> {
    return this.http.put<Profile>(this.url(`/admin/profiles/${id}`), body);
  }

  changeRole(id: string, role: string): Observable<{ id: string; role: string }> {
    return this.http.put<{ id: string; role: string }>(this.url(`/admin/profiles/${id}/role`), { role });
  }
}
