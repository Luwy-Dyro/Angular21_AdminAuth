import { Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `
    <div
      class="animate-pulse rounded-xl bg-zinc-800/60"
      [style.height.px]="h()"
      [style.width.px]="w()"
    ></div>
  `,
})
export class SkeletonComponent {
  h = input<number>(14);
  w = input<number>(160);
}
