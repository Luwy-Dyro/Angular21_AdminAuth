import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs/operators';
import { ProductsService } from '../products.service';
import { NotifyService } from '../../../shared/ui/notify/notify.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  templateUrl: './product-detail.page.html',
})
export class ProductDetailPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private service = inject(ProductsService);


  private notify = inject(NotifyService);

  
  id = toSignal(this.route.paramMap.pipe(
    switchMap(pm => [Number(pm.get('id'))])
  ), { initialValue: 0 });

  product = toSignal(
    this.route.paramMap.pipe(
      switchMap(pm => this.service.getById(Number(pm.get('id'))))
    ),
    { initialValue: null }
  );

  async onDelete() {
    const id = this.id();
    if (!id) return;


    // if (!confirm('¿Eliminar este producto?')) return;

    // this.service.delete(id).subscribe({
    //   next: () => this.router.navigateByUrl('/products', { replaceUrl: true }),
    // });}


    //Con SweetAlert
     const result = await this.notify.confirmDelete('este producto');
  if (!result.isConfirmed) return;

  this.notify.loading('Eliminando...');
  this.service.delete(id).subscribe({
    next: async () => {
      this.notify.close();
      await this.notify.toastSuccess('Producto eliminado');
      this.router.navigateByUrl('/products', { replaceUrl: true });
    },
    error: async () => {
      this.notify.close();
      await this.notify.toastError('No se pudo eliminar');
    },
  });
  
  }
}
