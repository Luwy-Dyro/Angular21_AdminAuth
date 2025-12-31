import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { AuthUser } from './auth.models';
import { TokenService } from './token.service';

type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private authService = inject(AuthService);
  private router = inject(Router);
  private tokenService = inject(TokenService);

  private _status = signal<AuthStatus>(this.tokenService.hasToken() ? 'checking' : 'unauthenticated');
  private _user = signal<AuthUser | null>(null);
  private _error = signal<string | null>(null);

  status = this._status.asReadonly();
  user = this._user.asReadonly();
  error = this._error.asReadonly();

  // ✅ token viene del TokenService (single source of truth)
  token = this.tokenService.token;

  isAuthed = computed(() => this.tokenService.hasToken());

  role = computed(() => this._user()?.role ?? 'user');

  constructor() {
    // Si hay token al iniciar, intentamos cargar perfil (no borramos token por fallos momentáneos)
    effect(() => {
      if (!this.tokenService.hasToken()) {
        this._status.set('unauthenticated');
        this._user.set(null);
        return;
      }
      this.checkSession();
    });
  }

  async login(username: string, password: string, redirectTo = '/') {
    this._error.set(null);
    this._status.set('checking');

    try {
      const { res, user } = await firstValueFrom(this.authService.login(username, password));

      this._user.set(user);
      this._status.set('authenticated');

      // ✅ single source
      this.tokenService.set(res.accessToken);

      await this.router.navigateByUrl(redirectTo, { replaceUrl: true });
    } catch {
      this._status.set('unauthenticated');
      this._user.set(null);
      this.tokenService.clear();
      this._error.set('Credenciales inválidas o error de red.');
    }
  }

  logout(redirectTo = '/auth/login') {
    this._status.set('unauthenticated');
    this._user.set(null);
    this._error.set(null);

    this.tokenService.clear();

    this.router.navigateByUrl(redirectTo, { replaceUrl: true });
  }

  private async checkSession() {
    if (this._status() === 'authenticated') return;

    this._status.set('checking');
    try {
      const me = await firstValueFrom(this.authService.me());
      this._user.set(me);
      this._status.set('authenticated');
    } catch {
      // No botamos token por fallos momentáneos
      this._user.set(null);
      this._status.set('authenticated');
    }
  }
}
