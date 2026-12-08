import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { ShellComponent } from './shared/layout/shell.component';

/**
 * Routes mirror docs/dashboard-spec.md. Every path below exists as a screen, so
 * no navigation item can land on a missing page.
 */
export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign in | Dahab Hostel admin',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      {
        path: 'overview',
        title: 'Overview | Dahab Hostel admin',
        loadComponent: () =>
          import('./features/overview/overview.component').then((m) => m.OverviewComponent),
      },
      {
        path: 'analytics',
        title: 'Analytics | Dahab Hostel admin',
        loadComponent: () =>
          import('./features/analytics/analytics.component').then((m) => m.AnalyticsComponent),
      },
      {
        path: 'requests/:kind',
        title: 'Requests | Dahab Hostel admin',
        loadComponent: () =>
          import('./features/requests/requests.component').then((m) => m.RequestsComponent),
      },
      {
        path: 'reviews',
        title: 'Reviews | Dahab Hostel admin',
        loadComponent: () =>
          import('./features/reviews/reviews.component').then((m) => m.ReviewsComponent),
      },
      {
        path: 'rooms',
        title: 'Rooms | Dahab Hostel admin',
        loadComponent: () => import('./features/rooms/rooms.component').then((m) => m.RoomsComponent),
      },
      {
        path: 'tours',
        title: 'Tours | Dahab Hostel admin',
        loadComponent: () => import('./features/tours/tours.component').then((m) => m.ToursComponent),
      },
      {
        path: 'blog',
        title: 'Blog | Dahab Hostel admin',
        loadComponent: () => import('./features/blog/blog.component').then((m) => m.BlogComponent),
      },
      {
        path: 'gallery',
        title: 'Gallery | Dahab Hostel admin',
        loadComponent: () =>
          import('./features/gallery/gallery.component').then((m) => m.GalleryComponent),
      },
      {
        path: 'fees',
        title: 'Fees | Dahab Hostel admin',
        loadComponent: () => import('./features/fees/fees.component').then((m) => m.FeesComponent),
      },
      {
        path: 'users',
        title: 'Users | Dahab Hostel admin',
        loadComponent: () => import('./features/users/users.component').then((m) => m.UsersComponent),
      },
      {
        path: 'settings',
        title: 'Settings | Dahab Hostel admin',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
