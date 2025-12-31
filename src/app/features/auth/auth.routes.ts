import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { publicGuard } from '../../core/auth/public.guard';

export const AUTH_ROUTES: Routes = [
  // { path: 'login', component: LoginComponent },
  //Para que el Login no aparezca en el historial del navegador y no se pueda volver atrás
  { path: 'login', canActivate: [publicGuard], component: LoginComponent },

  { path: '', pathMatch: 'full', redirectTo: 'login' },
];
