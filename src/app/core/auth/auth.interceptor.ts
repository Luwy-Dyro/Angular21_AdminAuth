import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from './auth.store';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(AuthStore);
  const token = store.token();

  // No agregamos token a rutas públicas del auth si quieres (opcional)
  // const isAuthRoute = req.url.includes('/auth/login');
  // if (!token || isAuthRoute) return next(req);

  if (!token) return next(req);
  const url = req.url;
  const isMe = url.includes('/auth/me');
  const isLogin = url.includes('/auth/login');

  if (!isMe || isLogin) return next(req);

  return next(
  req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    })
  );

  // const authReq = req.clone({
  //   setHeaders: { Authorization: `Bearer ${token}` },
  // });

  // return next(authReq);
};
