import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../../core/auth/auth.store';

type NavItem = { label: string; to: string; roles?: Array<'admin' | 'user'> };

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './SidebarComponent.html',

})
export class SidebarComponent {
  private auth = inject(AuthStore);

  private nav: NavItem[] = [
    { label: 'Dashboard', to: '/' },
    { label: 'Users', to: '/users' },
    { label: 'Products', to: '/products' },
    { label: 'Admin (solo admin)', to: '/admin', roles: ['admin'] },
  ];

  visibleNav = computed(() => {
    const role = this.auth.role();
    return this.nav.filter(i => !i.roles || i.roles.includes(role));
  });
}
