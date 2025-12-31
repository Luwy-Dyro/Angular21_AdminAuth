import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../../core/api/api.client';
import { Product, ProductsResponse } from './products.models';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private api = inject(ApiClient);

  list(limit: number, skip: number) {
    return this.api.get<ProductsResponse>('/products', { limit, skip });
  }

  getById(id: number) {
    return this.api.get<Product>(`/products/${id}`);
  }

  create(payload: Partial<Product>) {
    return this.api.post<Product>('/products/add', payload);
  }

  update(id: number, payload: Partial<Product>) {
    // DummyJSON usa PUT /products/{id}
    return this.api.put<Product>(`/products/${id}`, payload);
  }

  delete(id: number) {
    return this.api.delete<{ isDeleted: boolean; deletedOn: string }>(`/products/${id}`);
  }
}
