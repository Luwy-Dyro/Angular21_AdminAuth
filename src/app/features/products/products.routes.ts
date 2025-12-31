import { Routes } from '@angular/router';
import { ProductsPage } from './products.page';

export const PRODUCTS_ROUTES: Routes = [
  { path: '', component: ProductsPage },
  {
    path: 'new',
    loadComponent: () => import('./product-form/product-form.page').then(m => m.ProductFormPage),
  },
  {
    path: ':id',
    loadComponent: () => import('./product-detail/product-detail.page').then(m => m.ProductDetailPage),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./product-form/product-form.page').then(m => m.ProductFormPage),
  },
];
