import { Component, computed, inject, signal } from '@angular/core';
import { ApiClient } from '../../core/api/api.client';

import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { combineLatest, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap, tap } from 'rxjs/operators';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';

type UserRow = {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
};

type UsersResponse = {
  users: UserRow[];
  total: number;
  skip: number;
  limit: number;
};

@Component({
  standalone: true,
  templateUrl: './users.page.html',
  imports: [SkeletonComponent],
})
export class UsersPage {
  private api = inject(ApiClient);

  // UI state (Signals)
  q = signal('');
  page = signal(1);
  limit = signal(10);

  loading = signal(false);
  error = signal<string | null>(null);

  private skip = computed(() => (this.page() - 1) * this.limit());

  private q$ = toObservable(this.q).pipe(
    debounceTime(300),
    distinctUntilChanged(),
    tap(() => this.page.set(1)) // cada búsqueda vuelve a la página 1
  );

  private page$ = toObservable(this.page);
  private limit$ = toObservable(this.limit);

  private response$ = combineLatest([this.q$, this.page$, this.limit$]).pipe(
    tap(() => {
      this.loading.set(true);
      this.error.set(null);
    }),
    switchMap(([q, page, limit]) => {
      const skip = (page - 1) * limit;

      const path = q.trim()
        ? '/users/search'
        : '/users';

      const baseParams = { limit, skip } satisfies Record<string, string | number | boolean>;

      const params = q.trim()
        ? ({ ...baseParams, q: q.trim() } satisfies Record<string, string | number | boolean>)
        : baseParams;

      return this.api.get<UsersResponse>(path, params).pipe(
        catchError((err) => {
          console.error('Users API error:', err);
          this.error.set(`No se pudo cargar users. (${err?.status ?? 'sin status'})`);
          return of({ users: [], total: 0, skip, limit } as UsersResponse);
        })
      );
    }),
    tap(() => this.loading.set(false)),
    startWith({ users: [], total: 0, skip: 0, limit: this.limit() } as UsersResponse)
  );

  private res = toSignal(this.response$, {
    initialValue: { users: [], total: 0, skip: 0, limit: this.limit() } as UsersResponse,
  });

  // VM (Signals derivados)
  rows = computed(() => this.res().users);
  total = computed(() => this.res().total);

  totalPages = computed(() => {
    const t = this.total();
    const l = this.limit();
    return Math.max(1, Math.ceil(t / l));
  });

  onSearch(value: string) {
    this.q.set(value);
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
