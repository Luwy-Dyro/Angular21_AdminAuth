import { Component, computed, inject, output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore } from '../../../core/auth/auth.store';

@Component({
  selector: 'app-topbar',
  standalone: true,
  templateUrl: './topbar.component.html',
})
export class TopbarComponent {
  private auth = inject(AuthStore);
  private router = inject(Router);

  toggleSidebar = output<void>();
  user = this.auth.user;

  title = computed(() => {
    const url = this.router.url;
    if (url.startsWith('/users')) return 'Users';
    if (url.startsWith('/products')) return 'Products';
    if (url.startsWith('/admin')) return 'Admin';
    return 'Dashboard';
  });

  logout() {
    this.auth.logout('/auth/login');
  }
}
