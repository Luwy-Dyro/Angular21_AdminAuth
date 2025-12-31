import { Component, inject } from '@angular/core';
import { ApiClient } from '../../core/api/api.client';
import { toSignal } from '@angular/core/rxjs-interop';
import { forkJoin, of } from 'rxjs';
import { catchError, map, startWith } from 'rxjs/operators';

type TotalResponse = { total: number };

@Component({
  standalone: true,
  templateUrl:'./dashboard.page.html',
})
export class DashboardPage {
  private api = inject(ApiClient);

  private vm$ = forkJoin({
    users: this.api.get<TotalResponse>('/users', { limit: 1, skip: 0 }),
    products: this.api.get<TotalResponse>('/products', { limit: 1, skip: 0 }),
  }).pipe(
    map(({ users, products }) => ({
      loading: false,
      usersTotal: users.total ?? 0,
      productsTotal: products.total ?? 0,
      error: null as string | null,
    })),
    catchError(() =>
      of({
        loading: false,
        usersTotal: 0,
        productsTotal: 0,
        error: 'No se pudo cargar el resumen del dashboard.',
      })
    ),
    startWith({
      loading: true,
      usersTotal: 0,
      productsTotal: 0,
      error: null as string | null,
    })
  );

  vm = toSignal(this.vm$, {
    initialValue: { loading: true, usersTotal: 0, productsTotal: 0, error: null },
  });
}
