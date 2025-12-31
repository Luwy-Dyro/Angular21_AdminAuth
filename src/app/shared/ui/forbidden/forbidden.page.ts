import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="space-y-3">
      <h2 class="text-lg font-semibold">403 • Forbidden</h2>
      <p class="text-sm text-zinc-400">
        No tienes permisos para acceder a esta sección.
      </p>
      <a routerLink="/" class="inline-flex rounded-xl border border-zinc-700 px-3 py-2 text-xs hover:bg-zinc-900 transition">
        Volver al dashboard
      </a>
    </div>
  `,
})
export class ForbiddenPage {}
