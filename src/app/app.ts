import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';


import { TopbarComponent } from './shared/ui/topbar/topbar.component';
import { AuthStore } from './core/auth/auth.store';
import { SidebarComponent } from './shared/ui/sidebar/SidebarComponent';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  templateUrl: './app.html',
})
export class App {
  private router = inject(Router);
  private auth = inject(AuthStore);

  sidebarOpen = signal(false);

  private currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map(e => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  showShell = computed(() => {
    const url = this.currentUrl();
    if (url.startsWith('/auth')) return false;
    return this.auth.isAuthed();
  });

  toggleSidebar() {
    this.sidebarOpen.update(v => !v);
  }
}
