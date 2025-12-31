import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of, tap } from 'rxjs';
import { CacheStore } from './cache.store';

const DEFAULT_TTL_MS = 60_000; // 1 min (demo)
const USERS_TTL_MS = 120_000;  // 2 min para /users (demo pro)

function cacheKeyFromRequest(req: any): string {
  // URL con query params ya incluidos
  return `${req.method}:${req.urlWithParams}`;
}

export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(CacheStore);
  // Si es mutación, invalidamos cache relacionado
if (req.method !== 'GET') {
    const url = req.url;
    if (url.includes('/users')) store.invalidate('GET:https://dummyjson.com/users');
    if (url.includes('/products')) store.invalidate('GET:https://dummyjson.com/products');
    return next(req);
  }

  // Permite saltar cache por header si alguna vez lo necesitas
  if (req.headers.has('x-skip-cache')) return next(req);

  
  const key = cacheKeyFromRequest(req);

  const cached = store.get<HttpResponse<unknown>>(key);
  if (cached) {
    return of(cached.clone());
  }

  const ttl =
    req.url.includes('/users') ? USERS_TTL_MS : DEFAULT_TTL_MS;

  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        store.set(key, event, ttl);
      }
    })
  );
};
