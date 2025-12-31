import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES),
  },
  {
    path: 'users',
    canActivate: [authGuard],
    loadChildren: () => import('./features/users/users.routes').then(m => m.USERS_ROUTES),
  },
  {
    path: 'products',
    canActivate: [authGuard],
    loadChildren: () => import('./features/products/products.routes').then(m => m.PRODUCTS_ROUTES),
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] },
    loadChildren: () => import('./features/users/users.routes').then(m => m.USERS_ROUTES),
  },
  {
  path: 'forbidden',
  canActivate: [authGuard],
  loadComponent: () =>
    import('./shared/ui/forbidden/forbidden.page').then(m => m.ForbiddenPage),
},
{
  path: 'not-found',
  canActivate: [authGuard],
  loadComponent: () =>
    import('./shared/ui/not-found/not-found.page').then(m => m.NotFoundPage),
},
{ path: '**', redirectTo: 'not-found' },
];
