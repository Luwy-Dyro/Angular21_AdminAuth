import { Injectable, computed, signal } from '@angular/core';

const TOKEN_KEY = 'access_token';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private _token = signal<string | null>(sessionStorage.getItem(TOKEN_KEY));

  token = this._token.asReadonly();
  hasToken = computed(() => !!this._token());

  set(token: string) {
    sessionStorage.setItem(TOKEN_KEY, token);
    this._token.set(token);
  }

  clear() {
    sessionStorage.removeItem(TOKEN_KEY);
    this._token.set(null);
  }

  // Útil si alguna vez restauras desde storage al iniciar
  hydrateFromStorage() {
    this._token.set(sessionStorage.getItem(TOKEN_KEY));
  }
}
