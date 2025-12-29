export type Role = 'admin' | 'user';

export interface AuthUser {
  id: number;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  image?: string;
  role: Role;
}

export interface LoginResponse {
  id: number;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  image?: string;
  accessToken: string; // DummyJSON devuelve accessToken
  refreshToken?: string;
}
