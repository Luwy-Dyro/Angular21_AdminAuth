import { Component, computed, inject, signal } from '@angular/core';
import { ApiClient } from '../../core/api/api.client';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap, tap } from 'rxjs/operators';
import { ProductsResponse, Product } from './products.models';
import { RouterLink } from "@angular/router";
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';

type CategoriesResponse = string[];

@Component({
  standalone: true,
  templateUrl: './products.page.html',
  imports: [RouterLink, SkeletonComponent],
})
export class ProductsPage {
  private api = inject(ApiClient);

  // state
  q = signal('');
  category = signal(''); // '' = all
  page = signal(1);
  limit = signal(12);

  loading = signal(false);
  error = signal<string | null>(null);

  // categories (load once; cached by interceptor)
  private categories$ = this.api.get<CategoriesResponse>('/products/categories').pipe(
    catchError(() => of([] as string[])),
    startWith([] as string[])
  );
  categories = toSignal(this.categories$, { initialValue: [] as string[] });

  // streams
  private q$ = toObservable(this.q).pipe(
    debounceTime(300),
    distinctUntilChanged(),
    tap(() => this.page.set(1))
  );
  private category$ = toObservable(this.category).pipe(
    distinctUntilChanged(),
    tap(() => this.page.set(1))
  );
  private page$ = toObservable(this.page);
  private limit$ = toObservable(this.limit);

  private response$ = combineLatest([this.q$, this.category$, this.page$, this.limit$]).pipe(
    tap(() => {
      this.loading.set(true);
      this.error.set(null);
    }),
    switchMap(([q, category, page, limit]) => {
      const skip = (page - 1) * limit;
      const trimmed = q.trim();

      // Endpoints:
      // - /products
      // - /products/search?q=
      // - /products/category/{category}
      // (si combinamos category + q, lo resolvemos con search local simple:
      //   pedimos el endpoint de category y filtramos por title en frontend)
      if (category && trimmed) {
        return this.api.get<ProductsResponse>(`/products/category/${encodeURIComponent(category)}`, { limit, skip }).pipe(
          map(res => ({
            ...res,
            products: res.products.filter(p =>
              p.title.toLowerCase().includes(trimmed.toLowerCase())
            ),
          })),
          catchError((err) => {
  console.error('Products API error:', err);
  this.error.set(`No se pudo cargar products. (${err?.status ?? 'sin status'})`);
  return of({ products: [], total: 0, skip, limit } as ProductsResponse);
})
        );
      }

      if (category) {
        return this.api.get<ProductsResponse>(`/products/category/${encodeURIComponent(category)}`, { limit, skip }).pipe(
          catchError((err) => {
  console.error('Products API error:', err);
  this.error.set(`No se pudo cargar products. (${err?.status ?? 'sin status'})`);
  return of({ products: [], total: 0, skip, limit } as ProductsResponse);
})
        );
      }

      if (trimmed) {
        const params = { q: trimmed, limit, skip } satisfies Record<string, string | number | boolean>;
        return this.api.get<ProductsResponse>('/products/search', params).pipe(
          catchError((err) => {
  console.error('Products API error:', err);
  this.error.set(`No se pudo cargar products. (${err?.status ?? 'sin status'})`);
  return of({ products: [], total: 0, skip, limit } as ProductsResponse);
})
        );
      }

      return this.api.get<ProductsResponse>('/products', { limit, skip }).pipe(
        catchError((err) => {
  console.error('Products API error:', err);
  this.error.set(`No se pudo cargar products. (${err?.status ?? 'sin status'})`);
  return of({ products: [], total: 0, skip, limit } as ProductsResponse);
})
      );
    }),
    tap(() => this.loading.set(false)),
    startWith({ products: [], total: 0, skip: 0, limit: this.limit() } as ProductsResponse)
  );

  private res = toSignal(this.response$, {
    initialValue: { products: [], total: 0, skip: 0, limit: this.limit() } as ProductsResponse,
  });

  // vm
  items = computed(() => this.res().products);
  total = computed(() => this.res().total);

  totalPages = computed(() => {
    const t = this.total();
    const l = this.limit();
    return Math.max(1, Math.ceil(t / l));
  });

  // actions
  onSearch(value: string) {
    this.q.set(value);
  }

  setCategory(value: string) {
    this.category.set(value);
  }

  setLimit(v: number) {
    this.limit.set(v);
    this.page.set(1);
  }

  prev() {
    this.page.update(p => Math.max(1, p - 1));
  }

  next() {
    this.page.update(p => Math.min(this.totalPages(), p + 1));
  }
}
