import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthStore } from './auth.store';
import { Role } from './auth.models';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  const allowed = (route.data?.['roles'] ?? []) as Role[];
  if (allowed.length === 0) return true;

  if (!auth.isAuthed()) return router.createUrlTree(['/auth/login']);
  if (allowed.includes(auth.role())) return true;

  return router.createUrlTree(['/forbidden']); // o /forbidden
};
