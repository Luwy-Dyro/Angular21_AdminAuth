import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from '../auth/auth.store';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthStore);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        // 401: sesión inválida/expirada -> logout controlado
        if (err.status === 401) {
          // Evita loops si ya estás en /auth
          if (!router.url.startsWith('/auth')) {
            auth.logout('/auth/login');
          }
        }

        // 403: sin permisos -> forbidden
        if (err.status === 403) {
          if (!router.url.startsWith('/forbidden')) {
            router.navigateByUrl('/forbidden', { replaceUrl: true });
          }
        }
      }

      return throwError(() => err);
    })
  );
};
