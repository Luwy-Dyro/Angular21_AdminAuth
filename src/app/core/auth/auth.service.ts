import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../api/api.client';
import { API } from '../api/endpoints';
import { LoginResponse, AuthUser, Role } from './auth.models';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiClient);

  login(username: string, password: string) {
    
    return this.api.post<LoginResponse>(API.auth.login, {
      username,
      password,
      expiresInMins: 60,
    }).pipe(
      map(res => ({
        res,
        user: this.toAuthUser(res),
      }))
    );
  }

  me() {
    return this.api.get<Omit<AuthUser, 'role'>>(API.auth.me).pipe(
      map(u => ({ ...u, role: this.inferRole(u.username) }))
    );
  }

  private toAuthUser(res: LoginResponse): AuthUser {
    return {
      id: res.id,
      username: res.username,
      email: res.email,
      firstName: res.firstName,
      lastName: res.lastName,
      image: res.image,
      role: this.inferRole(res.username),
    };
  }


  private inferRole(username: string): Role {
    if (username?.toLowerCase() === 'emilys') return 'admin';
    return 'user';
  }

}
