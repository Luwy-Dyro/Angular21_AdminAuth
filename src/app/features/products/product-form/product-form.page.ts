import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, map, of } from 'rxjs';
import { ProductsService } from '../products.service';
import { NotifyService } from '../../../shared/ui/notify/notify.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './product-form.page.html',
})
export class ProductFormPage {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(ProductsService);

  private notify = inject(NotifyService);
  
  saving = signal(false);
  serverError = signal<string | null>(null);

  id = toSignal(this.route.paramMap.pipe(map(pm => Number(pm.get('id') ?? 0))), { initialValue: 0 });
  isEdit = computed(() => this.router.url.includes('/edit'));

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    category: ['', [Validators.required]],
  });

  constructor() {
    // Si es edit, cargamos data y patch
    this.route.paramMap.pipe(
      map(pm => Number(pm.get('id') ?? 0)),
      switchMap(id => (id ? this.service.getById(id) : of(null)))
    ).subscribe(p => {
      if (!p) return;
      this.form.patchValue({
        title: p.title ?? '',
        price: p.price ?? 0,
        stock: p.stock ?? 0,
        category: p.category ?? '',
      });
    });
  }

  cancel() {
    const id = this.id();
    this.router.navigateByUrl(id ? `/products/${id}` : '/products');
  }

  save() {
    if (this.form.invalid) return;

    this.saving.set(true);
    this.serverError.set(null);

    const id = this.id();
    const payload = this.form.getRawValue();

    const req$ = this.isEdit()
      ? this.service.update(id, payload)
      : this.service.create(payload);

    // req$.subscribe({
    //   next: (p: any) => {
    //     this.saving.set(false);
    //     this.router.navigateByUrl(`/products/${p.id ?? id}`, { replaceUrl: true });
    //   },
    //   error: () => {
    //     this.saving.set(false);
    //     this.serverError.set('No se pudo guardar.');
    //   },
    // });

    this.notify.loading('Guardando...');
    
    req$.subscribe({
  next: async (p: any) => {
    this.saving.set(false);
    this.notify.close();
    await this.notify.toastSuccess('Producto guardado');
    this.router.navigateByUrl(`/products/${p.id ?? id}`, { replaceUrl: true });
  },
  error: async () => {
    this.saving.set(false);
    this.notify.close();
    await this.notify.toastError('No se pudo guardar');
    this.serverError.set('No se pudo guardar.');
  },
});
  }
}
