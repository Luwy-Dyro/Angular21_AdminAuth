import { Injectable, computed, effect, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { AuthUser } from './auth.models';
import { tokenStorage } from './token.util';

type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

@Injectable({ providedIn: 'root' })

export class AuthStore {
  private authService = inject(AuthService);
  private router = inject(Router);

  private _status = signal<AuthStatus>('checking');
  private _user = signal<AuthUser | null>(null);
  private _token = signal<string | null>(tokenStorage.get());
  private _error = signal<string | null>(null);

  // Public API (solo lectura)
  status = this._status.asReadonly();
  user = this._user.asReadonly();
  token = this._token.asReadonly();
  error = this._error.asReadonly();

  isAuthed = computed(() => this._status() === 'authenticated' && !!this._token());
  role = computed(() => this._user()?.role ?? 'user');

  constructor() {
    // Al iniciar la app: si hay token, validamos /auth/me
    effect(() => {
      const token = this._token();
      if (!token) {
        this._status.set('unauthenticated');
        this._user.set(null);
        return;
      }
      // “checking” solo durante verificación
      this.checkSession();
    });
  }

  async login(username: string, password: string, redirectTo = '/') {
    this._error.set(null);
    this._status.set('checking');

    try {
      const { res, user } = await firstValueFrom(this.authService.login(username, password));

      this._token.set(res.accessToken);
      tokenStorage.set(res.accessToken);

      this._user.set(user);
      this._status.set('authenticated');

      await this.router.navigateByUrl(redirectTo);
    } catch (e: any) {
      this._status.set('unauthenticated');
      this._user.set(null);
      this._token.set(null);
      tokenStorage.clear();

      this._error.set('Credenciales inválidas o error de red.');
    }
  }

  logout(redirectTo = '/auth/login') {
    this._status.set('unauthenticated');
    this._user.set(null);
    this._token.set(null);
    this._error.set(null);
    tokenStorage.clear();
    this.router.navigateByUrl(redirectTo);
  }

  private async checkSession() {
    // Evita loops: si ya está autenticado no “re-check”
    if (this._status() === 'authenticated') return;

    this._status.set('checking');
    try {
      const me = await firstValueFrom(this.authService.me());
      this._user.set(me);
      this._status.set('authenticated');
    } catch {
      this.logout('/auth/login');
    }
  }
}
